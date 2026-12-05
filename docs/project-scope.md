# Project Scope

**TempSafe** is an IoT monitoring system for a Controlled Drug Box stored inside an ambulance. It continuously monitors
temperature over time and alerts the Advanced Paramedic when storage conditions approach or exceed the configured
temperature limit.

The current prototype is tested on a bench without medicines; ambulance use is a future context.

The project focuses on reducing unnecessary manual temperature checks by providing automatic monitoring, local LED
feedback, optional browser notifications and a record of temperature observations. Estimated excursion
summaries (FR-13) are Must Have; audible buzzer feedback remains Should Have.
The [MoSCoW matrix](requirements/moscow-prioritisation.md) records the agreed feature priorities and their rationale.

## Application platform

TempSafe is a responsive web application with a FastAPI backend and an HTML, CSS and JavaScript frontend.
Its web app manifest defines the home-screen icon and standalone display mode. Users enable Web Push in
Settings. On supported iPhones and iPads they first add TempSafe to the Home Screen.
A separate native mobile application is a Could Have follow-up, subject to a team decision.

## Included in the Project

- Continuous temperature monitoring inside the Controlled Drug Box using an SCD-41 sensor.
- Outside temperature comparison using an AM2302 sensor. Inside readings determine box alarms.
  See the [dual-sensor rollout](operations/dual-sensor-rollout.md).
- Use of a Raspberry Pi to collect, process and store temperature readings.
- Monitoring temperature over time through timestamped readings and accessible history. Estimated excursion timing and
  maximum-temperature summaries are Must Have (FR-13).
- Classification against versioned lower/upper limits: demonstration Warning begins at 24°C; Alert is above 25°C or
  at or below the agreed 0.00°C lower threshold.
- A single-colour LED lights for Warning or Alert and uses a distinct blink pattern for sensor failure. Normal leaves it
  off; an unlit LED does not prove acceptable temperature or working power.
- The application shows Normal, Warning and Alert using green, amber and red, together with text and symbols.
- Phone notifications for fresh inside Warning and Alert transitions. With permission and a registered
  subscription, the service worker can display a notification while the site is closed.
  See the [Web Push permission flow](design/ui/web-push-permission-flow.md).
- Buzzer feedback on Alert is Should Have, rather than a guaranteed baseline component.
- A responsive web application with a FastAPI backend for viewing current status, alerts and temperature history.
- Automatic logging of sample attempts, including errors, quality and original observation times.
- Device publishing through MQTT over TLS, a cloud FastMQTT subscriber and MySQL; HTTPS for the web API.
- Testing the system using a prototype Controlled Drug Box.

## Excluded from the Project

- Automatic cooling or temperature regulation of the Controlled Drug Box.
- Direct integration with National Ambulance Service systems or ePCR.
- GPS/location tracking, bag-opening detection, weight measurement and humidity reporting.
- Tracking medication administration to individual patients.
- Replacing official controlled-drug records or clinical documentation.
- Automatically deciding whether a medication is clinically safe to use after a temperature excursion.
- Use of real controlled drugs during testing.
- Deployment of the prototype in a real ambulance or clinical environment.
