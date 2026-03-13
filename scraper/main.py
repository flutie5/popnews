"""FastAPI app + APScheduler for Pop News scraper."""

from contextlib import asynccontextmanager

from apscheduler.schedulers.background import BackgroundScheduler
from fastapi import FastAPI

from config import SUPABASE_URL
from scheduler.jobs import run_daily_send

scheduler = BackgroundScheduler()


def cron_daily_send():
    run_daily_send()


@asynccontextmanager
async def lifespan(app: FastAPI):
    scheduler.add_job(cron_daily_send, "interval", minutes=5)
    scheduler.start()
    yield
    scheduler.shutdown()


app = FastAPI(
    title="Pop News Scraper",
    description="News aggregation, summarization, and delivery scheduling",
    lifespan=lifespan,
)


@app.get("/health")
def health():
    return {"status": "ok", "db_configured": bool(SUPABASE_URL)}


@app.post("/trigger")
def trigger_send():
    """Manually trigger the daily send job (for testing)."""
    result = run_daily_send()
    return result
