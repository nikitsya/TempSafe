# iPhone notifications with TempSafe closed

**5 December 2026 · Pass.** The tester confirmed that all three expected temperature notifications for box TS-01
appeared on the iPhone while the TempSafe Home Screen web app was closed.

## How the test ran

TempSafe appeared on the iPhone Home Screen with its blue box-and-thermometer icon. The tester switched on
**Notifications** in **Settings** and returned to the Home Screen. [TempSafe icon](../../assets/testing/iphone-web-push-2026-12-05/home-screen-icon.png) · [Notification switch on](../../assets/testing/iphone-web-push-2026-12-05/notifications-enabled.png)

Over five minutes, a script added synthetic readings to the hosted TS-01 database and called the deployed Web Push
sender directly for this iPhone subscription. The box limits were 0 °C minimum, 24 °C for Warning and 25 °C maximum.

## What arrived on the iPhone

| Reading time (Dublin) | Inside temperature | Expected notification | What the tester saw                                                                                                                                                                                                                        |
|-----------------------|-------------------:|-----------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 10:42:35              |            24.3 °C | TS-01: Warning        | The Home Screen banner showed 24.3 °C at 10:42 and prompted the tester to open TempSafe. [Warning banner](../../assets/testing/iphone-web-push-2026-12-05/home-screen-warning.png)                                                         |
| 10:43:06              |            26.6 °C | TS-01: Alert          | The Home Screen banner showed 26.6 °C at 10:43 with the same prompt. [High-temperature Alert banner](../../assets/testing/iphone-web-push-2026-12-05/home-screen-high-alert.png)                                                           |
| 10:43:51              |            −0.5 °C | TS-01: Alert          | The tester confirmed receipt after the temperature fell below the minimum. The screenshot shows the matching reading in History. [Low-temperature Alert in History](../../assets/testing/iphone-web-push-2026-12-05/history-low-alert.png) |

Apple's push service returned HTTP 201 for each send. The tester's observations confirm delivery on the phone. The run
did not measure delivery time to the second or exercise the automatic queue from Raspberry Pi ingestion.

## What the dashboard showed

At 10:43 the inside temperature had returned to **Normal** at 22.4 °C. The outside sensor still read 27.5 °C, so the
dashboard displayed **“Warm outside. The temperature inside is still normal.”** After a sensor fault and a gap in
readings, the dashboard returned to Normal. At 10:46 it showed 21.4 °C inside and the day's range of −0.5 °C to 28.0
°C. [Warm outside banner](../../assets/testing/iphone-web-push-2026-12-05/dashboard-warm-outside.png) · [Dashboard after recovery](../../assets/testing/iphone-web-push-2026-12-05/dashboard-recovery.png)

After the run, all 30 synthetic readings were removed (15 inside and 15 outside). A database check found zero test
readings remaining.
