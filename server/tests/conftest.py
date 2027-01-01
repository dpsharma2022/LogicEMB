"""Shared pytest fixtures for the LogicEMB backend test-suite.

The suite runs against an in-process SQLite database and never touches the
network (email delivery is stubbed), so it is safe to run anywhere.
"""

import os
import sys
from pathlib import Path

# The application reads its configuration at import time, so the environment has
# to be prepared *before* ``app`` is imported.
os.environ.setdefault("DATABASE_URL", "sqlite+pysqlite:///:memory:")
os.environ.setdefault("JWT_SECRET_KEY", "unit-test-secret-key")
os.environ.setdefault("ADMIN_EMAIL", "dpsh2022@gmail.com")
os.environ.setdefault("CORS_ORIGINS", "http://localhost:3000")

SERVER_ROOT = Path(__file__).resolve().parents[1]
if str(SERVER_ROOT) not in sys.path:
    sys.path.insert(0, str(SERVER_ROOT))

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402

import app.models  # noqa: F401,E402  (registers every table on Base.metadata)
from app.core.jwt import create_access_token  # noqa: E402
from app.core.security import hash_password  # noqa: E402
from app.db.base import Base  # noqa: E402
from app.db.session import get_db  # noqa: E402
from app.models.user import User  # noqa: E402
from main import app  # noqa: E402


@pytest.fixture(autouse=True)
def _silence_email(monkeypatch):
    """Replace background email senders with no-ops so tests stay offline."""
    monkeypatch.setattr("app.api.routes.auth.send_otp_email", lambda *a, **k: None)
    monkeypatch.setattr("app.api.routes.users.send_otp_email", lambda *a, **k: None)
    monkeypatch.setattr("app.api.routes.users.send_welcome_email", lambda *a, **k: None)


@pytest.fixture()
def engine():
    test_engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=test_engine)
    yield test_engine
    Base.metadata.drop_all(bind=test_engine)
    test_engine.dispose()


@pytest.fixture()
def db_session(engine):
    testing_session = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    session = testing_session()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture()
def client(db_session):
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture()
def make_user(db_session):
    def _make(email: str, password: str = "Password123", full_name: str = "Test User", role: str = "user") -> User:
        user = User(
            full_name=full_name,
            email=email.lower(),
            hashed_password=hash_password(password),
            role=role,
        )
        db_session.add(user)
        db_session.commit()
        db_session.refresh(user)
        return user

    return _make


@pytest.fixture()
def auth_header():
    def _header(user: User) -> dict[str, str]:
        return {"Authorization": f"Bearer {create_access_token({'sub': str(user.id)})}"}

    return _header
