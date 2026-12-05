# UI wording guide

Use short, plain English. Status needs a word and symbol as well as colour. Describe readings against
configured limits; do not label medicines "safe" or "unsafe". All text is in sentence case; status words are not
written in capitals.

## Statuses and messages

| Situation                                  | Status word / heading    | Supporting text                                 |
|--------------------------------------------|--------------------------|-------------------------------------------------|
| Normal                                     | Normal                   | Temperature in °C                               |
| Warning                                    | Warning                  | Temperature in °C and `for {n} min`             |
| Alert (too high or too low)                | Alert                    | Temperature in °C and `for {n} min`             |
| Old reading (nothing new for 90 s)         | Last reading             | Last temperature in grey                        |
| Sensor cannot measure                      | Sensor fault             | No temperature                                  |
| Box not sending data                       | Offline                  | Last temperature in grey, or No temperature     |
| Box never connected                        | Not connected            | No temperature                                  |
| Time or status cannot be worked out        | Unknown                  | No temperature                                  |
| Alert starts (pop-up and web notification) | Alert                    | `{current}°C · {n} min`, updated while it lasts |
| Alert ends (pop-up and web notification)   | Back in range            | `{current}°C`                                   |
| Sensor fault (pop-up and web notification) | Sensor fault             | No temperature                                  |
| Box offline (pop-up and web notification)  | Offline                  | `No data for {n} min`, updated while it lasts   |
| Box back (pop-up and web notification)     | Back online              | `{current}°C`                                   |
| No access to the box                       | No access                | Ask your admin for access.                      |
| Empty period                               | No readings for this day | Day remains in the date selector                |
| No readings at all                         | No inside readings yet   | Waiting for the first inside measurement.       |
| Request failure                            | Can't load               | Check your internet and refresh.                |
| Loading                                    | Loading…                 | No extra text                                   |

## Header and menu

The header shows the TempSafe logo, the signed-in username and **Sign out**. The navigation
contains **Dashboard**, **History**, **Alerts** and **Settings**. The selected page is underlined.

## Dashboard

**Inside the box** shows the status, temperature and **Last measured** time. Above it, the
daily temperature alert count includes completed excursions. **View alerts** opens today's
temperature alerts, even after the box has returned to Normal.

**Inside temperature · Last hour** shows the recent trend. **Today’s range** gives the minimum
and maximum inside readings for the day. Below the outside sensor row, **Day graph** and **All readings** open the
corresponding views in History.

## History

**Last 7 days** covers today and the previous six Irish calendar days. The arrows move one
day at a time. Empty days remain selectable and show **No readings for this day**. **Need older records?** asks the user
to give their TempSafe administrator the box ID and dates.

- **Graph** shows inside temperature against recorded limits. The legend gives the values
  for **Warning from**, **Maximum** and, when visible, **Minimum**. Shaded intervals are
  labelled **Alert**, **Sensor fault** or **No data**. Selecting a reading shows its time
  and temperature beside a vertical marker.
- **Readings** lists **Time**, **°C** and **Status**, newest first. **Download CSV** saves the
  selected day's inside readings in recording order, oldest first. The column headings are
  `Date`, `Time`, `Inside temperature (°C)` and `Status`.

## Alerts

- **All events** shows temperature states and monitoring issues for the selected day,
  newest first. A temperature event shows **Peak**, **How long** and **Time**.
- **Alerts** shows excursions at or below the minimum or above the maximum. If there are
  none, the page says **No temperature alerts on this day.**
- **Issues** shows **Sensor fault** and **No data** with their duration and time interval. **✓ No issues** means the
  list is empty.

**Now** marks an ongoing event. **At least** identifies a duration whose end is uncertain.

## Pop-ups and web notifications

When an alert starts and when it ends, every signed-in page shows a pop-up (bottom right, with a close button).
The recorded profile determines whether an inside reading is an Alert. The alert pop-up keeps the current temperature
and elapsed time up to date. With **Notifications** enabled, a page-created notification opens Alerts.
The page suppresses its browser notification for the start of an Alert when Web Push is active.

**Web Push (tab closed):** title `TS-01: Warning` or `TS-01: Alert`, text *24.4°C at 14:32. Open TempSafe to check
the box.* A tap opens the Dashboard. With a TempSafe tab open, a pushed Warning appears as an amber **Warning**
pop-up (`24.4°C`) in browsers where the worker forwards the push to the visible page. Safari shows a system
notification for each push. The page checks for Alerts every 15 seconds.

## Settings

| Situation          | Heading / text                                                                      | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
|--------------------|-------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Notifications      | Notifications [On/Off switch]                                                       | Off: *Get a message on this device when the box goes into Warning or Alert, even when TempSafe is closed. Your browser will ask for permission when you turn this on.* On: *This device gets a message when the box goes into Warning or Alert, even when TempSafe is closed.* On without Web Push: *This browser shows a message when the box goes into Alert or back in range while TempSafe is open. Messages with TempSafe closed are not available here.* iPhone without home screen: *…add TempSafe to the home screen (Share, then Add to Home Screen)…* Blocked: Settings explains how to allow notifications. Unsupported: Settings reports that the browser does not support notifications. |
| Limits form        | Temperature limits: **Minimum**, **Warning from**, **Maximum**                      | Each field explains when its threshold applies                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Rules              | Alert at or below Minimum or above Maximum; Warning from Warning from up to Maximum | FR-05                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Review limits      | Review temperature limits                                                           | Changed limits show Current and New values. Use **Back to edit** or **Save limits**.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Saved              | Saved                                                                               | The website uses these limits for new readings once the box updates.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Wrong order        | Must be higher than the minimum. / Must be higher than warning from.                | Shown under the field                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| No limits selected | The form is filled in with the limits recorded with the latest reading              | If there are none: **No limits set yet.** and an empty form                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

## Outside the box (outside sensor)

The **Outside sensor** row shows **Warm outside** in amber when a fresh outside reading reaches the warning threshold.
Expand the row for the last value and time or the sensor status. While the inside is Normal, a notice below the inside
temperature asks the user to check where the box is kept. A confirmed warming trend adds an estimated time to the
inside warning threshold in the same notice. See the [outside sensor design](outside-temperature-display.md).
