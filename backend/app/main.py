from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import init_db, SessionLocal
from app.routers import locations, risks, alerts
from app.scheduler import start_scheduler, sweep_job


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    _seed_demo_locations()
    start_scheduler()
    yield


def _seed_demo_locations():
    """First-run convenience: seed a few example locations so the dashboard
    isn't empty on first launch. Safe to delete/edit from the UI afterwards."""
    from app import models
    db = SessionLocal()
    try:
        if db.query(models.Location).count() == 0:
            demo = [
                models.Location(name="Los Angeles", country="USA", latitude=34.0522, longitude=-118.2437),
                models.Location(name="Delhi", country="India", latitude=28.6139, longitude=77.2090),
                models.Location(name="Jakarta", country="Indonesia", latitude=-6.2088, longitude=106.8456),
                models.Location(name="Tokyo", country="Japan", latitude=35.6762, longitude=139.6503),
            ]
            db.add_all(demo)
            db.commit()
    finally:
        db.close()


app = FastAPI(
    title="EcoSentinel API",
    description="Agentic AI/ML Environmental Risk Monitoring System",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(locations.router)
app.include_router(risks.router)
app.include_router(alerts.router)
app.include_router(alerts.ws_router)


@app.get("/")
def root():
    return {"status": "ok", "service": "EcoSentinel API", "docs": "/docs"}


@app.get("/api/health")
def health():
    return {"status": "healthy", "llm_provider": settings.LLM_PROVIDER}


@app.post("/api/sweep-now")
async def trigger_sweep_now():
    """Manually trigger an immediate full sweep (useful right after startup/demo)."""
    await sweep_job()
    return {"status": "sweep_triggered"}
