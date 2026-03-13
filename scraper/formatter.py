"""Assemble selected bullets into iMessage-formatted string."""

TOPIC_LABELS = {
    "news": "News",
    "sports": "Sports",
    "markets": "Markets",
    "business": "Business & Finance",
    "technology": "Technology",
    "entertainment": "Entertainment",
    "world_news": "World News",
    "health": "Health & Science",
    "food": "Food & Culinary",
    "arts": "Arts & Culture",
    "environment": "Environment",
    "lifestyle": "Lifestyle",
}


def _greeting(hour: int) -> str:
    if hour < 12:
        return "Good morning"
    if hour < 17:
        return "Good afternoon"
    return "Good evening"


def format_message(bullets_by_topic: dict[str, list[str]], local_hour: int = 7) -> str:
    """
    Format bullets into a clean iMessage string.
    Calm, concise, human — not robotic or hype-y.
    """
    greeting = _greeting(local_hour)
    lines = [
        f"{greeting}! Here's your Pop News",
        "",
    ]

    for topic, bullets in bullets_by_topic.items():
        if not bullets:
            continue
        label = TOPIC_LABELS.get(topic, topic.replace("_", " ").title())
        lines.append(f"{label}")
        for b in bullets:
            lines.append(f"- {b}")
        lines.append("")

    lines.append("— Pop News")
    return "\n".join(lines).strip()
