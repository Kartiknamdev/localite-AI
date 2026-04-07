def generate_complaint(detection: dict, context: dict) -> dict:
    issue = detection["issue_type"]
    location = context["location"]

    complaint_text = (
        f"I would like to report a {issue.lower()} at {location}. "
        f"This issue is affecting public safety and requires prompt action. "
        "Please inspect and resolve this issue at the earliest."
    )

    email_subject = f"Civic Issue Report: {issue}"

    return {
        "complaint_text": complaint_text,
        "email_subject": email_subject,
    }
