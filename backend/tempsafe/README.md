# TempSafe backend

See the [API contract](../../docs/api/api-contract.md) for endpoints, fields, examples and integration status.

## Hosted backend

The application at [tempsafe.app](https://tempsafe.app) runs this backend as the `tempsafe`
systemd service on AWS EC2. Nginx forwards HTTPS requests to Uvicorn on `127.0.0.1:8000`.
See the [deployment notes](../../docs/operations/deployment.md) for service checks.
The commands below are for local development; the hosted service runs without `--reload`.

## Setup

First, complete the [backend setup](../../README.md#backend-development) and
[database setup](../../database/README.md), including outstanding migrations.
Provision a user with access to `TS-01` using the
[authentication guide](../../docs/api/api-contract.md#provision-a-prototype-account).

## In PyCharm

Create a **Python** run configuration:

| Setting           | Value                             |
|-------------------|-----------------------------------|
| Name              | `Run backend`                     |
| Interpreter       | Python from the project's `.venv` |
| Run target type   | `Module`                          |
| Module name       | `uvicorn`                         |
| Parameters        | `tempsafe.main:app --reload`      |
| Working directory | The TempSafe project root         |

Click **Run** and wait for `Application startup complete`.

## In any terminal

From the project root, with `.venv` activated, run:

```sh
python -m uvicorn tempsafe.main:app --reload
```

## Open in your browser

- [Website](http://127.0.0.1:8000) — the frontend.
- [API documentation](http://127.0.0.1:8000/docs) — inspect and try requests.
- [Health check](http://127.0.0.1:8000/api/health) — returns `{"status":"ok"}`; it does not check MySQL.

Keep the server running while using the site. Stop it with **Ctrl+C**.

## Application start-up and shutdown

[`main.py`](main.py) creates the FastAPI app, registers the API and page routes, and mounts the static assets.
[`lifespan.py`](lifespan.py) manages the background tasks and connections.

- With `MQTT_ENABLED=true`, FastMQTT receives sensor readings and applied-profile confirmations.
  The configuration worker publishes the selected profile for `MQTT_BOX_ID` on connection, after a
  successful settings update and every 30 seconds. See the [MQTT guide](../../docs/operations/mqtt.md).
- With Web Push configured, a separate task delivers queued notifications. It also runs in HTTP-only
  deployments with MQTT disabled. See the [Web Push guide](../../docs/operations/web-push.md).

Run one Uvicorn worker on the hosted service. On shutdown the app stops the background tasks,
disconnects MQTT if enabled and closes the MySQL connection pool.
