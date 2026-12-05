# MQTT ingestion

The MQTT broker is configured on AWS with TLS and separate accounts for the device and backend.

The Raspberry Pi publisher is implemented in [`device/mqtt_publisher.py`](../../device/mqtt_publisher.py). It sends
readings from the local SQLite
database and waits for the server's storage confirmation.

The FastAPI service uses FastMQTT to receive readings and save them to MySQL. FastMQTT was
first deployed on EC2 on 7 November 2026, replacing the standalone MQTT worker. On 21 November,
commit `20b67cd` added retained configuration delivery and the corresponding broker permissions.
Retained and repeated configuration publication were verified over TLS. Later that day,
commit `cf81538` deployed dual-sensor ingestion after migration 007. Authenticated
sensor-filtered API queries, a diagnostic TLS/QoS 1 subscription and the backend's
broker connection were verified. No synthetic readings were added to production;
physical Pi adoption and a fresh reading/storage-acknowledgement trace remain pending. See the
[dual-sensor deployment record](deployment.md#dual-sensor-deployment-on-21-november-2026).

On 3 November 2026, the operator reported successful authenticated message delivery and verified that anonymous
connections were rejected. Broker topic permissions were also checked: the device account could not publish to the
acknowledgement topic or another box's topic.

## Integration check — 3 November 2026

Real SCD41 readings were sent from the Raspberry Pi to the server through MQTT. The publisher received `stored`
acknowledgements.

A new reading recorded on 3 November 2026 at 23:02:57 UTC, with a temperature of 18.91°C, appeared on the History page.

This check covered the Raspberry Pi, broker, standalone MQTT worker, MySQL and web application.
It predates the FastMQTT deployment and does not verify the current ingestion service.

## Connection and permissions

- Host: `mqtt.tempsafe.app`; TCP port: `8883`.
- TLS: verify the hostname and certificate using the operating system trust store; minimum TLS 1.2.
- Device username: `device-TS-01`; supply its separate password privately.
- Backend username: `backend-ingest`; never distribute this account to devices.
- Device publishes to `tempsafe/boxes/TS-01/readings` and subscribes to `tempsafe/boxes/TS-01/acks`.
- A compatible device also subscribes to `tempsafe/boxes/TS-01/configuration` for its active threshold profile.
- The [broker ACL](../../deploy/mosquitto.acl.example) also permits the device to write to its
  `configuration/applied` topic and the backend to read from it. The backend reads the box's
  `readings` topic and writes to its `acks` and `configuration` topics.
- Use QoS 1 and `retain=false` for readings and acknowledgements.
- Use QoS 1 and `retain=true` for configuration.
- The AWS rules recorded on 3 November allow TCP 8883 from `0.0.0.0/0`, supporting
  devices that change Wi-Fi networks or use a mobile hotspot.
  TLS, device credentials and topic ACLs remain mandatory. See [network rules](deployment.md#network-access).

The broker ACL is the identity boundary: the subscriber cannot see the original publisher's username.
Grant write access to each readings topic only to the device account assigned to that box.
The subscriber additionally checks that the payload's box ID matches that topic.

## Message contract

Publish the [ReadingCreate JSON payload](../api/api-contract.md#saving-incoming-readings) to the device's
readings topic, with a maximum MQTT payload of 4096 bytes. The box and profile must already exist in
MySQL. Preserve the sample UUID, persistent sequence and observation time on every retry.

The version 1 readings payload now includes `sensor_location: "inside"` or
`"outside"`. Older payloads without it are treated as `inside`; `null` and unknown
locations are rejected. Both sensors use the existing readings and acknowledgement
topics and one persistent box-wide sequence counter. Each attempt has its own UUID.
The acknowledgement shape below does not change. Deploy the database migration and
backend first: an older strict backend rejects the new field. See the
[dual-sensor rollout](dual-sensor-rollout.md).

After a database commit, or an identical retry of a stored record, the subscriber publishes:

```json
{
  "schema_version": 1,
  "sample_id": "2e8a8349-8694-47b7-8abe-284adf85738a",
  "status": "stored"
}
```

The device must subscribe before publishing and keep its SQLite record pending until it receives
this acknowledgement for that sample ID. The MQTT `PUBACK` packet confirms that the broker received the message.
If the application acknowledgement is missing, retry with bounded backoff and the unchanged payload,
including observation time, sample ID, profile ID and sequence number. Reconnect and resubscribe after
network loss, and retry pending records after either device or subscriber restarts.

The subscriber uses clean MQTT sessions: the local device outbox and application retries are required
when the subscriber is offline. QoS 1 alone does not guarantee database delivery.
Invalid data, unknown references, conflicting retries and database failures receive no `stored`
acknowledgement. Preserve those records and investigate subscriber logs rather than deleting them or
generating replacement identifiers. Retained messages are not supported for readings or acknowledgements.

## Device threshold configuration contract

After the configuration API commits a selected profile, the backend requests publication to
`tempsafe/boxes/{box_id}/configuration`. The Pi validates this version 1 payload:

```json
{
  "schema_version": 1,
  "box_id": "TS-01",
  "profile_id": "e93a4368-e11a-4f27-8b31-d55d61392548",
  "lower_c": "0.00",
  "warning_c": "24.00",
  "upper_c": "25.00"
}
```

Limits are decimal strings, as in the configuration API. The device must validate the schema
version, box and profile identifiers and finite limits with `lower_c < warning_c < upper_c`.
It saves the complete profile locally and uses its limits and `profile_id` for subsequent samples,
LED and buzzer decisions. Previously queued samples keep their original profile IDs. During an
outage the device continues using its last valid saved configuration.

One background worker publishes only for `MQTT_BOX_ID`. It reads the selected profile from MySQL
after each API wake-up, on connection and every 30 seconds. Each attempt times out after 10 seconds.
Repeated publication repairs failed sends and lost retained broker state, including after a backend
restart. It always re-reads the selected profile; obsolete request payloads are not kept for retries.
The worker locks the same box row as API updates until it has queued publication, preserving order
with concurrent settings changes. A missing box or selection produces no configuration message.

`PUT /api/boxes/{box_id}/configuration` confirms database storage, not device adoption. An MQTT
failure does not roll back that commit. With MQTT disabled, the worker does not run. The API can
manage other boxes, but this instance publishes only for its configured box. The device contract requires the Pi to
commit the profile in SQLite,
then publish a QoS 1, non-retained confirmation to `tempsafe/boxes/{box_id}/configuration/applied`. The JSON contains
`schema_version: 1`, `box_id` and `profile_id`. The backend records a matching
confirmation in `box_configuration.applied_profile_id`. NULL means no selection
has been confirmed. Duplicate confirmations are idempotent. A late confirmation
for a superseded selection cannot overwrite the latest confirmed selection.
The [Pi publisher](../../device/mqtt_publisher.py) retries a failed SQLite save
before sending the confirmation. If the connection drops, it can queue the saved
profile ID once subscriptions are ready again. Receiving the retained or periodically
republished profile triggers a fresh confirmation, including after a publisher restart.

### Configuration rollout

1. Back up the database. Apply [migration 008](../../database/migrations/008_add_applied_profile.sql)
   once to an existing schema. The fresh baseline includes the column.
   Run the updated [runtime grants](../../database/operations/runtime-grants.sql)
   as the database administrator so FastAPI can update the confirmation.
2. Merge the [per-box ACL rules](../../deploy/mosquitto.acl.example) into the
   broker's existing user entries and reload Mosquitto. Only the assigned device
   may publish confirmations for its box. The backend subscribes to that topic.
3. Deploy the matching backend and restart its single worker with MQTT enabled.
4. Deploy a Pi publisher that sends the applied confirmation together with the matching logger. Change the limits
   through Settings
   and verify the retained JSON, the saved Pi profile, LED/buzzer behaviour and new readings with
   the selected `profile_id`. Compare the requested and confirmed IDs with
   `SELECT profile_id, applied_profile_id FROM box_configuration WHERE box_id='TS-01'`.
   Capture an older buffered sample's ID and profile before reconnecting, then
   check the same pair in backend history. Restore the previous limits after the drill.
5. With the Pi disconnected, change the limits again. Reconnect and verify it receives the latest
   configuration. Restart the Pi and check its saved limits. In an isolated environment, also test
   a broker outage during an API save, backend restart and two rapid settings changes; the final
   retained profile must match `GET /api/boxes/{box_id}/configuration`.

## Deploy on the existing EC2 server

The hosted service is already configured. On 8 November, verification found:

- `tempsafe.service` runs FastAPI with one Uvicorn worker; the old standalone
  `tempsafe-mqtt.service` is disabled.
- `/etc/systemd/system/tempsafe.service.d/mqtt.conf` enables MQTT and loads
  `/etc/tempsafe/mqtt.env`, owned by `root:root` with mode `600`.
- The broker resolves to `127.0.0.1` on EC2, while TLS still verifies
  `mqtt.tempsafe.app`. The configured client ID is `tempsafe-ingest-TS-01`.

For future updates or reconstruction, follow the
[application update procedure](deployment.md#updating-the-application), including database backups
and required migrations. Deploy the reviewed commit to `/home/ubuntu/Smart-Box` and install its dependencies:

```bash
cd /home/ubuntu/Smart-Box
.venv/bin/python -m pip install -e .
```

The subscriber on EC2 should reach the broker through loopback while still verifying its public TLS name.
In `/etc/hosts` on EC2 only, add the following mapping if it is not already present:

```text
127.0.0.1 mqtt.tempsafe.app
```

Keep public DNS pointing to the EC2 public address. Verify the server's local resolution with
`getent ahostsv4 mqtt.tempsafe.app`. This avoids depending on access to the public port from the server itself.

Preserve the existing `/etc/tempsafe/mqtt.env` and its credentials. If rebuilding the service,
create that file with root ownership and mode 600 using the following settings:

```dotenv
MQTT_HOST=mqtt.tempsafe.app
MQTT_PORT=8883
MQTT_USERNAME=backend-ingest
MQTT_PASSWORD=replace-with-the-backend-mqtt-password
MQTT_BOX_ID=TS-01
MQTT_CLIENT_ID=tempsafe-ingest-TS-01
```

Keep the hosted FastAPI service's restricted MySQL credentials in
`/etc/tempsafe/runtime-database.env` as described in the [database connection guide](database-connections.md).
The MQTT override below adds the broker settings.
Never commit either real environment file, password files or certificate private keys.

The systemd override below sets `MQTT_ENABLED=true`. Keep that switch in the override
and avoid conflicting values in the environment files.
Keep the client ID unique; another client using it can disconnect the running subscriber.

FastMQTT starts and stops with FastAPI using `lifespan`, and registers the readings handler with
`@mqtt.subscribe(...)`. Database operations use asynchronous SQLAlchemy sessions.
The configuration worker is cancelled before MQTT disconnects and the MySQL pool closes.
TLS certificate and hostname verification remain enabled. Initial connection failure or a 15-second
startup timeout prevents application startup; systemd retries the service. After a lost connection,
the client retries indefinitely and renews its subscription.

Stop the old standalone service if it was installed:

```bash
sudo systemctl disable --now tempsafe-mqtt.service
```

If systemd reports that the old unit does not exist, continue. Do not run both consumers.
Edit `/etc/systemd/system/tempsafe.service.d/mqtt.conf` with `sudoedit` to match the following
override. On a new host, create the `tempsafe.service.d` directory first. The empty
`ExecStart=` clears the inherited command so the next line can set the replacement.

```text
[Service]
EnvironmentFile=/etc/tempsafe/mqtt.env
Environment=MQTT_ENABLED=true
ExecStart=
ExecStart=/home/ubuntu/Smart-Box/.venv/bin/python -m uvicorn tempsafe.main:app --host 127.0.0.1 --port 8000 --workers 1
Restart=on-failure
RestartSec=5
```

Keep the existing working directory and database environment settings. Use exactly one Uvicorn worker
and no production reload: each process creates its own MQTT client.

```bash
sudo systemctl daemon-reload
sudo systemctl restart tempsafe
sudo systemctl status tempsafe --no-pager -l
sudo journalctl -u tempsafe -n 30 --no-pager
```

For local HTTP-only development, leave `MQTT_ENABLED=false` in `.env`. The
[local Compose setup](../../README.md#run-tempsafe-locally-with-docker-compose) instead enables MQTT
against an isolated broker inside the Compose network. To connect a development subscriber to
the hosted TLS broker, use separately authorised settings and a unique client ID; do not reuse
`tempsafe-ingest-TS-01` while the server is running.

The application emits `Subscribed to tempsafe/boxes/TS-01/readings` at INFO level when the broker
accepts the subscription. Whether it appears in the journal depends on the application logging
configuration. A broker connection or running service alone does not prove successful ingestion.

## Validation and remaining work

The current deployment still needs the following device integration checks:

1. Send a fresh Pi reading and match its sample ID to a `stored` acknowledgement,
   the MySQL record and the signed-in history view.
2. Retry that identical payload and confirm another acknowledgement but only one
   database record.
3. Interrupt and restore the device connection, then confirm pending SQLite
   records are retried and marked uploaded only after storage acknowledgement.

Test database failures in an isolated environment, not by stopping the hosted database.
Confirm there is no `stored` acknowledgement on failure and that an unchanged retry
succeeds after recovery.

Run the focused backend unit tests with the project's development dependencies and
required environment configured:

```bash
.venv/bin/python -m pytest tests/backend/test_mqtt.py -q
```

Unit tests cover storage before acknowledgement, failure without acknowledgement, mismatched box/topic,
invalid JSON and quality, retained and oversized payloads, repeated unchanged delivery, and wildcard configuration.
They use a mock storage boundary and do not replace the MQTT-to-MySQL integration test.

HTTP publishers use a separate device key restricted to their assigned box.
See the [API authentication guide](../api/api-contract.md#authentication).
