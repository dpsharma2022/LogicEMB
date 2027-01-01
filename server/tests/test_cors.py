"""Unit tests for the CORS / "Failed to fetch" hardening (request #2)."""

import asyncio

from app.core.config import settings
from app.core.exception_handlers import cors_headers, general_exception_handler


class _FakeRequest:
    """Minimal stand-in — the handlers only read the request headers."""

    def __init__(self, origin: str | None = None):
        self.headers = {"origin": origin} if origin else {}


def test_allowed_origins_are_parsed_and_trimmed(monkeypatch):
    monkeypatch.setattr(
        settings,
        "CORS_ORIGINS",
        "https://logicemb.com, https://www.logicemb.com ,http://localhost:3000",
    )
    assert settings.allowed_origins == [
        "https://logicemb.com",
        "https://www.logicemb.com",
        "http://localhost:3000",
    ]


def test_cors_headers_added_for_allowed_origin(monkeypatch):
    monkeypatch.setattr(settings, "CORS_ORIGINS", "https://logicemb.com")

    headers = cors_headers(_FakeRequest("https://logicemb.com"))

    assert headers["Access-Control-Allow-Origin"] == "https://logicemb.com"
    assert headers["Access-Control-Allow-Credentials"] == "true"


def test_cors_headers_skipped_for_unknown_or_missing_origin(monkeypatch):
    monkeypatch.setattr(settings, "CORS_ORIGINS", "https://logicemb.com")

    assert cors_headers(_FakeRequest("https://evil.example.com")) == {}
    assert cors_headers(_FakeRequest(None)) == {}


def test_500_responses_carry_cors_headers(monkeypatch):
    """A 500 must stay readable by the browser instead of failing opaquely."""
    monkeypatch.setattr(settings, "CORS_ORIGINS", "https://logicemb.com")

    response = asyncio.run(general_exception_handler(_FakeRequest("https://logicemb.com"), RuntimeError("boom")))

    assert response.status_code == 500
    assert response.headers["access-control-allow-origin"] == "https://logicemb.com"
    assert response.headers["access-control-allow-credentials"] == "true"


def test_api_preflight_allows_configured_origin(client):
    response = client.options(
        "/api/v1/users/admin/list",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "GET",
        },
    )

    assert response.status_code in (200, 204)
    assert response.headers["access-control-allow-origin"] == "http://localhost:3000"
