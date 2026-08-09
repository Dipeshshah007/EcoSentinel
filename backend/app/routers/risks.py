from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.agents.orchestrator import orchestrator

router = APIRouter(prefix="/api/risks", tags=["risks"])


@router.post("/analyze/{location_id}", response_model=schemas.RiskAssessmentOut)
async def analyze_location(location_id: int, db: Session = Depends(get_db)):
    """Manually trigger the full agent pipeline (collect -> analyze -> alert) for one location."""
    loc = db.query(models.Location).get(location_id)
    if not loc:
        raise HTTPException(404, "Location not found")
    record = await orchestrator.run_for_location(db, loc)
    return record


@router.post("/analyze-all", response_model=list[schemas.RiskAssessmentOut])
async def analyze_all(db: Session = Depends(get_db)):
    """Manually trigger a full sweep across every watched location."""
    return await orchestrator.run_for_all_watched(db)


@router.get("/location/{location_id}", response_model=list[schemas.RiskAssessmentOut])
def history_for_location(location_id: int, limit: int = 50, db: Session = Depends(get_db)):
    return (
        db.query(models.RiskAssessment)
        .filter(models.RiskAssessment.location_id == location_id)
        .order_by(models.RiskAssessment.created_at.desc())
        .limit(limit)
        .all()
    )


@router.get("/location/{location_id}/latest", response_model=schemas.RiskAssessmentOut)
def latest_for_location(location_id: int, db: Session = Depends(get_db)):
    record = (
        db.query(models.RiskAssessment)
        .filter(models.RiskAssessment.location_id == location_id)
        .order_by(models.RiskAssessment.created_at.desc())
        .first()
    )
    if not record:
        raise HTTPException(404, "No assessment yet — run analyze first")
    return record


@router.get("/summary", response_model=schemas.DashboardSummary)
def dashboard_summary(db: Session = Depends(get_db)):
    from sqlalchemy import func

    total_locations = db.query(models.Location).count()
    active_alerts = db.query(models.Alert).filter(models.Alert.acknowledged == False).count()  # noqa: E712

    latest_per_location = {}
    for row in (
        db.query(models.RiskAssessment)
        .order_by(models.RiskAssessment.location_id, models.RiskAssessment.created_at.desc())
        .all()
    ):
        if row.location_id not in latest_per_location:
            latest_per_location[row.location_id] = row

    scores = [r.overall_risk_score for r in latest_per_location.values()]
    high_risk = len([s for s in scores if s >= 50])
    avg = round(sum(scores) / len(scores), 1) if scores else 0.0
    last_updated = max((r.created_at for r in latest_per_location.values()), default=None)

    return schemas.DashboardSummary(
        total_locations=total_locations,
        active_alerts=active_alerts,
        high_risk_locations=high_risk,
        average_risk_score=avg,
        last_updated=last_updated,
    )
