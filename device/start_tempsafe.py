"""Run the TempSafe device processes together in one terminal."""

import getpass
import os
import signal
import subprocess
import sys
import time
from pathlib import Path

DEVICE_DIR = Path(__file__).resolve().parent
SCRIPTS = ("mqtt_publisher.py", "temperature_readings.py", "external_temperature_readings.py")


def main():
    for script in SCRIPTS:
        check = subprocess.run(["pgrep", "-f", f"[p]ython.*{script}"], capture_output=True)
        if check.returncode == 0:
            print(f"{script} is already running. Stop it before starting TempSafe.")
            return 1
        if check.returncode != 1:
            print("Could not check running processes; TempSafe was not started.")
            return 1

    password = getpass.getpass("MQTT password: ")
    if not password:
        print("MQTT password is required.")
        return 1

    processes = []
    try:
        for script in SCRIPTS:
            env = os.environ.copy()
            if script == "mqtt_publisher.py":
                env["MQTT_PASSWORD"] = password
            processes.append(subprocess.Popen(
                [sys.executable, "-u", str(DEVICE_DIR / script)],
                cwd=DEVICE_DIR, env=env, start_new_session=True,
            ))
        password = None
        print("TempSafe started. Press Ctrl+C to stop all three processes.", flush=True)
        while True:
            for script, process in zip(SCRIPTS, processes):
                if process.poll() is not None:
                    print(f"{script} stopped; stopping the other processes.")
                    return 1
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nStopping TempSafe...", flush=True)
        return 0
    finally:
        for process in processes:
            if process.poll() is None:
                process.send_signal(signal.SIGINT)
        for process in processes:
            try:
                process.wait(timeout=10)
            except subprocess.TimeoutExpired:
                process.terminate()
                process.wait()


if __name__ == "__main__":
    raise SystemExit(main())
