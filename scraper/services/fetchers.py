"""RSS and NewsAPI fetchers for news aggregation."""

from dataclasses import dataclass
from datetime import datetime
from typing import Any

import feedparser
import httpx

from config import NEWSAPI_KEY, RSS_FEEDS


@dataclass
class Story:
    title: str
    url: str
    summary: str | None
    published: datetime | None
    topic: str


def fetch_rss(url: str, topic: str, limit: int = 15) -> list[Story]:
    """Fetch and parse an RSS feed."""
    try:
        resp = httpx.get(url, timeout=15)
        resp.raise_for_status()
    except Exception:
        return []

    parsed = feedparser.parse(resp.text)
    stories = []

    for entry in parsed.entries[:limit]:
        link = entry.get("link", "")
        title = entry.get("title", "")
        summary = entry.get("summary", "")
        if summary and len(summary) > 500:
            summary = summary[:500] + "..."

        published = None
        if "published_parsed" in entry and entry.published_parsed:
            try:
                from time import mktime
                published = datetime.fromtimestamp(mktime(entry.published_parsed))
            except Exception:
                pass

        if link and title:
            stories.append(
                Story(
                    title=title,
                    url=link,
                    summary=summary or None,
                    published=published,
                    topic=topic,
                )
            )

    return stories


def fetch_newsapi(topic: str, limit: int = 15) -> list[Story]:
    """Fetch general news from NewsAPI."""
    if not NEWSAPI_KEY:
        return []

    q = "general news" if topic == "news" else topic
    try:
        resp = httpx.get(
            "https://newsapi.org/v2/top-headlines",
            params={
                "apiKey": NEWSAPI_KEY,
                "q": q,
                "pageSize": min(limit, 20),
                "language": "en",
            },
            timeout=15,
        )
        resp.raise_for_status()
    except Exception:
        return []

    data = resp.json()
    if data.get("status") != "ok":
        return []

    stories = []
    for article in data.get("articles", [])[:limit]:
        title = article.get("title") or ""
        url = article.get("url") or ""
        desc = article.get("description") or ""
        pub = article.get("publishedAt")
        published = None
        if pub:
            try:
                s = pub.replace("Z", "+00:00")
                published = datetime.fromisoformat(s)
            except Exception:
                pass

        if url and title:
            stories.append(
                Story(
                    title=title,
                    url=url,
                    summary=desc[:500] if desc else None,
                    published=published,
                    topic=topic,
                )
            )

    return stories


def fetch_candidates(topics: list[str], per_topic: int = 10) -> list[Story]:
    """Fetch 10–20 candidate stories per topic from RSS and NewsAPI."""
    seen_urls: set[str] = set()
    all_stories: list[Story] = []

    for topic in topics:
        if topic == "news" and NEWSAPI_KEY:
            for s in fetch_newsapi(topic, per_topic):
                if s.url not in seen_urls:
                    seen_urls.add(s.url)
                    all_stories.append(s)
        for url in RSS_FEEDS.get(topic, []):
            for s in fetch_rss(url, topic, per_topic):
                if s.url not in seen_urls:
                    seen_urls.add(s.url)
                    all_stories.append(s)

    return all_stories
