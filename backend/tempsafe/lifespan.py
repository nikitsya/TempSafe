"""Manage background tasks and connections for the FastAPI application."""

import asyncio
import os
from contextlib import asynccontextmanager, suppress

from fastapi import FastAPI

from tempsafe.db.session import AsyncSessionLocal, engine
from tempsafe.monitoring.configuration import ConfigurationPublisher
from tempsafe.monitoring.push import run_worker
from tempsafe.mqtt import create_mqtt
from tempsafe.settings import WebPushSettings


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Run MQTT ingestion and configuration delivery, then release their resources."""
    mqtt = None
    push_task = None
    configuration_task = None
    _app.state.configuration_publisher = None
    push_settings = WebPushSettings.from_env()
    _app.state.web_push_settings = push_settings
    try:
        mqtt = create_mqtt()
        if mqtt is not None:
            publisher = ConfigurationPublisher(mqtt, os.getenv("MQTT_BOX_ID", "TS-01"), AsyncSessionLocal)
            _app.state.configuration_publisher = publisher
            await asyncio.wait_for(mqtt.mqtt_startup(), timeout=15)
            configuration_task = asyncio.create_task(publisher.run(), name="mqtt-configuration")
        if push_settings.enabled:
            push_task = asyncio.create_task(run_worker(push_settings), name="web-push")
        yield
    finally:
        _app.state.configuration_publisher = None
        if push_task is not None:
            push_task.cancel()
            with suppress(asyncio.CancelledError):
                await push_task
        try:
            if configuration_task is not None:
                configuration_task.cancel()
                with suppress(asyncio.CancelledError):
                    await configuration_task
        finally:
            try:
                if mqtt is not None:
                    await mqtt.mqtt_shutdown()
            finally:
                await engine.dispose()
