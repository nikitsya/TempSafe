"""FastAPI application entry point."""

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from tempsafe.api.auth import router as auth_router
from tempsafe.api.boxes import router as boxes_router
from tempsafe.api.configuration import router as configuration_router
from tempsafe.api.health import router as health_router
from tempsafe.api.push import router as push_router
from tempsafe.api.readings import router as readings_router
from tempsafe.lifespan import lifespan
from tempsafe.pages import FRONTEND_DIR, router as pages_router

# Create the application and set the information shown in the API documentation.
app = FastAPI(
    lifespan=lifespan,
    title="TEMPSAFE API",
    description="Backend API for the TEMPSAFE temperature monitoring prototype.",
    version="0.1.0",
)

# Add /api to API routes; page routes keep their existing frontend URLs.
app.include_router(push_router, prefix="/api")
app.include_router(auth_router, prefix="/api")
app.include_router(health_router, prefix="/api")
app.include_router(boxes_router, prefix="/api")
app.include_router(configuration_router, prefix="/api")
app.include_router(readings_router, prefix="/api")
app.include_router(pages_router)

static_dir = FRONTEND_DIR / "static"
app.mount("/static", StaticFiles(directory=static_dir), name="static")
# Keep existing push registrations, installed manifests and cached asset links working.
app.mount("/js", StaticFiles(directory=static_dir / "js"), name="js")
app.mount("/css", StaticFiles(directory=static_dir / "css"), name="css")
