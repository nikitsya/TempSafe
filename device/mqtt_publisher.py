import asyncio
import json
import os
import ssl
from queue import SimpleQueue, Empty
from threading import Event
from time import monotonic
from uuid import UUID

import paho.mqtt.client as mqtt
from sqlalchemy import select, update
from sqlalchemy.exc import SQLAlchemyError

from configuration import (
    configuration_from_payload,
    ensure_active_configuration,
    save_active_configuration,
)
from database import AsyncSessionLocal, engine, initialise_database
from models import Reading

BOX_ID = "TS-01"
MQTT_HOST = "mqtt.tempsafe.app"
MQTT_PORT = 8883
MQTT_USERNAME = "device-TS-01"

READINGS_TOPIC = f"tempsafe/boxes/{BOX_ID}/readings"
ACKS_TOPIC = f"tempsafe/boxes/{BOX_ID}/acks"
CONFIGURATION_TOPIC = f"tempsafe/boxes/{BOX_ID}/configuration"

subscription_ready = Event()


def on_connect(client, userdata, flags, reason_code, properties):
    subscription_ready.clear()

    if reason_code.is_failure:
        print("MQTT connection failed:", reason_code)
        return

    print("Connected to MQTT broker")
    result, _ = client.subscribe([
        (ACKS_TOPIC, 1),
        (CONFIGURATION_TOPIC, 1),
    ])

    if result != mqtt.MQTT_ERR_SUCCESS:
        print("Could not request MQTT subscriptions")


def on_subscribe(client, userdata, mid, reason_codes, properties):
    if not reason_codes or any(code.is_failure for code in reason_codes):
        print("MQTT subscription rejected")
        return

    subscription_ready.set()
    print("Ready to receive acknowledgements and configuration")


def on_disconnect(client, userdata, disconnect_flags, reason_code, properties):
    subscription_ready.clear()
    print("MQTT disconnected:", reason_code)


acknowledgements = SimpleQueue()
configuration_updates = SimpleQueue()
pending_configuration = None


def on_message(client, userdata, message):
    if len(message.payload) > 4096:
        return

    if message.topic == CONFIGURATION_TOPIC:
        try:
            configuration_updates.put(
                configuration_from_payload(message.payload)
            )
        except ValueError:
            print("Invalid configuration ignored")
        return

    if message.topic != ACKS_TOPIC or message.retain:
        return

    try:
        ack = json.loads(message.payload)

        if not isinstance(ack, dict):
            return

        if type(ack.get("schema_version")) is not int:
            return

        if ack["schema_version"] != 1 or ack.get("status") != "stored":
            return

        sample_id = str(UUID(ack["sample_id"]))

    except (ValueError, TypeError, KeyError, AttributeError):
        print("Invalid acknowledgement ignored")
        return

    acknowledgements.put(sample_id)


async def apply_pending_configuration_updates(client):
    """Save the newest configuration and queue its confirmation for delivery."""
    global pending_configuration
    while True:
        try:
            pending_configuration = configuration_updates.get_nowait()
        except Empty:
            break
    if pending_configuration is None:
        return
    try:
        await save_active_configuration(pending_configuration)
    except Exception as error:
        print("Configuration was not saved; will retry:", error)
        return
    print("Active configuration updated:", pending_configuration.profile_id)
    result = client.publish(
        f"{CONFIGURATION_TOPIC}/applied",
        json.dumps({"schema_version": 1, "box_id": BOX_ID, "profile_id": pending_configuration.profile_id}),
        qos=1, retain=False,
    )
    if result.rc == mqtt.MQTT_ERR_SUCCESS:
        pending_configuration = None


def make_payload(reading):
    return json.dumps({
        "schema_version": 1,
        "sample_id": reading.sample_id,
        "box_id": reading.box_id,
        "sequence_no": reading.sequence_no,
        "sensor_location": reading.sensor_location,
        "profile_id": reading.profile_id,
        "observed_at": (
            reading.observed_at if reading.clock_reliable else None
        ),
        "clock_reliable": bool(reading.clock_reliable),
        "temperature_c": reading.temperature_c,
        "quality": reading.quality,
    }, allow_nan=False)


def create_client():
    password = os.environ.get("MQTT_PASSWORD")
    if not password:
        raise RuntimeError("MQTT_PASSWORD is not set")

    client = mqtt.Client(
        mqtt.CallbackAPIVersion.VERSION2,
        client_id=f"tempsafe-device-{BOX_ID}",
        protocol=mqtt.MQTTv5,
    )

    client.username_pw_set(MQTT_USERNAME, password)

    tls = ssl.create_default_context()
    tls.minimum_version = ssl.TLSVersion.TLSv1_2
    client.tls_set_context(tls)

    client.on_connect = on_connect
    client.on_subscribe = on_subscribe
    client.on_disconnect = on_disconnect
    client.on_message = on_message

    client.connect_timeout = 10
    client.reconnect_delay_set(min_delay=1, max_delay=30)

    return client


async def get_pending_reading():
    async with AsyncSessionLocal() as session:
        reading = await session.scalar(
            select(Reading)
            .where(
                Reading.uploaded == 0,
                Reading.box_id == BOX_ID,
            )
            .order_by(Reading.sequence_no)
            .limit(1)
        )

        if reading is None:
            return None

        return reading.sample_id, make_payload(reading)


async def mark_uploaded(sample_id):
    async with AsyncSessionLocal.begin() as session:
        await session.execute(
            update(Reading)
            .where(
                Reading.sample_id == sample_id,
                Reading.box_id == BOX_ID,
                Reading.uploaded == 0,
            )
            .values(uploaded=1)
        )

    print("Server confirmed storage:", sample_id)


async def send_and_wait(client, sample_id, payload):
    result = client.publish(
        READINGS_TOPIC,
        payload,
        qos=1,
        retain=False,
    )

    if result.rc != mqtt.MQTT_ERR_SUCCESS:
        print("Publish failed; record remains pending")
        return False

    deadline = monotonic() + 15

    while subscription_ready.is_set():
        # Apply limits even while waiting for a delayed sample acknowledgement.
        await apply_pending_configuration_updates(client)
        remaining = deadline - monotonic()
        if remaining <= 0:
            break

        try:
            acknowledged_id = acknowledgements.get_nowait()
        except Empty:
            await asyncio.sleep(min(remaining, 0.1))
            continue

        if acknowledged_id == sample_id:
            await mark_uploaded(sample_id)
            return True

    print("No storage confirmation; record remains pending")
    return False


async def main():
    await initialise_database()
    await ensure_active_configuration()

    client = create_client()
    retry_delay = 2

    client.connect_async(MQTT_HOST, MQTT_PORT)
    client.loop_start()

    try:
        while True:
            await apply_pending_configuration_updates(client)

            if not subscription_ready.is_set():
                await asyncio.sleep(1)
                continue

            try:
                pending = await get_pending_reading()
                if pending is None:
                    await asyncio.sleep(1)
                    continue
                sample_id, payload = pending
                sent = await send_and_wait(client, sample_id, payload)
            except (SQLAlchemyError, ValueError, TypeError, OSError) as error:
                print("Queue delivery error; records remain pending:", error)
                sent = False

            if sent:
                retry_delay = 2
            else:
                await asyncio.sleep(retry_delay)
                retry_delay = min(retry_delay * 2, 30)

    finally:
        client.disconnect()
        client.loop_stop()
        await engine.dispose()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("Publisher stopped.")
