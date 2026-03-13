"""Configuration from environment variables."""

import os
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY", "")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
NEWSAPI_KEY = os.getenv("NEWSAPI_KEY", "")
MESSENGER_URL = os.getenv("MESSENGER_URL", "http://localhost:3001")

# Summarization prompt — zero political framing
SUMMARIZE_SYSTEM_PROMPT = (
    "Summarize this news story in one neutral, factual bullet point under 20 words. "
    "Do not include any political opinion, party affiliation, or ideological framing. "
    "Be direct and informative."
)

RSS_FEEDS = {
    "sports": [
        "https://www.espn.com/espn/rss/news",
        "https://www.espn.com/espn/rss/nfl/news",
        "https://www.espn.com/espn/rss/nba/news",
    ],
    "markets": [
        "https://finance.yahoo.com/news/rssindex",
    ],
    "business": [
        "https://finance.yahoo.com/news/rssindex",
    ],
    "technology": [
        "https://feeds.arstechnica.com/arstechnica/index",
        "https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml",
    ],
    "entertainment": [
        "https://rss.nytimes.com/services/xml/rss/nyt/Arts.xml",
    ],
    "world_news": [
        "https://rss.nytimes.com/services/xml/rss/nyt/World.xml",
    ],
    "health": [
        "https://rss.nytimes.com/services/xml/rss/nyt/Health.xml",
    ],
    "food": [
        "https://rss.nytimes.com/services/xml/rss/nyt/DiningandWine.xml",
    ],
    "arts": [
        "https://rss.nytimes.com/services/xml/rss/nyt/Arts.xml",
    ],
    "environment": [
        "https://rss.nytimes.com/services/xml/rss/nyt/Climate.xml",
    ],
    "lifestyle": [
        "https://rss.nytimes.com/services/xml/rss/nyt/Fashion.xml",
    ],
    "news": [],
}
