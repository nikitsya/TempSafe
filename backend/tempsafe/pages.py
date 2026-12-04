"""Routes for the web pages."""

from pathlib import Path

from fastapi import APIRouter, Request
from fastapi.templating import Jinja2Templates

router = APIRouter()
FRONTEND_DIR = Path(__file__).resolve().parents[2] / "frontend"
templates = Jinja2Templates(directory=FRONTEND_DIR / "templates")


# Both addresses open the sign-in page; HTML routes stay out of the API schema.
@router.get("/index.html", include_in_schema=False, name="signin_index")
@router.get("/", include_in_schema=False, name="signin")
def signin(request: Request):
    """Render the sign-in page with the current HTTP request as template context."""
    return templates.TemplateResponse(request, "account/signin.html", {"title": "Sign in"})


@router.get("/pages/dashboard.html", include_in_schema=False, name="dashboard")
def dashboard(request: Request):
    """Render the dashboard; its JavaScript requests authenticated API readings."""
    return templates.TemplateResponse(
        request, "pages/dashboard.html", {"title": "Dashboard", "active_tab": "dashboard"}
    )


@router.get("/pages/history.html", include_in_schema=False, name="history")
def history(request: Request):
    """Render the history page; its JavaScript requests authenticated sample history."""
    return templates.TemplateResponse(
        request,
        "pages/records.html",
        {
            "title": "History",
            "active_tab": "history",
            "views": [("graph", "Graph"), ("readings", "Readings")],
        },
    )


@router.get("/pages/settings.html", include_in_schema=False, name="settings")
def settings(request: Request):
    """Render the settings page; its JavaScript reads and saves the box limits."""
    return templates.TemplateResponse(
        request, "pages/settings.html", {"title": "Settings", "active_tab": "settings"}
    )


@router.get("/pages/alerts.html", include_in_schema=False, name="alerts")
def alerts(request: Request):
    """Render the alerts page; its JavaScript shows temperature alerts and device issues."""
    return templates.TemplateResponse(
        request,
        "pages/records.html",
        {
            "title": "Alerts",
            "active_tab": "alerts",
            "views": [("temperature", "All events"), ("alerts", "Alerts"), ("issues", "Issues")],
        },
    )
