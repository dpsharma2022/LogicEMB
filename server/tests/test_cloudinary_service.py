"""Unit tests for the Cloudinary image storage service (fully offline)."""

import pytest
from fastapi import HTTPException

from app.core.config import settings
from app.services import cloudinary_service

FAKE_URL = "https://res.cloudinary.com/xkbv02xw/image/upload/v1/x.png"


@pytest.fixture()
def configured(monkeypatch):
    monkeypatch.setattr(settings, "CLOUDINARY_CLOUD_NAME", "xkbv02xw")
    monkeypatch.setattr(settings, "CLOUDINARY_API_KEY", "817912736463668")
    monkeypatch.setattr(settings, "CLOUDINARY_API_SECRET", "test-secret")
    monkeypatch.setattr(settings, "CLOUDINARY_FOLDER", "logicemb")


def test_upload_returns_secure_url_and_default_folder(configured, monkeypatch):
    captured = {}

    def fake_upload(data, **kwargs):
        captured["data"] = data
        captured.update(kwargs)
        return {"secure_url": FAKE_URL}

    monkeypatch.setattr(cloudinary_service.cloudinary.uploader, "upload", fake_upload)

    result = cloudinary_service.upload_image(b"abc", filename="x.png")

    assert result == FAKE_URL
    assert captured["data"] == b"abc"
    assert captured["folder"] == settings.CLOUDINARY_FOLDER
    assert captured["resource_type"] == "image"


def test_upload_raises_503_when_unconfigured(monkeypatch):
    monkeypatch.setattr(settings, "CLOUDINARY_CLOUD_NAME", "")
    monkeypatch.setattr(settings, "CLOUDINARY_API_KEY", "")
    monkeypatch.setattr(settings, "CLOUDINARY_API_SECRET", "")

    with pytest.raises(HTTPException) as exc_info:
        cloudinary_service.upload_image(b"abc")

    assert exc_info.value.status_code == 503


def test_cloudinary_error_becomes_502(configured, monkeypatch):
    def boom(*args, **kwargs):
        raise RuntimeError("network down")

    monkeypatch.setattr(cloudinary_service.cloudinary.uploader, "upload", boom)

    with pytest.raises(HTTPException) as exc_info:
        cloudinary_service.upload_image(b"abc")

    assert exc_info.value.status_code == 502
