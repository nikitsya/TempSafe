# TempSafe frontend

FastAPI renders the TempSafe pages with Jinja2. The browser loads CSS and JavaScript directly.
The latest layout changes are recorded in
the [comparison with Alpha](../docs/presentation/changes-since-alpha.md).
The [UI mock-ups](../docs/design/ui/ui-design.md) describe the wider target design.
The [Figma layouts](https://www.figma.com/proto/oBjRRHndbwEUHqdxDQrrIj/TempSafe-layouts?page-id=0%3A1&node-id=0-2&scaling=scale-down)
show the design prototype. FastAPI serves
the application in this directory.
Sign-in and sign-out use the backend session API. The dashboard and history request readings for
prototype box `TS-01`; the signed-in user must have access to that box. The dashboard polls every
five seconds and refreshes when the browser tab becomes visible. Reload history to fetch new readings.

The hosted application is available at [tempsafe.app](https://tempsafe.app).
Open the sign-in page and use an account provisioned by an operator. There is no self-registration
or password-reset form. See the [deployment notes](../docs/operations/deployment.md).

## Structure

| Path                                                                          | Purpose                                                                  |
|-------------------------------------------------------------------------------|--------------------------------------------------------------------------|
| `templates/layouts/layout.html`                                               | Common page layout, stylesheet and script loading                        |
| `templates/components/`                                                       | Shared header, main navigation and temperature limit fields              |
| `templates/account/signin.html`                                               | Sign-in form at `/` and `/index.html`                                    |
| `templates/pages/dashboard.html`                                              | Box status, outside sensor details and shortcuts to today's history      |
| `templates/pages/records.html`                                                | History and Alerts share the date selector and provide different views   |
| `templates/pages/settings.html`                                               | Device notifications and box temperature limits                          |
| `static/css/`                                                                 | Shared stylesheet, logo and locally hosted fonts                         |
| `static/js/api.js`, `static/js/main.js`                                       | API requests, account controls and shared reading helpers                |
| `static/js/signin.js`, `static/js/settings.js`                                | Sign-in, validation and the limit review and save steps                  |
| `static/js/dashboard.js`, `static/js/history.js`, `static/js/chart-cursor.js` | Live readings, charts, keyboard and pointer selection, and CSV downloads |
| `static/js/notifications.js`, `static/js/sw.js`, `static/js/manifest.json`    | Browser notifications, Web Push and the installed web app                |
| `static/js/sample-data.js`                                                    | Legacy fixtures for development                                          |

The [page routes](../backend/tempsafe/pages.py) select each template and its active navigation tab.
The public page addresses remain under `/pages/`. FastAPI serves styles and scripts under
`/static/`, with `/css/` and `/js/` also available for previous asset URLs.

## Authentication behaviour

The sign-in form sends the username and password as JSON to `POST /api/login`, keeping the password
out of the URL. A 204 response opens the dashboard; incorrect credentials or connection failures
show a message on the sign-in page. The backend manages an HttpOnly session cookie.

A 401 response to the dashboard or history readings request redirects to sign-in. The backend
checks box access; loading an HTML page alone does not grant access to readings. Sign out calls
`POST /api/logout` and redirects only after a 204 response. If sign-out fails, the page shows an
error and allows another attempt.

## Dashboard behaviour

The dashboard polls the latest inside reading and box contact status every five seconds.
The box ID, status, temperature and measurement time identify what was measured and when.
Readings older than 90 seconds appear as **Last reading**. The daily alert count links to
the temperature alerts for today, including alerts that have already ended.

The last-hour chart and daily range use inside measurements. Below the daily range, **Outside sensor** shows whether the
sensor is reporting. Expand the row to see its
last temperature and time, or details of a fault or missing readings. When the outside
temperature reaches the configured warning threshold and the inside remains normal, the
row shows **Warm outside** and a notice under the inside reading asks the user to check
where the box is kept. When both sensors confirm a rise, the amber notice gives the
estimated time to the inside warning threshold, based on the last two minutes of
inside readings. Temperature alerts are based on the inside sensor.

## History behaviour and limitations

History and Alerts share the selected day. The date list and arrows cover today and the
previous six calendar days in Ireland. Every day is selectable. A day without measurements
shows **No readings for this day**. The dashboard shortcut opens today. The seven-day
window also applies when opening an alert link and rolls forward at midnight in Ireland.
The day graph starts at Irish midnight and ends at the time of loading for today,
or at 23:59 for a completed day. The first minutes use a finer time scale.
History requests inside readings in pages of up to 100 using Irish calendar dates and
`before_sequence`. When the limits change during a day, the History graph draws the limits
recorded for each period and the legend lists their values. Pale red shading marks
temperature alerts, violet marks sensor faults and grey marks missing data. The Readings
view offers the selected day's inside readings as a CSV file.

On the Dashboard and History charts, move the pointer or drag horizontally to inspect a
reading. The vertical marker snaps to nearby peaks and troughs in warning or alert periods.
The time and measured temperature appear above the plot, beside the marker. The arrow keys
step through individual readings when the chart has keyboard focus.

Alerts offers a full event timeline, a temperature alert list and a separate list of issues.
Time gaps over 90 seconds, unknown or backwards observation times, and sensor errors break
continuity. Interleaved sequence numbers are normal. Alert durations are estimates.

Other current limitations:

- Samples without a reliable observation time are not shown in History, because the API
  filters periods by observation time.
- The interface is fixed to `TS-01`; there is no box selector.

## Settings behaviour

Settings marks the minimum and maximum with red dashes and the warning threshold with amber
dots. Text beside each field explains when the threshold applies. Settings reads
`GET /api/boxes/TS-01/configuration` and saves with `PUT` after the browser
checks the numbers (-40 to 80°C, two decimals, Too cold < Warning < Too hot) and the user
confirms the change. The page sends a fixed `source_note` ("Set on the TEMPSAFE website"). The backend
reuses the selected profile for identical settings. With MQTT enabled for this box, the
backend publishes the selection. The Pi uses the new limits for inside readings and local
alarms once it has validated and saved them. See the [configuration contract](../docs/api/threshold-configuration.md).

See the [consistency review](../docs/reviews/project-consistency-review.md) for reproducible examples.

## How to run

Complete the [backend setup](../README.md#backend-development) and [database setup](../database/README.md),
including any required migrations. Provision an account with access to `TS-01` using the
[authentication guide](../docs/api/api-contract.md#provision-a-prototype-account). Then run from the
repository root with the project virtual environment activated:

```bash
python -m uvicorn tempsafe.main:app --reload --app-dir backend
```

Open http://127.0.0.1:8000 in a browser and sign in. Serve the pages through FastAPI rather than
opening the HTML files directly. The session cookie has the `Secure` attribute; use local HTTPS if
your browser does not accept it on the loopback address.

To check API availability directly, open `/api/health`. MySQL connectivity, sensor freshness
and a signed-in user's access each need a separate check.

## Alert notifications

Every signed-in page checks the latest 100 readings every 15 seconds and announces two moments
once each: an alert starts ("Too hot — 26.4°C · 4 min", kept up to date while it lasts) and it
ends ("Back in range — 22.8°C"). The server classifies each inside reading using its recorded profile. They appear as a
pop-up on the website and, if the **Notifications** switch in Settings is on,
as a browser notification; clicking it opens Alerts.
On a first visit only an alert that is still on is announced. The state is stored in the browser.

### Web Push (tab closed)

When the **Notifications** switch is turned on, the browser asks for permission. After consent the page
gets the server key (`GET /api/push/public-key`), subscribes with `pushManager` and sends the subscription
to `POST /api/push/subscriptions`. The returned `id` is kept in the browser. If permission is refused the
switch stays off. The [backend](../docs/operations/web-push.md) pushes when the inside temperature changes
to Warning or Alert.

- `static/js/sw.js` shows the notification: `TS-01: Alert` and *26.4°C at 14:32. Open TempSafe to check the box.*
  The tag is the `sample_id`, so a repeated delivery of the same event replaces the notification instead of
  adding a second one. A tap opens the Dashboard.
- No double alert with a tab open: while a TempSafe tab is visible the worker shows no notification and the
  page shows it (Alert pop-up, and a Warning pop-up for a pushed Warning). With Web Push on, the page itself no
  longer makes a browser notification for Alert, because the push already covers it. Back in range, Sensor
  fault, Offline and Back online are not pushed and stay as before. Safari needs a notification for every push,
  so there it is always shown.
- Switch off or **Sign out**: `DELETE /api/push/subscriptions/{id}`, then `unsubscribe()` in the browser.
  On sign-out this happens before `POST /api/logout`, and the switch is set to off.
- The worker keeps its original URL, `/js/sw.js`, and its `/js/` scope so existing browser subscriptions continue to use
  the same registration.
- If someone else signs in on the same browser without the previous person signing out, the old
  subscription is not moved to the new account. The new person turns the switch on to get alerts.
- iPhone and iPad: Web Push works only after **Add to Home Screen**; Settings says so. The manifest at
  `/js/manifest.json`
  supplies the TempSafe icon and opens the dashboard in standalone mode.
