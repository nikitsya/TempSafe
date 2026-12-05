# How the TempSafe interface has changed since Alpha

This document compares the current website with the TempSafe Alpha version prepared for the presentation on 6
November 2026.

## 1. Header and navigation

| Alpha                                                                                                                                                                                                                                                                        | Current version                                                                                                                                                                                                                                                                          |
|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| <a href="assets/presentation/changes-since-alpha/alpha-current-status.png"><img src="assets/presentation/changes-since-alpha/alpha-current-status.png" width="290" alt="White TEMSAFE header with Current status and History links. Sign out wraps onto the next line."></a> | <a href="assets/presentation/changes-since-alpha/current-dashboard.png"><img src="assets/presentation/changes-since-alpha/current-dashboard.png" width="290" alt="The top bar shows the logo, account and Sign out button. The bar below has four tabs, with Dashboard underlined."></a> |

In Alpha, the name **TEMSAFE**, the **Current status** and **History** links and the **Sign out** link shared a white
header. On a phone, **Sign out** wrapped onto a second line. It was difficult to tell which account was signed in.

The current header has two dark blue bars that stand out against the light page background.

- **Logo and account.** A new logo showing a box with a thermometer sits beside the **TempSafe** name. The email address
  underneath identifies the signed-in account. **Sign out** has its own button on the right.
- **Site navigation.** The lower bar holds the navigation tabs. The main screen, previously **Current status**, is now
  **Dashboard**. Two new tabs sit alongside **History**. **Alerts** opens the event log and **Settings** opens the
  notification and temperature controls.
- **Current page.** White text and a light blue underline identify the active tab. On a phone, users can see at a glance
  where they are and which other pages they can open.

## 2. The dashboard since Alpha

Both screenshots below show the same box and the same reading, **21.9 °C at 20:29**. The Alpha screen already made it
easy to see that the temperature was within limits at that moment. The current dashboard also answers the question
someone might ask on returning after a break. **“Did the temperature go outside its limits while I was away?”**

| Alpha on opening Current status                                                                                                                                                                                                                                                          | Current version on opening Dashboard                                                                                                                                                                                                                                                                                   |
|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| <a href="assets/presentation/changes-since-alpha/dashboard-alpha-overview.png"><img src="assets/presentation/changes-since-alpha/dashboard-alpha-overview.png" width="290" alt="Alpha shows 21.9 °C, Normal and the measurement time, with Details and History buttons underneath."></a> | <a href="assets/presentation/changes-since-alpha/dashboard-current-overview.png"><img src="assets/presentation/changes-since-alpha/dashboard-current-overview.png" width="290" alt="Dashboard shows zero alerts today for TS-01, an inside reading of 21.9 °C taken 16 seconds ago and a graph of the last hour."></a> |

### What the usability tests showed

On 5 November, two participants used a laptop to review the same scenario. While they were occupied, the temperature
went outside its limits. By the time they checked the box, it was back within range. Both gave the current status and
temperature display **5 out of 5** for clarity. Both rated the ease of spotting the earlier excursion **1 out of 5**.
Once in **History**, they found the event and understood its duration and peak temperature. The difficulty came one step
earlier. A green screen gave them little reason to look in History. Neither participant opened **Details** without
prompting. When the facilitator asked them to look, both said that some of the information repeated what they had
already seen. [Usability test results, 5 November](testing/usability/core-scenario-usability-results.md)

