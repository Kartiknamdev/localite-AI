def build_context(location_text: str | None) -> dict:
    return {
        "location": location_text or "Location not provided",
        "area_notes": "Single-city pilot context applied",
    }
