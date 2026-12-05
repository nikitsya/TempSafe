# HW-01 — SCD41 Basic Temperature Readings: Initial Test Report

## 1. Test information

| Item                | Details                                         |
|---------------------|-------------------------------------------------|
| Test ID             | HW-01                                           |
| Test date           | 19 October 2026                                 |
| Tested by           | Hanna Bokariuk                                  |
| Project             | TempSafe                                        |
| Related requirement | FR-03 — Measure and record internal temperature |
| Status              | **PASS — basic functional test**                |

## 2. Objective

Verify that the SCD41 sensor communicates with a Raspberry Pi over I²C and that a Python script can collect and record
basic temperature readings.

This is an **initial functional test**. It does not validate temperature accuracy against a reference thermometer or the
complete TempSafe system.

## 3. Equipment

- Raspberry Pi 5 with microSD card and Raspberry Pi OS (Debian 13, Trixie)
- SCD41 breakout sensor
- Four jumper wires
- Power supply for the Raspberry Pi
- Laptop running VS Code, connected to the Raspberry Pi via SSH

## 4. Wiring and sensor detection

The breakout was wired to the Raspberry Pi's I²C interface as follows:

| Raspberry Pi physical pin | Function    | SCD41 breakout pin |
|---------------------------|-------------|--------------------|
| 1                         | 3.3 V       | VIN                |
| 6                         | Ground      | GND                |
| 3                         | GPIO2 / SDA | SDA                |
| 5                         | GPIO3 / SCL | SCL                |

The I²C interface was enabled and the sensor responded at **address `0x62`** using `sudo i2cdetect -y 1`.

## 5. Software and test settings

