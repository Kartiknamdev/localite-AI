from datetime import datetime
from email.message import EmailMessage
import mimetypes
import os

from fastapi import APIRouter, File, Form, HTTPException, Request, Response, UploadFile

from app.schemas import (
    ConfirmSubmitRequest,
    ConfirmSubmitResponse,
    DetectResponse,
    InstagramDraftResponse,
    TrackResponse,
)
from app.agents.authority_mapper import map_authority_email
from app.services.orchestrator import get_report, get_report_media, run_detection_pipeline, submit_report

router = APIRouter(prefix="/api/v1", tags=["Localite"])


@router.post("/issues/detect", response_model=DetectResponse)
async def detect_issue(
    image: UploadFile = File(...),
    location: str | None = Form(default=None),
):
    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image uploads are supported")

    image_bytes = await image.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Uploaded image is empty")

    if len(image_bytes) > 8 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image size must be below 8MB")

    report = run_detection_pipeline(
        image_bytes=image_bytes,
        filename=image.filename or "upload.jpg",
        location_text=location,
    )
    return DetectResponse(**report)


@router.patch("/issues/submit", response_model=ConfirmSubmitResponse)
def confirm_submit(payload: ConfirmSubmitRequest, request: Request):
    try:
        report = submit_report(payload.tracking_id, payload.user_confirmation)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    message = "Report submitted to routing queue" if payload.user_confirmation else "Submission cancelled"
    email_draft_url = None
    if payload.user_confirmation:
        email_draft_url = f"{request.base_url}api/v1/issues/{payload.tracking_id}/email-draft"

    return ConfirmSubmitResponse(
        tracking_id=payload.tracking_id,
        status=report["status"],
        message=message,
        updated_at=datetime.utcnow(),
        email_draft_url=email_draft_url,
    )


@router.get("/issues/{tracking_id}", response_model=TrackResponse)
def track_issue(tracking_id: str):
    try:
        report = get_report(tracking_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    return TrackResponse(
        tracking_id=tracking_id,
        issue_type=report["issue_type"],
        status=report["status"],
        updated_at=report["updated_at"],
        timeline=report["timeline"],
    )


@router.get("/issues/{tracking_id}/email-draft")
def download_email_draft(tracking_id: str):
    try:
        report = get_report(tracking_id)
        media = get_report_media(tracking_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    recipient = map_authority_email(report["issue_type"])
    sender = os.getenv("LOCALITE_FROM_EMAIL", "noreply@localite.local")
    subject = report.get("email_subject", f"Civic issue report - {report['issue_type']}")
    body = report.get("complaint_text", "Please review the attached civic issue report image.")

    msg = EmailMessage()
    msg["From"] = sender
    msg["To"] = recipient
    msg["Subject"] = subject
    msg.set_content(body)

    filename = media.get("filename", "issue.jpg")
    image_bytes = media.get("image_bytes", b"")
    mime, _ = mimetypes.guess_type(filename)
    if mime:
        maintype, subtype = mime.split("/", 1)
    else:
        maintype, subtype = "application", "octet-stream"
    msg.add_attachment(image_bytes, maintype=maintype, subtype=subtype, filename=filename)

    eml_bytes = msg.as_bytes()
    headers = {
        "Content-Disposition": f'attachment; filename="{tracking_id}.eml"',
    }
    return Response(content=eml_bytes, media_type="message/rfc822", headers=headers)


@router.get("/issues/{tracking_id}/instagram-draft", response_model=InstagramDraftResponse)
def instagram_draft(tracking_id: str):
    try:
        report = get_report(tracking_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    location = "Unknown Location"
    summary = report.get("summary", "")
    if "Context:" in summary:
        location = summary.split("Context:", 1)[1].strip().rstrip(".") or "Unknown Location"

    caption = (
        f"{report['issue_type']} reported at {location}. "
        f"Severity: {report['severity']}. "
        "Please resolve this civic issue. "
        "#CivicIssue #LocaliteAI #Community"
    )

    return InstagramDraftResponse(
        tracking_id=tracking_id,
        caption=caption,
        location=location,
        upload_hint="Instagram direct auto-upload from web requires Instagram Graph API and a business account. For now, upload the same image manually and paste this caption.",
    )
