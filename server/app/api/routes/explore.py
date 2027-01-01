from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.dependencies import get_admin_user
from app.core.permissions import require_permission
from app.db.session import get_db
from app.models.explore_section import ExploreSection

router = APIRouter(prefix="/explore", tags=["Explore section"])


class ExploreItem(BaseModel):
    label: str = Field(min_length=2, max_length=80)
    href: str = Field(min_length=1, max_length=300)

    @field_validator("href")
    @classmethod
    def safe_href(cls, value: str) -> str:
        if value.startswith("/") and not value.startswith("//"):
            return value
        if value.startswith("https://"):
            return value
        raise ValueError("Links must use a site path or HTTPS URL")


class ExploreUpdate(BaseModel):
    items: list[ExploreItem] = Field(max_length=12)


DEFAULT_ITEMS = [
    {"label": "Electronics · Circuits & Components", "href": "/tutorials?category=Electronics"},
    {"label": "STM32 · GPIO to DMA", "href": "/tutorials?q=STM32"},
    {"label": "ESP32 · Wi-Fi & IoT", "href": "/tutorials?q=ESP32"},
    {"label": "PCB Design · Layout & Signal Integrity", "href": "/tutorials?category=PCB+Design"},
    {"label": "Embedded C · Firmware Essentials", "href": "/tutorials?category=Embedded+C"},
]


@router.get("")
def get_explore_items(db: Session = Depends(get_db)):
    section = db.scalar(select(ExploreSection).order_by(ExploreSection.id).limit(1))
    return {"items": section.items if section else DEFAULT_ITEMS}


@router.put("", dependencies=[Depends(get_admin_user), Depends(require_permission("settings", "edit"))])
def update_explore_items(payload: ExploreUpdate, db: Session = Depends(get_db)):
    section = db.scalar(select(ExploreSection).order_by(ExploreSection.id).limit(1))
    if section is None:
        section = ExploreSection(items=[])
        db.add(section)
    section.items = [item.model_dump() for item in payload.items]
    db.commit()
    return {"items": section.items}