| Item                   | Actual value                                                  |
|------------------------|---------------------------------------------------------------|
| Operating system       | Debian GNU/Linux 13 (Trixie), Raspberry Pi packages           |
| Python                 | 3.13.5                                                        |
| Sensor library         | `adafruit-circuitpython-scd4x` 1.4.13                         |
| Sensor interface       | I²C (`/dev/i2c-1`, address `0x62`)                            |
| Sensor operating mode  | Periodic measurement                                          |
| Script on Raspberry Pi | `/home/user/scd41/read_scd41.py`                              |
| Run command            | `python read_scd41.py` (in the project's virtual environment) |
| Sampling interval      | Approximately 5 seconds                                       |
| Recorded samples       | 5                                                             |
| Time zone in CSV       | UTC+01:00 (Irish summer time on the test date)                |

A five-second reading interval was used for this initial test; the planned application sampling interval is 30 seconds.
The script printed the temperature to the terminal and saved the timestamp and temperature to a CSV file.

## 6. Acceptance criteria

The basic functional test passes if:

1. The I²C sensor is detected and the Python sensor object initialises.
2. The script collects multiple temperature readings in °C.
3. Each recorded sample includes a timestamp.
4. No read or communication errors are observed during the recorded run.

## 7. Procedure

1. With Raspberry Pi power disconnected, connect the SCD41 breakout to the I²C pins.
2. Power on the Raspberry Pi and connect to it over SSH.
3. Enable I²C (`dtparam=i2c_arm=on`) and verify that `/dev/i2c-1` exists.
4. Confirm detection at address `0x62` using `sudo i2cdetect -y 1`.
5. Prepare a Python virtual environment and install `adafruit-circuitpython-scd4x` and its dependencies.
6. Run `python read_scd41.py` and collect the temperature measurements.
7. Stop the program and inspect `temperature_readings.csv`.
8. Copy the CSV file and the wiring photograph into the TempSafe repository as test evidence.

## 8. Results

Readings recorded on **19 October 2026**:

| Timestamp (UTC+01:00) | Temperature (°C) | Read status |
|-----------------------|-----------------:|-------------|
| 16:09:15              |             22.9 | Success     |
| 16:09:20              |             22.5 | Success     |
| 16:09:25              |             22.2 | Success     |
| 16:09:30              |             22.0 | Success     |
| 16:09:35              |             21.7 | Success     |

**Run summary:**

- Successful recorded readings: **5**
- Observed reading errors: **0**
- Observed temperature range: **21.7–22.9 °C**
- Recorded interval: **5 seconds**
- Observation: Temperature decreased across the five samples. No inference about accuracy or cause is made from this
  short test.

## 9. Evidence

- [CSV log — temperature_readings.csv](../../assets/testing/scd41/temperature_readings.csv)
- ![SCD41 wiring photograph](../../assets/testing/scd41/scd41_wiring.jpg)
- [Python test script](../../../device/experiments/scd41_basic_readings.py)

CSV output was used only to retain evidence for this standalone hardware test.
The later device script stores readings in SQLite; see the additional test below. MQTT transmission to the backend
and MySQL remains planned. Database integration was outside the scope of this initial CSV test.

## 10. Issues and actions

| Issue                                         | Action                                                                                           | Outcome                               |
|-----------------------------------------------|--------------------------------------------------------------------------------------------------|---------------------------------------|
| `/dev/i2c-1` initially unavailable            | Enabled `dtparam=i2c_arm=on` in `/boot/firmware/config.txt` and rebooted                         | I²C interface became available        |
| Initial Python dependency installation failed | Installed `swig`, then a compatible `lgpio` wheel before retrying the SCD41 library installation | Library installed and test script ran |

## 11. Conclusion

**Result: PASS — basic temperature acquisition and logging.**

The SCD41 was detected on I²C at address `0x62`. The Python script successfully collected **five temperature samples**
and saved each reading with a timestamp to a CSV file. No reading errors were observed during the recorded test.

This result confirms basic wiring, communication, and data logging on the **Raspberry Pi 5**. This test provides partial
evidence for FR-03; full sample metadata and application integration were not tested.

## Additional Test — SQLite Storage and Sensor Error Recovery

**Date:** 1 November 2026  
**Tested by:** Hanna  
**Result:** PASS — for the checks described below

### Objective

Verify that temperature readings and sensor read errors are saved
to the local SQLite database using SQLAlchemy, and that normal
readings can be recorded again after an error.

### Procedure

1. Ran `temperature_readings.py` and recorded a valid temperature reading.
2. Temporarily inserted `raise RuntimeError("Simulated sensor error")`
   inside the sensor-reading `try` block.
3. Ran the script and confirmed that the simulated error was recorded.
4. Removed the temporary error statement and restarted the script.
5. Queried SQLite through SQLAlchemy to verify the saved records.

### Results

| Record ID | Temperature (°C) | Quality      |
|-----------|------------------|--------------|
| 53        | 21.4             | valid        |
| 54        | NULL             | sensor_error |
| 55        | 21.4             | valid        |

The database query confirmed that the simulated error was stored
without a temperature value. A valid reading was saved after the
temporary error statement was removed and the script restarted.

### Limitations

The sensor error was simulated in software; the sensor was not
physically disconnected. Recovery was verified after restarting
the script, not automatically during continuous operation.

This test verified local SQLite storage only. MQTT transmission
and server-side storage were not tested.

## Additional Test — Physical Sensor Communication Failure

**Date:** 16 November 2026

**Tested by:** Hanna

**Result:** PASS — the logger recorded the error, the LED flashed, and the website displayed the error.

### Objective and procedure

Check how the updated asynchronous logger handles a physical loss of communication with the SCD41.
While the logger was running, sensor wiring was disconnected and the terminal output was observed.

### Observed output

```text
Saved: 2026-11-16T19:15:16+00:00 | 22.76 C | Quality: valid
Sensor error: Could not communicate via I2C, some commands/settings are not available in periodic measurement mode
Saved: 2026-11-16T19:15:46+00:00 | None C | Quality: sensor_error
```

The logger reported an I²C communication error and a saved record with no temperature and
`sensor_error` quality. This was a physical interruption, separate from the simulated test above.
The LED flashed during the sensor error. The Raspberry Pi transmitted the error, which was displayed
on both the website's current reading and History pages. A screenshot of the transmission is available.

![Current Status showing the sensor error](../../assets/testing/scd41/physical-error-current-status.png)

![History showing sensor-error readings](../../assets/testing/scd41/physical-error-history.png)

