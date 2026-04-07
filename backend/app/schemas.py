from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class DetectResponse(BaseModel):
    tracking_id: str
    issue_type: str
    confidence: float = Field(ge=0, le=1)
    severity: Literal["Low", "Medium", "High"]
    area_type: str
    summary: str
    complaint_text: str
    email_subject: str
    suggested_authority: str
    status: Literal["draft", "pending_review"] = "draft"
    needs_user_confirmation: bool = False


class ConfirmSubmitRequest(BaseModel):
    tracking_id: str
    user_confirmation: bool


class ConfirmSubmitResponse(BaseModel):
    tracking_id: str
    status: Literal["submitted", "cancelled"]
    message: str
    updated_at: datetime
    email_draft_url: str | None = None


class TrackResponse(BaseModel):
    tracking_id: str
    issue_type: str
    status: Literal[
        "draft",
        "cancelled",
        "submitted",
        "routed",
        "acknowledged",
        "in_progress",
        "resolved",
        "closed",
    ]
    updated_at: datetime
    timeline: list[dict]


class InstagramDraftResponse(BaseModel):
    tracking_id: str
    caption: str
    location: str
    upload_hint: str
