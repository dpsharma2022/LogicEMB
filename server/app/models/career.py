from datetime import datetime, timezone
from sqlalchemy import Integer, String, Text, DateTime, Boolean
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class JobPosting(Base):
    """Job posting model for career opportunities"""
    __tablename__ = "job_postings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    title: Mapped[str] = mapped_column(String(200), nullable=False, index=True)

    department: Mapped[str] = mapped_column(String(100), nullable=False)

    location: Mapped[str] = mapped_column(String(100), nullable=False)

    type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        comment="Full-time, Part-time, Contract, etc."
    )

    experience: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        comment="e.g., 3+ years, 5-7 years"
    )

    description: Mapped[str] = mapped_column(Text, nullable=False)

    requirements: Mapped[str] = mapped_column(
        Text,
        nullable=True,
        comment="JSON array or newline-separated list"
    )

    responsibilities: Mapped[str] = mapped_column(
        Text,
        nullable=True,
        comment="JSON array or newline-separated list"
    )

    salary_range: Mapped[str] = mapped_column(
        String(100),
        nullable=True,
        comment="e.g., $80k-$120k"
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        server_default="1",
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )


class JobApplication(Base):
    """Job application model for candidate submissions"""
    __tablename__ = "job_applications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    job_posting_id: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        index=True
    )

    full_name: Mapped[str] = mapped_column(String(200), nullable=False)

    email: Mapped[str] = mapped_column(String(255), nullable=False, index=True)

    phone: Mapped[str] = mapped_column(String(20), nullable=True)

    resume_url: Mapped[str] = mapped_column(
        String(500),
        nullable=True,
        comment="S3 or file storage URL"
    )

    cover_letter: Mapped[str] = mapped_column(Text, nullable=True)

    linkedin_url: Mapped[str] = mapped_column(String(500), nullable=True)

    portfolio_url: Mapped[str] = mapped_column(String(500), nullable=True)

    years_of_experience: Mapped[int] = mapped_column(Integer, nullable=True)

    current_location: Mapped[str] = mapped_column(String(100), nullable=True)

    status: Mapped[str] = mapped_column(
        String(50),
        default="pending",
        server_default="pending",
        nullable=False,
        comment="pending, reviewing, interview, rejected, accepted"
    )

    notes: Mapped[str] = mapped_column(
        Text,
        nullable=True,
        comment="Internal notes from HR/hiring team"
    )

    applied_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )
