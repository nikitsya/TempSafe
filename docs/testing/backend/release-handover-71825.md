# Backend release verification for Scrumwise #71825

On 3 December 2026, the full backend suite passed on commit [
`fa8665cfd4200f2e10c197a5984b8c775bee00da`](https://github.com/nikitsya/TempSafe/commit/fa8665cfd4200f2e10c197a5984b8c775bee00da).
Schema preservation, access control and recovery from an Alert passed locally. On 5 December, the tester confirmed
receipt of three temperature notifications with TempSafe closed on an
iPhone. [Physical iPhone test](../web/iphone-web-push-2026-12-05.md)

## Environment and test result

The run used Python 3.11.0, pytest 9.1.1 and a temporary MySQL 9.4.0 instance on macOS. MySQL listened on the loopback
interface and contained only synthetic data. The test environment selected the `tempsafe_release_71825` database and
disabled MQTT. API requests used the FastAPI application in process. The temporary server was stopped after
verification.

From the repository root, with the isolated database connection variables set, the command was:

```sh
MQTT_ENABLED=false .venv/bin/python -m pytest tests/backend -v
```

**191 passed in 2.02 seconds.** Both warnings were Starlette deprecations, one for the HTTPX test client and the other
for the HTTP 422 constant.

## Database upgrade

The starting point was
the [schema before migration 008](https://github.com/nikitsya/TempSafe/blob/c143d38aa60d58655c5d897b8cf22940c9014252/database/schema.sql).
It held two boxes, two users, two assigned profiles and three readings, including an outside sensor error with a null
temperature. [Migration 008](../../../database/migrations/008_add_applied_profile.sql)
and [migration 009](../../../database/migrations/009_add_web_push.sql) ran in order. The full test suite then ran
against this upgraded database.

| Comparison                           | Result                                                                                                                                                      |
|--------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Readings and their recorded profiles | All three complete rows matched before and after. All three still joined to the same profile and box.                                                       |
| Configuration and access             | Both profile records, both selected profiles and both user-to-box assignments matched. The two existing selections had no device confirmation, as expected. |
| Web Push tables                      | All three new tables existed and were empty immediately after migration.                                                                                    |

## Access control

| Request                                            | Observed result                                                                                                                                          |
|----------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------|
| Anonymous requests to each Web Push route          | Getting the public key, registering a subscription and deleting a subscription each returned 401.                                                        |
| Two signed-in users, each assigned a different box | Each received 200 for their own box and 404 for the other box. The suite also verified configuration changes and reading access against box assignments. |
| Subscription owner                                 | The public key and registration returned 200. Deletion returned 204 and removed the row.                                                                 |
| Other signed-in user                               | Registering the same endpoint returned 409. Deletion returned 204 and a database query confirmed that the owner's row still existed.                     |

## Alert and recovery

Four fresh inside readings were submitted through the device HTTP endpoint for test box `TS-01`. The upper limit was
25.00 °C. The assigned user's latest-reading response reported the following states.

| Observation time (UTC) | Sequence | Temperature | State  |
|------------------------|---------:|------------:|--------|
| 17:33:23               |      100 |    22.00 °C | Normal |
| 17:33:26               |      101 |    27.00 °C | Alert  |
| 17:33:29               |      102 |    29.50 °C | Alert  |
| 17:33:32               |      103 |    22.50 °C | Normal |

The backend sent one delivery to the simulated provider for the assigned user's subscription, for sample
`c385a43d-4e3f-4ca0-995a-5a9a619409c2` at 17:33:26 UTC. MySQL recorded one attempt and an HTTP 201 response. The second
high reading produced no additional delivery. After recovery the history API still returned all four sample IDs with
their original observation times and both Alert readings, including the 29.50 °C peak.

Replaying those four readings in local Chrome with the release frontend showed one Alert at 17:33 with a peak of
29.5 °C in **Alerts → Status**. **History → Readings** showed both Alert readings at 17:33:26 and 17:33:29 and the
return to Normal at 17:33:32. The browser used replayed API responses for this check.

## Production deployment

On 3 December 2026 at 17:40 UTC, the hosted service moved from `b0ec450` to
[`f4cc7c1`](https://github.com/nikitsya/TempSafe/commit/f4cc7c1055ec957b57ba47f6f975007efb126152).
The deployed application code matches the tested commit. The additional commit contains this handover report.
Before deployment, the compressed MySQL backup passed its integrity checks. Migrations 008 and 009 and the VAPID
configuration were already present.

After restart, public HTTPS returned 200 for health, the service worker and the manifest. The published Web Push
scripts, settings page and stylesheet matched the release. The protected public-key endpoint returned 401 for an
anonymous request. The service account could read the matching VAPID key pair and query all three push tables.
MySQL was healthy and the application had an established MQTT connection. There were 913 readings before and
after deployment and zero registered push subscriptions at the time of verification.

## Remaining handover checks

- Time a fresh Alert from device ingestion through the hosted delivery queue to the phone. Record the sample ID,
  observation time and actual receipt time.
  The [delivery guide](../../operations/web-push.md#delivery-checks) sets a 60-second target.
- Return the test box to Normal and match the phone notification to the same episode in the hosted history.
- Link this report from Scrumwise item #71825 when it is available to the team.
