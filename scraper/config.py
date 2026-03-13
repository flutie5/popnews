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
    "news": [],
}
