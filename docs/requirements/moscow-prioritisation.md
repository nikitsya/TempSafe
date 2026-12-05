# TempSafe - MoSCoW Feature Prioritisation

The 8 November 2026 review recorded priorities for 15 functional requirements. FR-13 moved
from Should Have to Must Have. The [functional requirements](functional-requirements.md) define
the acceptance criteria. The prototype also includes the [outside comparison sensor](../operations/dual-sensor-rollout.md)
added after that review.

## Feature priority matrix

✓ marks the current priority. In the FR-13 row, ← points from its former priority to its current one.
Items without an FR ID are follow-up ideas or exclusions. The implementation notes below distinguish delivered behaviour from open checks.

| ID    | Feature                                                                              | Must Have | Should Have | Could Have | Won’t Have This Time |
|-------|--------------------------------------------------------------------------------------|:---------:|:-----------:|:----------:|:--------------------:|
| FR-01 | Sign in and sign out                                                                 |    ✓     |             |            |                      |
| FR-02 | Restrict access to the assigned prototype box                                        |    ✓     |             |            |                      |
| FR-03 | Measure and record internal temperature                                              |    ✓     |             |            |                      |
| FR-04 | Show the latest temperature and its freshness                                        |    ✓     |             |            |                      |
| FR-05 | Classify readings against a configured profile                                       |    ✓     |             |            |                      |
| FR-06 | Provide a local LED warning                                                          |    ✓     |             |            |                      |
| FR-07 | Display temperature history                                                          |    ✓     |             |            |                      |
| FR-08 | Flag a possible loss of device contact                                               |    ✓     |             |            |                      |
| FR-09 | Buffer readings while offline                                                        |    ✓     |             |            |                      |
| FR-10 | Handle duplicate and delayed uploads                                                 |    ✓     |             |            |                      |
| FR-11 | Refresh the dashboard automatically                                                  |           |     ✓      |            |                      |
| FR-12 | Record review of a flagged sample                                                    |           |     ✓      |            |                      |
| FR-13 | Estimate observed excursion periods                                                  |    ✓     |      ←      |            |                      |
| FR-14 | Send phone notifications                                                             |    ✓     |             |            |                      |
| FR-15 | Provide an audible buzzer alert                                                      |           |     ✓      |            |                      |
| —     | Native mobile application                                                            |           |             |     ✓     |                      |
| —     | Automatic cooling or temperature regulation                                          |           |             |            |          ✓          |
| —     | GPS tracking and box-opening detection                                               |           |             |            |          ✓          |
| —     | Humidity reporting and weight measurement |           |             |            |          ✓          |
| —     | Integration with ambulance-service systems or ePCR                                   |           |             |            |          ✓          |
| —     | Patient records, medication administration and controlled-drug accounting            |           |             |            |          ✓          |
| —     | Automated clinical decisions about medicine use or disposal                          |           |             |            |          ✓          |
| —     | Clinical deployment or testing with real medicines                                   |           |             |            |          ✓          |

## Implementation notes

