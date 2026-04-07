def reason_about_issue(detection: dict, context: dict) -> dict:
    summary = (
        f"{detection['severity']} severity {detection['issue_type'].lower()} detected in "
        f"{detection['area_type'].lower()} area. Context: {context['location']}."
    )
    return {"summary": summary}
