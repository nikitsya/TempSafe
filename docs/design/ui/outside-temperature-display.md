# Outside temperature on the website

## Current dashboard

Expand **Outside sensor** below the daily range to see the latest outside value and time, or the
reason a value is unavailable. The collapsed row distinguishes **Reporting**, **Sensor fault**, **No recent readings**
and **No readings yet**.

When a fresh outside reading reaches the warning threshold, the row shows **Warm outside** in amber.
While the inside is Normal, an amber notice below the current reading asks the user to check where the box is kept.
When both sensors confirm a rise, the forecast headline gives the inside warning threshold and estimated time to reach
it.
The action appears underneath, followed by the basis for the estimate (the last two minutes of inside readings). Only
inside readings determine temperature
alerts, the two graphs, the History table and its CSV export.

## How the estimate works

The dashboard compares the latest outside measurement with the first continuous reading at least two
minutes earlier, up to four minutes back. A rise of at least 0.3°C qualifies. While the inside is Normal,
the forecast also requires at least four continuous, reliable inside measurements in the last two minutes,
with a fitted rise of at least 0.2°C per minute. The calculation is:

```text
minutes = (warning threshold − latest inside temperature) / inside rise per minute × 0.85
```

The dashboard rounds down to whole minutes and displays *in less than a minute* for estimates below one minute.
The 0.85 factor comes from one bench run. Outside temperature has no box alarm classification and cannot
trigger the buzzer or a push notification. See the [dashboard implementation](../../../frontend/static/js/dashboard.js)
and the [API contract](../../api/api-contract.md#dashboard-api-contract).

## November design and bench evidence

The [20 November heating experiment](../../testing/hardware/external-temperature-experiment.md)
recorded the temperatures used in the following replay. These screenshots show the earlier layout,
with a blue forecast card and a separate outside line on the graphs.

### When the blue card shows

In the November version, the card appeared when the outside reading reached the warning threshold
and was rising. A confirmed inside rise added a time estimate. The replay results below use that version.

![Dashboard with the outside tile, forecast card and dashed line](../../assets/testing/dual-sensor-2026-11-21/03-dashboard-outside-tile-and-banner.png)

![Dashboard demo: only the outside sensor heated, blue card without time](../../assets/design/outside-temperature/outside-warm-card.png)

![History graph with the outside line](../../assets/design/outside-temperature/history.png)

![Dashboard on a phone](../../assets/testing/dual-sensor-2026-11-21/08-phone-dashboard.png)

| Inside | Outside | Card says                    | Inside really reached 24°C after |
|--------|---------|------------------------------|----------------------------------|
| 21.3°C | 23.4°C  | no card (outside below 24°C) | 3.8 min                          |
| 21.8°C | 24.5°C  | about 3 minutes              | 3.0 min                          |
| 22.0°C | 25.0°C  | about 2 minutes              | 2.6 min                          |
| 22.3°C | 25.5°C  | about 2 minutes              | 2.3 min                          |
| 22.6°C | 26.0°C  | about 1 minute               | 1.8 min                          |
| 23.0°C | 26.6°C  | about 1 minute               | 1.3 min                          |
| 23.4°C | 27.2°C  | less than a minute           | 0.8 min                          |

During heating the outside air was on average about **1.9°C warmer** than inside the box (up to 4°C), which is why the
outside reaches 24°C while the inside is still around 22°C. That difference gives the warning time.

## Verification limits

The replay used the recorded CSV. Matching a fresh outside measurement from the physical Pi to the hosted
dashboard remains a separate check. The forecast thresholds and margin have been compared with one heating run.
See the [device guide](../../../device/README.md#outside-temperature-logger).