- **FR-01–02.** The backend checks sessions and box assignments. The dashboard displays **No access**
  for an inaccessible box. See the [API contract](../api/api-contract.md#authentication) and [dashboard](../../frontend/static/js/dashboard.js).
- **FR-03–06, FR-08 and FR-11.** The Pi records the outcome of each sampling attempt with a sequence number.
  When its clock is unsynchronised it stores a null observation time. Inside measurements control the LED.
  The dashboard polls every five seconds. **Last measured** shows the age of the reading.
  The API returns the last receipt time. The interface uses it for **Offline** and the elapsed
  time in the notification. Displaying the exact last receipt time on the dashboard remains open under FR-08.
  See the [device guide](../../device/README.md) and [frontend guide](../../frontend/README.md#dashboard-behaviour).
- **FR-07 and FR-13.** History offers a graph and table for each of the last seven Irish calendar days.
  Alerts shows excursion times, estimated durations and peak temperatures. Sensor faults and time gaps break
  continuity. The two sensors share a sequence counter. See the [history guide](../../frontend/README.md#history-behaviour-and-limitations).
- **FR-09–10.** The Pi keeps unacknowledged readings in SQLite and retries with the original identifiers.
  The backend acknowledges storage after the database commit. The 24-hour offline run with a physical
  restart remains an acceptance check. See the [MQTT guide](../operations/mqtt.md#validation-and-remaining-work)
  and [test plan](../testing/plans/initial-test-plan.md).
- **FR-12.** MySQL has a review table. Recording a review has no API endpoint or user-interface control.
- **FR-14.** The hosted sender delivered three temperature notifications to a [physical iPhone](../testing/web/iphone-web-push-2026-12-05.md)
  with the app closed. Timing a physical Pi reading through the automatic delivery queue remains an
  [open check](../testing/backend/release-handover-71825.md#remaining-handover-checks).
- **FR-15.** The passive buzzer sounds during an Alert. A manual silence control remains open.
  See the [buzzer test](../testing/hardware/buzzer-alert.md).

## Decision rules

- **Must Have:** without this feature, the core monitoring journey is incomplete or gives misleading information.
- **Should Have:** valuable for the user, but the core journey has an acceptable temporary alternative.
- **Could Have:** an enhancement to consider after the essential features are implemented and tested.
- **Won't Have This Time:** excluded from this release to keep the prototype achievable.

## Universal Design justification

The selected principles are documented in [design principles](../design/accessibility/design-principles.md):

- **P3 - Simple and Intuitive Use:** keep the main journey clear and reduce unnecessary interaction.
- **P4 - Perceptible Information:** communicate status through readable text, symbols and colour; distinguish current,
  stale and missing information.
- **P5 - Tolerance for Error:** make faults visible and prevent loss, duplication or misleading interpretation of
  records.

Accessibility is part of the essential interface, rather than an optional feature. Keyboard access, clear labels,
readable contrast, warnings that do not rely on colour alone and a table alternative to the graph apply to the Must Have
screens. Security and storage features also have technical justifications; their priority does not depend solely on
Universal Design.

## Must Have

| ID    | Feature                                        | Why it is essential                                                                                                                                                       | UX / Universal Design justification                                                                                                                                                                                  |
|-------|------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-01 | Sign in and sign out                           | Establish an authorised user session before accessing box data.                                                                                                           | P3: clear login, failure and logout states support a predictable journey.                                                                                                                                            |
| FR-02 | Restrict access to the assigned prototype box  | Multiple assigned users share the single prototype box; unassigned users are denied through both the interface and API.                                                   | P3/P5: a clear shared-box identity reduces confusion; permission enforcement prevents inappropriate access.                                                                                                          |
| FR-03 | Measure and record internal temperature        | Temperature monitoring is the purpose of the prototype; readings need identity, time and quality information.                                                             | P5: a failed sensor read must not become a plausible temperature value.                                                                                                                                              |
| FR-04 | Show the latest temperature and its freshness  | A value without its age can mislead the user about the current condition.                                                                                                 | P3/P4: show value, units, observation time and explicit unknown, stale or sensor-error states.                                                                                                                       |
| FR-05 | Classify readings against a configured profile | Users need to distinguish Normal, early Warning and Alert against the configured profile.                                                                                 | P4/P5: use named states and symbols; an invalid reading must never be labelled normal.                                                                                                                               |
| FR-06 | Provide a local LED warning                    | Local feedback must continue when the network is unavailable.                                                                                                             | P4/P5: use a single-colour LED on for Warning/Alert and a distinct blink pattern for sensor failure; the dashboard also uses text and symbols. An unlit LED is not proof of working power or acceptable temperature. |
| FR-07 | Display temperature history                    | A current reading cannot explain what happened earlier.                                                                                                                   | P4/P5: provide a graph and readable table, with visible gaps and original observation times.                                                                                                                         |
| FR-08 | Flag a possible loss of device contact         | The user must be able to distinguish missing communication from valid current monitoring.                                                                                 | P4/P5: use the last receipt time for contact and the observation time for freshness.                                                                                                                                 |
| FR-09 | Buffer readings while offline                  | Intermittent connectivity must not immediately erase observation history.                                                                                                 | P5: retain at least 24 hours of sample attempts through a normal restart; show limitations rather than implying uninterrupted monitoring.                                                                            |
| FR-10 | Handle duplicate and delayed uploads           | Reconnection must not duplicate records or replace the current state with older data.                                                                                     | P5: preserve trustworthy history and avoid presenting a delayed historical warning as a current event.                                                                                                               |
| FR-13 | Estimate observed excursion periods            | Moved from Should Have to Must Have because Shannon needs to see the estimated duration and peak temperature at a glance in the [main use case](main-use-case.md) (P3).   | P5: label durations as estimates and break periods at gaps in the readings.                                                                                                                                          |
| FR-14 | Send phone notifications                       | Staff away from the box need a remote Warning or Alert with connectivity and permission. The backend sends fresh state transitions to assigned users with a subscription. | P4/P5: clear box identity, reading and time; avoid misleading delayed alerts and expose delivery failures.                                                                                                           |

Early Warning is part of FR-05 and FR-06, not an optional enhancement. The physical LED does not distinguish states by
colour; the application uses green, amber and red with labels and symbols.

## Should Have

| ID    | Feature                             | Why it is valuable                                              | Temporary alternative and UD justification                                                                                                                     |
|-------|-------------------------------------|-----------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-11 | Refresh the dashboard automatically | Reduce repeated interaction while viewing status.               | A clearly labelled manual refresh can support the baseline journey. P3: automatic refresh reduces effort, with refresh failures visible.                       |
| FR-12 | Record review of a flagged sample   | Help users record that a flagged observation has been reviewed. | The user can inspect history without recording acknowledgement. P3/P5: distinguish reviewed from resolved; acknowledgement must not remove an ongoing warning. |
| FR-15 | Provide an audible buzzer alert     | Add local audible feedback on Alert when available.             | P4: complement LED and application information. Visual feedback remains the temporary alternative; a silence control must not clear the warning.               |

## Could Have

A native mobile application is a possible follow-up, subject to team agreement. See the
[platform scope](../project-scope.md#application-platform) for the web application and Home Screen installation.

## Won't Have This Time

| Feature                                                                              | Reason for exclusion                                                                            |
|--------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------|
| Automatic cooling or temperature regulation                                          | Monitoring is the core goal; active regulation introduces additional hardware and control work. |
| GPS tracking and box-opening detection                                               | These do not support the selected temperature-monitoring journey directly.                      |
| Humidity reporting and weight measurement | The prototype uses both sensors for temperature and has no weight sensor.           |
| Integration with ambulance-service systems or ePCR                                   | Requires external access and integration beyond the bench prototype.                            |
| Patient records, medication administration and controlled-drug accounting            | Outside the agreed monitoring scope.                                                            |
| Automated clinical decisions about medicine use or disposal                          | The prototype reports observations; staff follow their service's procedures.                    |
| Clinical deployment or testing with real medicines                                   | The assessed prototype is limited to demonstration and bench testing.                           |
