"""
Background scheduler: periodically sweeps every watched location through
the agent pipeline, so risk scores and alerts stay fresh without any
manual trigger — this is what makes the system "real-time monitoring"
rather than an on-demand report tool.
"""
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from app.database import SessionLocal
from app.agents.orchestrator import orchestrator
from app.config import settings

scheduler = AsyncIOScheduler()


async def sweep_job():
    db = SessionLocal()
    try:
        await orchestrator.run_for_all_watched(db)
    finally:
        db.close()


def start_scheduler():
    scheduler.add_job(
        sweep_job,
        "interval",
        minutes=settings.POLL_INTERVAL_MINUTES,
        id="risk_sweep",
        replace_existing=True,
        next_run_time=None,  # first run triggered manually on startup (see main.py)
    )
    scheduler.start()
