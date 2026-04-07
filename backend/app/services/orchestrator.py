from datetime import datetime
from uuid import uuid4

from app.agents.authority_mapper import map_authority
from app.agents.complaint import generate_complaint
from app.agents.context import build_context
from app.agents.reasoning import reason_about_issue
from app.agents.vision import detect_issue

REPORT_STORE: dict[str, dict] = {}
REPORT_MEDIA_STORE: dict[str, dict] = {}


def run_detection_pipeline(image_bytes: bytes, filename: str, location_text: str | None = None) -> dict:
    detection = detect_issue(image_bytes=image_bytes, filename=filename)
    context = build_context(location_text)
    reasoning = reason_about_issue(detection, context)
    complaint = generate_complaint(detection, context)
    authority = map_authority(detection["issue_type"])

    tracking_id = f"LOC-{datetime.utcnow().year}-{str(uuid4())[:8].upper()}"

    needs_confirmation = detection["confidence"] < 0.75

    payload = {
        "tracking_id": tracking_id,
        "issue_type": detection["issue_type"],
        "confidence": detection["confidence"],
        "severity": detection["severity"],
        "area_type": detection["area_type"],
        "summary": reasoning["summary"],
        "complaint_text": complaint["complaint_text"],
        "email_subject": complaint["email_subject"],
        "suggested_authority": authority,
        "status": "pending_review" if needs_confirmation else "draft",
        "updated_at": datetime.utcnow(),
        "needs_user_confirmation": needs_confirmation,
        "timeline": [
            {"status": "pending_review" if needs_confirmation else "draft", "at": datetime.utcnow().isoformat()}
        ],
    }

    REPORT_STORE[tracking_id] = payload
    REPORT_MEDIA_STORE[tracking_id] = {
        "filename": filename,
        "image_bytes": image_bytes,
    }
    return payload


def submit_report(tracking_id: str, confirmed: bool) -> dict:
    report = REPORT_STORE.get(tracking_id)
    if not report:
        raise KeyError("Tracking ID not found")

    status = "submitted" if confirmed else "cancelled"
    report["status"] = status
    report["updated_at"] = datetime.utcnow()
    report["timeline"].append({"status": status, "at": datetime.utcnow().isoformat()})

    return report


def get_report(tracking_id: str) -> dict:
    report = REPORT_STORE.get(tracking_id)
    if not report:
        raise KeyError("Tracking ID not found")
    return report


def get_report_media(tracking_id: str) -> dict:
    media = REPORT_MEDIA_STORE.get(tracking_id)
    if not media:
        raise KeyError("Media for tracking ID not found")
    return media
