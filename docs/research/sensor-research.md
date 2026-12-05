# Research Sensor Use Case – Controlled Drug Box

## 1. Data the sensor needs to collect

The project focuses on temperature monitoring inside a controlled drug box used in an ambulance. The sensor system needs
to collect the following data:

- Current temperature inside the controlled drug box (°C).
- Date and time of each temperature reading.
- Temperature status, for example `Normal`, `Warning` or `Alert`.
- Timestamped out-of-range observations; FR-13 requires an estimate of excursion duration.

**Current project scope:** GPS/location tracking and bag-opening detection are not included in this version of the
project.

## 2. Why temperature monitoring is needed

The National Ambulance Service (NAS) controlled-drug policy identifies four practitioner stock positions: Morphine
Sulphate 10 mg/1 ml, Fentanyl 100 mcg/2 ml, Ketamine 200 mg/20 ml and Ketamine 500 mg/5 ml.

For the product information reviewed for this project, morphine and fentanyl have an upper storage limit of 25°C. The
table below includes only the medications for which this temperature limit is relevant to the prototype. Because these
medicines may be stored in the same controlled drug box, the seeded demonstration profile uses 25°C as its upper threshold. Users can change the limits in Settings.

| Medication                   | Storage Conditions                                           |
|------------------------------|--------------------------------------------------------------|
| Morphine Sulphate 10 mg/1 ml | Store at a temperature not above 25°C                        |
| Fentanyl 100 mcg/2 ml        | Store at a temperature not above 25°C and protect from light |

**Prototype threshold logic:**

- For valid readings: above 0°C and below 24°C = `Normal`
- 24–25°C = `Warning`
- At or below 0°C, or above 25°C = `Alert`

The 24°C warning level is a project-defined early warning, not a clinical storage requirement.

## 3. Temperature sensor comparison

| Sensor  | Advantages                                                                              | Limitations                                                                       |
|---------|-----------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------|
| SCD-41  | Already owned; integrated temperature and humidity measurement; I²C interface           | Primarily a CO₂ sensor; temperature validation and offset assessment are required |
| DHT22   | Measures temperature and humidity; inexpensive; easy to use with Raspberry Pi           | Slower readings; humidity is not essential for the current scope                  |
| DS18B20 | Good temperature accuracy; simple digital interface; suitable for continuous monitoring | Measures temperature only                                                         |
| BME280  | Measures temperature, humidity and air pressure; compact digital sensor                 | More expensive and provides data not required by the current scope                |

**Chosen option: Adafruit SCD-41 (already owned by the team).** This is primarily a CO₂ sensor with integrated
temperature and humidity measurement and an I²C interface. The prototype uses its temperature readings only; humidity
and CO₂ reporting are outside this release. The prototype also uses an AM2302 (DHT22) to measure the air outside the box.
Only inside readings drive the alarms. See the [two-sensor wiring](../hardware/prototype-wiring.md#experimental-external-sensor).
Validate temperature readings against a reference thermometer in the assembled box, including the effect of sensor
self-heating and placement; agree any temperature offset and acceptance tolerance from the manufacturer guidance
and measured results before evaluating temperature alerts.

The physical single-colour LED is off for Normal and on for Warning or Alert, with a distinct blink pattern for sensor
failure. The application uses green, amber and red with text and symbols. Phone notifications are Must Have with
connectivity and permission; the buzzer is Should Have.

## 4. User feedback devices

LED and buzzer are not sensors. They are output devices that give the Advanced Paramedic immediate feedback without
requiring the user to open the web application.

| Output device     | Purpose                                                                                 | Advantages                                                              | Limitations                                                                                                 |
|-------------------|-----------------------------------------------------------------------------------------|-------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------|
| Single-colour LED | Off for Normal; steadily lit for Warning or Alert; distinct blinking for sensor failure | Visible without opening the app; local feedback continues without Wi-Fi | Does not distinguish Warning from Alert; an unlit LED does not prove working power or acceptable conditions |
| Buzzer            | Provides an audible alert when urgent attention is required                             | Can attract attention even when the user is not looking at the box      | Should only be used for important alerts to avoid unnecessary distraction                                   |

The interface combines colour with clear text in the web application. This supports usability and avoids relying on
colour alone.

## 5. Behaviour with the demo profile

1. The SCD-41 measures the temperature inside the Controlled Drug Box at regular intervals.

2. The Raspberry Pi receives the readings and stores them with a timestamp.

3. The system calculates the current status and tracks temperature over time.

4. For a valid reading above the agreed 0°C lower threshold and below 24°C, the LED is off (Normal).

5. From 24°C through 25°C, the single-colour LED is steadily lit (Warning); the system sends an early phone warning when
   connected and permission is granted.

6. Above 25°C or at or below the agreed 0°C lower threshold, the LED remains steadily lit (Alert); the passive buzzer
   sounds, and the backend queues a phone alert for eligible subscriptions on a fresh transition.

7. The Alerts view estimates excursion durations and shows the highest temperature of a high Alert or the lowest
   temperature of a low Alert. Gaps and sensor errors break the period.

8. The web application allows the user to review the current status and historical excursion data.

On sensor failure, the LED uses a distinct blink pattern: two short flashes followed by a pause. A failed reading is not
Normal. Green, amber and red status colours are used only in the application, alongside text and symbols.

## 6. Short use-case summary

TempSafe uses a SCD-41 sensor connected to a Raspberry Pi to monitor the temperature inside a Controlled Drug Box over
time. The Advanced Paramedic does not need to perform regular manual checks while conditions are normal. The
single-colour LED is off for Normal, steadily lit for Warning or Alert, and blinks distinctly on sensor failure. An
unlit LED alone does not prove acceptable conditions or working power. When connected and notification permission is
granted, the system sends an early warning as the temperature approaches the configured upper limit and an alert when it
exceeds 25°C or falls to or below the agreed 0°C lower threshold. The passive buzzer sounds on Alert.
The application distinguishes Normal, Warning and Alert using text, symbols and green, amber and red colours. The
prototype
records observations for review; it does not cool the box automatically.

## 7. Prototype limitations

The system does not automatically cool or regulate the Controlled Drug Box.

The prototype will not use real controlled drugs.

The project will not integrate directly with NAS clinical or ePCR systems.

The prototype is for demonstration and testing and is not intended for clinical deployment.

The LED and buzzer provide local feedback but do not replace official clinical or medication-storage procedures.

## 8. Research sources

- [National Ambulance Service (NAS), NASCG006](https://www.nationalambulanceservice.ie/clinical%20care/clinical-directives-advisories/nascg006-management-requisition-of-controlled-drugs.pdf),
  Appendix 11:
  Practitioner Stock Limits.
- Health Products Regulatory Authority (HPRA), product information for Morphine Sulphate injection used in this
  research.
- Health Products Regulatory Authority (HPRA), product information for Fentanyl injection used in this research.

- [Adafruit SCD-41 product specifications](https://www.adafruit.com/product/5190).
- [Adafruit SCD-4x guide](https://learn.adafruit.com/adafruit-scd-40-and-scd-41).
