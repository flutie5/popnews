"""Scheduler jobs: scrape, summarize, format, send."""

from datetime import date, datetime
from typing import Any

import httpx
import pytz

from config import MESSENGER_URL
from formatter import format_message
from services.db import get_users_not_sent_today, log_delivery
from services.fetchers import Story, fetch_candidates
from services.summarizer import summarize_story


def _score_story(s: Story) -> float:
    """Score by recency (newer = higher)."""
    if s.published:
        now = datetime.now(s.published.tzinfo) if s.published.tzinfo else datetime.utcnow()
        try:
            age_hours = (now - s.published).total_seconds() / 3600
            return max(0, 100 - age_hours * 2)
        except Exception:
            pass
    return 50


def _select_top(stories: list[Story], max_total: int = 5) -> dict[str, list[str]]:
    """Select top 3-5 stories across topics, ranked by recency."""
    scored = [(s, _score_story(s)) for s in stories]
    scored.sort(key=lambda x: -x[1])

    bullets_by_topic: dict[str, list[str]] = {}
    total_bullets = 0
    for s, _ in scored:
        if total_bullets >= max_total:
            break
        topic = s.topic
        if topic not in bullets_by_topic:
            bullets_by_topic[topic] = []
        if len(bullets_by_topic[topic]) < 2:
            bullet = summarize_story(s.title, s.summary, s.url)
            bullets_by_topic[topic].append(bullet)
            total_bullets += 1

    return bullets_by_topic


def send_via_messenger(phone: str, message: str) -> tuple[bool, str]:
    """POST to messenger service. Returns (success, provider)."""
    try:
        resp = httpx.post(
            f"{MESSENGER_URL.rstrip('/')}/send",
            json={"phone": phone, "message": message},
            timeout=30,
        )
        data = resp.json() if resp.headers.get("content-type", "").startswith("application/json") else {}
        success = resp.status_code == 200 and data.get("success", False)
        provider = data.get("provider", "unknown")
        return success, provider
    except Exception:
        return False, "error"


def run_daily_send() -> dict[str, Any]:
    """
    For each user due now who hasn't been sent today:
    fetch candidates, summarize, select top 3-5, format, send, log.
    """
    users = get_users_not_sent_today()
    results = {"processed": 0, "sent": 0, "failed": 0, "errors": []}
    today = date.today().isoformat()

    for user in users:
        results["processed"] += 1
        topics = user.get("topics") or ["news", "sports", "markets"]
        phone = user["phone"]
        if not phone.startswith("+"):
            phone = "+1" + phone.lstrip("1")

        try:
            stories = fetch_candidates(topics, per_topic=8)
            if not stories:
                results["errors"].append(f"{user['id']}: No stories fetched")
                log_delivery(user["id"], today, "failed", "none", None)
                results["failed"] += 1
                continue

            bullets = _select_top(stories, max_total=5)
            tz = pytz.timezone(user.get("timezone", "America/New_York"))
            local_hour = datetime.now(pytz.UTC).astimezone(tz).hour
            message = format_message(bullets, local_hour=local_hour)
            success, provider = send_via_messenger(phone, message)

            if success:
                log_delivery(user["id"], today, "sent", provider, message[:200])
                results["sent"] += 1
            else:
                log_delivery(user["id"], today, "failed", provider, message[:200])
                results["failed"] += 1
        except Exception as e:
            results["errors"].append(f"{user['id']}: {e}")
            try:
                log_delivery(user["id"], today, "failed", "error", str(e)[:200])
            except Exception:
                pass
            results["failed"] += 1

    return results
