"""Check the rendered pages and the public URLs used by browsers."""

from html.parser import HTMLParser

import pytest

pytestmark = pytest.mark.anyio


class PageElements(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.active_links = []
        self.assets = []
        self.views = []
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "a" and attrs.get("aria-current") == "page":
            self.active_links.append(attrs["href"])
        if tag in {"img", "script"}:
            self.assets.append(attrs["src"])
        if tag == "link":
            self.assets.append(attrs["href"])
        if tag == "button" and "data-view" in attrs:
            self.views.append((attrs["data-view"], attrs["aria-pressed"]))


@pytest.mark.parametrize(("path", "title", "views"), [
    ("/", "Sign in", []),
    ("/index.html", "Sign in", []),
    ("/pages/dashboard.html", "Dashboard", []),
    ("/pages/history.html", "History", [("graph", "true"), ("readings", "false")]),
    ("/pages/alerts.html", "Alerts", [("temperature", "true"), ("alerts", "false"), ("issues", "false")]),
    ("/pages/settings.html", "Settings", []),
])
async def test_page_navigation_and_assets(client, path, title, views):
    response = await client.get(path)
    assert response.status_code == 200
    assert f"<title>{title} – TempSafe</title>" in response.text
    page = PageElements(response.text)
    assert page.active_links == ([path] if path.startswith("/pages/") else [])
    assert page.views == views
    assert "/js/manifest.json" in page.assets
    for asset in page.assets:
        assert (await client.get(asset)).status_code == 200, asset


async def test_existing_push_registration_and_manifest(client):
    worker = await client.get("/js/sw.js")
    assert worker.status_code == 200
    assert worker.content == (await client.get("/static/js/sw.js")).content
    manifest = await client.get("/js/manifest.json")
    assert manifest.status_code == 200
    assert manifest.json()["start_url"] == "/pages/dashboard.html"
    icon = manifest.url.join(manifest.json()["icons"][0]["src"])
    assert (await client.get(icon)).status_code == 200
