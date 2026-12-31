from datetime import datetime

from sqlalchemy import DateTime, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class SiteVisitor(Base):
    __tablename__ = "site_visitors"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    visitor_key: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    first_seen_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    landing_page: Mapped[str | None] = mapped_column(String(500), nullable=True)
    referrer: Mapped[str | None] = mapped_column(String(500), nullable=True)
    browser: Mapped[str | None] = mapped_column(String(120), nullable=True)
    language: Mapped[str | None] = mapped_column(String(80), nullable=True)
    timezone: Mapped[str | None] = mapped_column(String(100), nullable=True)
    screen_size: Mapped[str | None] = mapped_column(String(40), nullable=True)
