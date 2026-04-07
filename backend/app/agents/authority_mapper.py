AUTHORITY_BY_ISSUE = {
    "Pothole": "Municipal Road Maintenance Cell",
    "Garbage Overflow": "Ward Sanitation Department",
    "Broken Streetlight": "City Electricity and Lighting Board",
}

AUTHORITY_EMAIL_BY_ISSUE = {
    "Pothole": "roads@city.gov",
    "Garbage Overflow": "sanitation@city.gov",
    "Broken Streetlight": "lighting@city.gov",
}


def map_authority(issue_type: str) -> str:
    return AUTHORITY_BY_ISSUE.get(issue_type, "Municipal Helpdesk")


def map_authority_email(issue_type: str) -> str:
    return AUTHORITY_EMAIL_BY_ISSUE.get(issue_type, "helpdesk@city.gov")