On 18 November, a participant using an iPhone saw **two alerts for the day and an empty graph for the last hour**. He
tried to open the two alerts from the count. With no link there, he had to search through the menu. The 22 November
report framed the task as *“Did I miss an alert?”* In the version tested that day, the graph sat between the count and
the link. The current dashboard puts the count and **View alerts** together at the top of the
page. [iPhone test, 18 November](testing/web/sprint-9-frontend-test-2026-11-18.md) · [Mobile report on returning after time away, 22 November](testing/web/mobile-web-usability-test-report-2026-11-22.md#dashboard-alerts-after-time-away)

### What users see at a glance

The Alpha screenshot shows a green **API connected** label beneath the **History** button. It meant that the server had
answered a connection check. The server could still respond long after the box had stopped sending readings. Users had
to know what “API” meant and work out what the green indicator referred to. The current dashboard removes that label and
shows the box status and the time of the last measurement alongside the temperature.

**What is the temperature inside the box now?** The large digits, green background, tick and **Normal** label worked
well in Alpha and remain in the current view. The heading **Inside the box** identifies where the temperature was
measured, and **Box TS-01** identifies the box. On the phone shown, the pale green panel takes up roughly a quarter of
the screen. Directly below the temperature, **Last measured 20:29 · 16 s ago** gives both the clock time and the age of
the reading. This matters if the box loses contact. In the version tested on 22 November, the first card still showed
**21.9 °C** when the box was **Offline**, but the measurement time appeared only on the fourth
card. [Observation on measurement time, 22 November](testing/web/mobile-web-usability-test-report-2026-11-22.md#dashboard-account-and-box-identification)

**Were there any temperature alerts today?** The screenshot shows **0 temperature alerts today** above the reading. The
count covers the day so far. If the box overheated in the morning and recovered by the evening, the green **Normal**
status appears alongside the number of recorded episodes and the start time of the latest one. Ten consecutive readings
during a single overheating episode count as one event. **View alerts** opens today’s temperature alerts directly.

**What happened over the last hour?** The **Inside temperature · Last hour** graph sits directly below the reading.
Between 19:29 and 20:29 the line rises slightly and stays below the **24 °C** warning threshold. Amber dots mark that
threshold and red dashes mark the **25 °C** upper limit. A pale red band shows how long the temperature spent outside
its limits. Grey marks missing data and pale purple marks sensor faults. When scanning the graph, a grey interval
matters just as much as a measured value because the temperature during that interval is unknown. Someone returning
after an hour can review that hour on the dashboard.

### What users see as they scroll

| Alpha with Details expanded                                                                                                                                                                                                                                                                        | Lower part of the current Dashboard                                                                                                                                                                                                                                                                                                             |
|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| <a href="assets/presentation/changes-since-alpha/dashboard-alpha-details.png"><img src="assets/presentation/changes-since-alpha/dashboard-alpha-details.png" width="290" alt="Alpha Details shows the status, matching measurement and receipt times, and the configured temperature limits."></a> | <a href="assets/presentation/changes-since-alpha/dashboard-current-details.png"><img src="assets/presentation/changes-since-alpha/dashboard-current-details.png" width="290" alt="Below the hourly graph are a daily minimum of 20.7 °C and maximum of 21.9 °C, an outside sensor marked Reporting, and Day graph and All readings links."></a> |

**How wide was the temperature range today?** In Alpha, the **Limits** field under **Details** showed the configured
limits, 0–25 °C in the screenshot. The current dashboard adds **Today’s range** below the graph. It shows the
temperatures actually recorded that day, **Minimum 20.7 °C** and **Maximum 21.9 °C** in this example. Each value has its
own label and unit. In the 18 November test, a participant saw a negative minimum and a positive maximum on one line and
read the dash between them as another minus sign. The two values can now be read independently. An extreme recorded
during an alert appears in
red. [Daily range on a phone, 18 November](testing/web/sprint-9-frontend-test-2026-11-18.md)

**What is happening outside the box?** The outside sensor is a new feature since Alpha. It helps users understand the
conditions around the box. In a heating experiment on 20 November, the air outside the prototype reached 23 °C about two
and a half minutes before the inside did. That timing came from a single experiment. The 22 November report noted that
*“Rising, +4.3°C in 2 min”* beside an outside reading could sound like a forecast for the contents. The current
dashboard uses a compact, expandable **Outside sensor** row. A green dot and **Reporting** mean that fresh readings are
arriving. Expanding the row reveals the latest value and measurement time. If readings stop or the sensor reports a
fault, the status is visible even with the row
collapsed. [Prototype heating experiment](testing/hardware/external-temperature-experiment.md) · [Mobile review of the outside sensor](testing/web/mobile-web-usability-test-report-2026-11-22.md#when-the-outside-sensor-calls-for-action)

When a fresh outside reading reaches the warning threshold, **Outside sensor** shows **Warm outside** in amber.
A notice below the inside reading asks the user to check where the box is kept. If readings from both sensors confirm
a rise, the notice gives an estimated time to the inside warning threshold. The daily alert count tracks measured
excursions inside the box. These two mobile examples use test readings.

| Warm surroundings, inside in range                                                                                                                                                                                                                                                                          | Confirmed warming trend                                                                                                                                                                                                                                                                                          |
|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| <a href="assets/presentation/changes-since-alpha/dashboard-outside-warm.png"><img src="assets/presentation/changes-since-alpha/dashboard-outside-warm.png" width="290" alt="Inside reads Normal at 20.3 °C. An amber notice says it is warm outside and asks the user to check where the box is kept."></a> | <a href="assets/presentation/changes-since-alpha/dashboard-outside-forecast.png"><img src="assets/presentation/changes-since-alpha/dashboard-outside-forecast.png" width="290" alt="Inside reads 23.0 °C. An amber notice estimates that the box may reach 24 °C in about two minutes at the current rate."></a> |

The hourly graph follows the limits recorded with each measurement. In this example the warning threshold rises
from **19 to 22 °C** and the maximum rises from **24 to 25 °C**. The dashed lines change at the first reading with
the new limits. The grey interval has no readings to establish the limits in use.
[Hourly graph with two recorded profiles](assets/presentation/changes-since-alpha/dashboard-recorded-hour-limits.png)

**Where can I find more detail?** Alpha had a single **History** button beneath the card. In a later test, a participant
found it hard to tell where links labelled **Graph** and **History** would lead. Two buttons now name their
destinations. **Day graph** opens today’s graph, useful for finding a morning rise that has fallen outside the last
hour. **All readings** opens today’s table so the user can look up a particular measurement and its time. The current
temperature is already visible before the user scrolls to either
button. [Dashboard shortcut observations](testing/web/sprint-9-frontend-test-2026-11-18.md) · [Day graph review, 22 November](testing/web/mobile-web-usability-test-report-2026-11-22.md#history-for-a-selected-day)

## 3. History across the last seven days

In Alpha, **History** answered the question “What were the last 100 readings?” By the time someone opened the site in
the evening, a morning excursion could already have fallen outside that set. The message **No alerts in these readings**
applied only to the readings on screen. Users can now ask about a specific day, such as “What happened to the box on 28
November?”, and review every reading received for that date.

| Alpha with the last 100 readings                                                                                                                                                                                                                                                                | Current graph for a selected day                                                                                                                                                                                                                                                              |
|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| <a href="assets/presentation/changes-since-alpha/history-alpha-last-100.png"><img src="assets/presentation/changes-since-alpha/history-alpha-last-100.png" width="290" alt="Alpha shows a graph from 18:58 to 20:37 and the Last 100 readings table on one screen, with no date selector."></a> | <a href="assets/presentation/changes-since-alpha/history-current-day.png"><img src="assets/presentation/changes-since-alpha/history-current-day.png" width="290" alt="History for 3 December. The date is selected under Last 7 days, with Graph open and Readings available beside it."></a> |

**How much time did 100 readings cover?** At one reading every 30 seconds, 100 readings cover roughly **50 minutes**.
There are 99 intervals from the first reading to the hundredth, giving an exact span of **49 minutes 30 seconds**. The
Alpha screenshot uses demo readings recorded once a minute, so it shows **1 hour 39 minutes**, from 18:58 to 20:37. The
more frequently the sensor took readings, the less time users could see.

**How do users choose a day?** The **Last 7 days** selector offers today and the previous six calendar days, including
days without readings. Users can choose a date from the list or move one day at a time with the arrows. **Graph** and
**Readings** share the selected date. In the 5 November test, the two participants found the earlier excursion but rated
the ease of identifying its date and time 2 and 3 out of 5. A later version caused a different difficulty. Opening **Day
graph** could restore a previously selected **1 hour** period, and the period and view controls took up more than half
the phone screen. The dashboard now provides the hourly overview, while History keeps the chosen date visible above the
data. [Usability results, 5 November](testing/usability/core-scenario-usability-results.md#date-in-history) · [Mobile review, 22 November](testing/web/mobile-web-usability-test-report-2026-11-22.md#history-for-a-selected-day)

### Reading the graph and spotting gaps

Alpha plotted readings in sequence with equal spacing between them. It already broke the line at a sensor error, a
missing value or a known gap longer than 90 seconds. A gap of several minutes between consecutive records, however,
occupied the same width as one lasting several hours. The current daily graph plots time on the horizontal axis, making
it possible to see **when a gap began and how much of the day it
covered**. [Alpha history graph test report](testing/web/sprint-7-history-graph-test-report.md)

The graph for 28 November below shows three distinct events. Pale red marks an **Alert**, where readings were outside
the permitted limits. Grey marks **No data**, a period when no records arrived. Pale purple marks a **Sensor fault**
reported by the device. The temperature line breaks for both missing records and sensor faults. Even if it was 21 °C on
either side of a gap, the temperature during the gap is unknown. A day with no readings at all remains available in the
date selector, and the page displays **No readings for this day**.

| Selecting a measurement on the graph                                                                                                                                                                                                                                                                                                        | Readings for the same day                                                                                                                                                                                                                                                                                                     |
|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| <a href="assets/presentation/changes-since-alpha/history-current-cursor.png"><img src="assets/presentation/changes-since-alpha/history-current-cursor.png" width="290" alt="On the graph for 28 November, a vertical line and dot mark 21.05 °C at 19:01:00. Earlier periods show temperature peaks, missing data and a sensor fault."></a> | <a href="assets/presentation/changes-since-alpha/history-current-readings.png"><img src="assets/presentation/changes-since-alpha/history-current-readings.png" width="290" alt="Readings for 28 November, with Download CSV above the time, temperature and status columns. The reading at 23:59:00 is 21.2 °C, Normal."></a> |

**What was the temperature at a particular time?** On a phone, touch anywhere in the plot and move a finger left or
right. On a computer, move the pointer across the plot. The graph selects the nearest recorded measurement in time
without requiring a precise tap or a long press. A vertical line marks the time, a dot marks the reading on the curve,
and the label immediately shows the time and temperature. The screenshot shows **19:01:00 · 21.05 °C**. The label sits
above the plot and shifts to the side of the selected point, keeping the peak visible. Close to a local high during
overheating or a local low during cooling, the cursor snaps to that extreme reading. The temperature label disappears
inside a gap. The hourly graph on the dashboard works the same way.

A participant in the mobile test on 18 November suggested this interaction. Scrolling the earlier daily graph
horizontally moved the scale and labels out of view. Reading an individual value meant aiming precisely at a point and
waiting. The participant demonstrated a familiar share price chart where the whole day stayed visible while a finger
selected the time. On the current graph for 28 November, the morning dip below zero, the afternoon overheating and the
selected evening reading all fit on the same
screen. [Mobile test observations T2-04 and T2-05](testing/web/sprint-9-frontend-test-2026-11-18.md)

### Using Readings and Download CSV

In Alpha, the table appeared immediately below the graph. It now has its own **Readings** tab. The graph helps users
spot peaks and gaps, while the table gives the time, temperature and status of an individual reading. For example, the
screenshot on the right shows that at **23:59:00** on 28 November the inside temperature was **21.2 °C** and the status
was **Normal**. The adjacent rows show whether that value was recorded once or persisted for several minutes.

**Download CSV**, above the table, exports every record for the selected date. Each row contains the date, time, inside
temperature and status. After an overheating episode, a user can open the file in Excel, select the readings before and
after the peak and attach them to a shift report. Exporting two days separately also makes it possible to check whether
a rise recurred at the same time on both days without copying values from the graph by
hand. [Export placement in the mobile report](testing/web/mobile-web-usability-test-report-2026-11-22.md#history-for-a-selected-day)

### When the limits change during the day

History keeps the limits that the box used for each reading. In this example from 3 December, the inside sensor
recorded **27 °C** at both **12:59** and **13:00**. At 12:59 the maximum was **25 °C**, so the reading was an **Alert**.
At 13:00 the box used the new limits. The warning threshold had risen from **24 °C to 29 °C** and the
maximum from **25 °C to 30 °C**. The same temperature was now **Normal**.

<a href="assets/presentation/changes-since-alpha/history-current-limit-change.png"><img src="assets/presentation/changes-since-alpha/history-current-limit-change.png" width="290" alt="History graph for 3 December. At 13:00 the dashed maximum rises from 25 to 30 °C. The temperature stays at 27 °C as the red Alert shading ends."></a>

The amber dotted line and red dashed line step up at 13:00. The earlier red shading stays visible, so someone
reviewing the day can see why the box raised an alert under the old limits.

### Requesting records older than a week

The screenshots cover **27 November to 3 December inclusive**. On 27 November the back arrow is disabled. Expanding
**Need older records?** beneath the graph explains who to contact. Users can give their TempSafe administrator the **box
ID and the dates they need**. The seven-day window is the period users can review for themselves on the website.

<a href="assets/presentation/changes-since-alpha/history-current-older-records.png"><img src="assets/presentation/changes-since-alpha/history-current-older-records.png" width="290" alt="27 November is selected, the earliest date in the available week. The expanded guidance asks users to give their administrator the box ID and the dates required."></a>

## 4. Alerts for a selected day

In Alpha, users could find temperature excursions in **History**, among the last 100 readings. **Alerts** became a
separate page after Alpha. It groups consecutive readings into events. A single card shows when the box started
overheating, how hot it got and how long the episode lasted. Users can select any of the last seven days. Moving from
History to Alerts through the main menu preserves the selected date.

| All events throughout the day                                                                                                                                                                                                                                                                             | Alerts for temperatures outside limits                                                                                                                                                                                                                                                 | Issues affecting measurements                                                                                                                                                                                                                             |
|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| <a href="assets/presentation/changes-since-alpha/alerts-all-events.png"><img src="assets/presentation/changes-since-alpha/alerts-all-events.png" width="235" alt="On 28 November an alert started at 17:30, the status changed to Warning at 17:31 and the temperature returned to Normal at 17:38."></a> | <a href="assets/presentation/changes-since-alpha/alerts-temperature.png"><img src="assets/presentation/changes-since-alpha/alerts-temperature.png" width="235" alt="Alerts for 28 November include a short rise to 25.1 °C, a longer excursion to 30.9 °C and a drop to −5.0 °C."></a> | <a href="assets/presentation/changes-since-alpha/alerts-issues.png"><img src="assets/presentation/changes-since-alpha/alerts-issues.png" width="235" alt="Issues for 28 November show a 20-minute sensor fault and a 26-minute gap in the readings."></a> |

**All events. What happened during the day, and when did the temperature recover?** This view includes **Normal**,
**Warning** and **Alert** periods as well as faults and data gaps, with the most recent events first. The screenshot for
28 November shows how the episode unfolded. At **17:30**, the temperature reached **25.1 °C**, triggering an **Alert**
for one minute. **Warning** lasted from **17:31 to 17:38**. At **17:38** the temperature returned to **Normal** and
stayed within range at least until the last reading shown at **23:59**. The label **at least 6 h 21 min** gives the
duration confirmed by those readings. The records for the selected day do not establish when that period ended.

**Alerts. How severe was the excursion?** This tab lists episodes when the inside temperature went outside the permitted
limits. Each card shows **Peak**, **How long** and **Time** together. In the screenshot, one overheating episode reached
**30.9 °C** and lasted **1 hour 4 minutes**, from **15:10 to 16:14**. Earlier, between **10:55 and 11:06**, the
temperature fell to **−5.0 °C**. For a low-temperature alert, **Peak** gives the lowest temperature recorded during the
episode. These details make it easy to distinguish prolonged overheating from a one-minute rise above the upper limit.
**View alerts** on the dashboard opens this tab for today.

**Issues. When was the temperature unknown, and why?** The same day includes two different cases. No records arrived
between **11:59 and 12:25**, shown as **No data** for 26 minutes. From **14:10 to 14:30** the device reported a **Sensor
fault** lasting 20 minutes. Each card shows the times and duration. There is no measured temperature from which to
report a peak for either period.

The three views address a difficulty seen during testing. On 18 November a participant could see an alert’s peak and
duration, but had to look up its start and end times in the readings table. On 22 November the mobile report recorded a
related problem. Technical faults were easy to find in their own list, while finding a temperature alert meant searching
through the full sequence of states. Users can now see when the box went outside its limits, when it recovered and when
the sensor stopped providing readings, all for the same
date. [Event times review, 18 November](testing/web/sprint-9-frontend-test-2026-11-18.md) · [Finding a temperature alert, 22 November](testing/web/mobile-web-usability-test-report-2026-11-22.md#finding-a-temperature-alert)

## 5. Settings for notifications and temperature limits

In Alpha, users could open **Details** to read the current temperature limits. The new **Settings** page gives them two
controls. They can choose whether to receive notifications on this device and set the temperatures at which the box
enters **Warning** or **Alert**.

| Notifications for this device                                                                                                                                                                                                                                                                                   | Temperature limits for the box                                                                                                                                                                                                                                                                |
|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| <a href="assets/presentation/changes-since-alpha/settings-notifications.png"><img src="assets/presentation/changes-since-alpha/settings-notifications.png" width="290" alt="Settings with Notifications switched off. The text explains when messages arrive and why the browser will ask for permission."></a> | <a href="assets/presentation/changes-since-alpha/settings-limits.png"><img src="assets/presentation/changes-since-alpha/settings-limits.png" width="290" alt="Editable fields show Minimum 0 °C, Warning from 24 °C and Maximum 25 °C. Each has an explanation, with Save limits below."></a> |

**Notifications.** The screenshot shows the switch set to **Off**. Users enable notifications on the device where they
want to receive messages. The text beside the switch explains why the browser asks for permission. In a supported
browser, TempSafe can send a message when the temperature inside the box enters **Warning** or **Alert**, even with the
TempSafe tab closed. Someone who has put their phone down can still receive an alert about an excursion. In the 29
November check using a test push service, another reading in the same state produced no additional notification, and
switching notifications off removed the
subscription. [Web Push test report](testing/web/web-push-frontend-test-2026-11-29.md)

**Temperature limits.** A short explanation below each field tells users what happens at that value. The profile shown
in the screenshot has the following limits.

| Field        | Value shown | What it means                                         |
|--------------|-------------|-------------------------------------------------------|
| Minimum      | 0 °C        | An Alert starts at or below 0 °C.                     |
| Warning from | 24 °C       | Warning applies from 24 °C up to and including 25 °C. |
| Maximum      | 25 °C       | An Alert starts above 25 °C.                          |

**Settings** uses the same line styles as the graph. Amber dots mark the warning threshold and red dashes mark the
minimum and maximum. Exactly **25 °C** is still **Warning**. At **25.1 °C**, the temperature triggers an **Alert**, as
the 28 November events show. The 18 November report highlighted this boundary. Colour helps users match each field to
its line on the graph, and the wording explains the rule independently of
colour. [Threshold design suggestion T1-07](testing/web/sprint-9-frontend-test-2026-11-18.md)

### Reviewing a change before saving

In the earlier Settings screen, raising the maximum by one degree meant comparing two lines that each listed all three
limits. **Review limits** now opens a comparison that shows only the values being changed. In this example, the single
row shows **Maximum** going from **25 °C** to **26 °C**. **Back to edit** keeps the values the user has entered. **Save
limits** confirms the change.

| Earlier confirmation in Settings                                                                                                                                                                                                                                                                                  | Updated confirmation in Settings                                                                                                                                                                                                                                                                                     |
|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| <a href="assets/presentation/changes-since-alpha/settings-limit-review-before.png"><img src="assets/presentation/changes-since-alpha/settings-limit-review-before.png" width="350" alt="Earlier confirmation. The Now and New lines each list all three limits. Only the maximum changes, from 25 to 26 °C."></a> | <a href="assets/presentation/changes-since-alpha/settings-limit-review-after.png"><img src="assets/presentation/changes-since-alpha/settings-limit-review-after.png" width="350" alt="Updated confirmation. One Maximum row shows 25 °C under Current and 26 °C under New, above Back to edit and Save limits."></a> |

The form checks that the minimum is below the warning threshold and that the warning threshold is below the maximum.
Once the box receives the update, the new limits apply to subsequent readings. Yesterday’s readings keep the limits
that applied when they were measured.
