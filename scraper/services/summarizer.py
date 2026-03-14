"""OpenAI GPT-4o summarization with strict neutral, apolitical framing."""

from openai import OpenAI

from config import OPENAI_API_KEY, SUMMARIZE_SYSTEM_PROMPT


_client: OpenAI | None = None


def _get_client() -> OpenAI:
    global _client
    if _client is None:
        if not OPENAI_API_KEY:
            raise ValueError("OPENAI_API_KEY must be set")
        _client = OpenAI(api_key=OPENAI_API_KEY)
    return _client


def summarize_story(title: str, summary: str | None = None, url: str = "") -> str:
    """
    Summarize a news story in one neutral, factual bullet under 20 words.
    Falls back to raw headline if OpenAI is unavailable.
    """
    try:
        content = f"Title: {title}\n"
        if summary:
            content += f"Excerpt: {summary[:800]}\n"
        if url:
            content += f"Source: {url}"

        client = _get_client()
        resp = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": SUMMARIZE_SYSTEM_PROMPT},
                {"role": "user", "content": content},
            ],
            max_tokens=80,
        )

        text = (resp.choices[0].message.content or "").strip()
        if len(text) > 100:
            text = text[:97] + "..."
        return text if text else title[:80]
    except Exception:
        return title[:100].strip()
