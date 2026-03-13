"""Assemble selected bullets into iMessage-formatted string."""

TOPIC_LABELS = {
    "news": "News",
    "sports": "Sports",
    "markets": "Markets",
}


def format_message(bullets_by_topic: dict[str, list[str]]) -> str:
    """
    Format bullets into a clean iMessage string.
    Calm, concise, human — not robotic or hype-y.
    """
    lines = [
        "Good morning! Here's your Pop News",
        "",
    ]

    for topic in ["news", "markets", "sports"]:
        bullets = bullets_by_topic.get(topic, [])
        if not bullets:
            continue
        label = TOPIC_LABELS.get(topic, topic.title())
        lines.append(f"{label}")
        for b in bullets:
            lines.append(f"- {b}")
        lines.append("")

    lines.append("— Pop News")
    return "\n".join(lines).strip()
