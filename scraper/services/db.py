"""Supabase database client."""

from supabase import create_client, Client

from config import SUPABASE_URL, SUPABASE_SERVICE_KEY

_client: Client | None = None


def get_supabase() -> Client:
    global _client
    if _client is None:
        if not SUPABASE_URL or not SUPABASE_SERVICE_KEY:
            raise ValueError("SUPABASE_URL and SUPABASE_SERVICE_KEY must be set")
        _client = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)
    return _client


def get_users_due_now(time_window_minutes: int = 5) -> list[dict]:
    """Get users whose delivery_time (in their timezone) falls within the current window."""
    from datetime import datetime
    import pytz

    sb = get_supabase()
    rows = sb.table("users").select("id, phone, timezone").execute()
    prefs = sb.table("user_preferences").select("user_id, delivery_time, topics").execute()

    pref_map = {p["user_id"]: p for p in prefs.data}
    users_due = []

    now_utc = datetime.now(pytz.UTC)

    for user in rows.data:
        pref = pref_map.get(user["id"])
        if not pref or not pref.get("topics"):
            continue

        tz = pytz.timezone(user["timezone"])
        delivery_time = pref["delivery_time"]
        if isinstance(delivery_time, str) and "T" in delivery_time:
            delivery_time = delivery_time.split("T")[1][:5]
        hour, minute = map(int, delivery_time.split(":")[:2])

        local_now = now_utc.astimezone(tz)
        target_today = local_now.replace(hour=hour, minute=minute, second=0, microsecond=0)
        diff_min = (local_now - target_today).total_seconds() / 60

        if -time_window_minutes <= diff_min <= time_window_minutes:
            users_due.append({
                **user,
                "delivery_time": pref["delivery_time"],
                "topics": pref["topics"],
            })

    return users_due


def get_users_not_sent_today() -> list[dict]:
    """Get users due now who haven't received a successful delivery today."""
    from datetime import date

    users_due = get_users_due_now()
    if not users_due:
        return []

    sb = get_supabase()
    today = date.today().isoformat()

    logs = sb.table("delivery_log").select("user_id").eq("delivery_date", today).eq("status", "sent").execute()
    sent_ids = {r["user_id"] for r in logs.data}

    return [u for u in users_due if u["id"] not in sent_ids]


def log_delivery(user_id: str, delivery_date: str, status: str, provider: str, message_preview: str | None = None) -> None:
    sb = get_supabase()
    sb.table("delivery_log").upsert(
        {
            "user_id": user_id,
            "delivery_date": delivery_date,
            "status": status,
            "provider": provider,
            "message_preview": message_preview,
        },
        on_conflict="user_id,delivery_date",
    ).execute()
