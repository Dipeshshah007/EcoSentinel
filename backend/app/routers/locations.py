from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/api/locations", tags=["locations"])


@router.get("", response_model=list[schemas.LocationOut])
def list_locations(db: Session = Depends(get_db)):
    return db.query(models.Location).order_by(models.Location.created_at.desc()).all()


@router.post("", response_model=schemas.LocationOut, status_code=201)
def create_location(payload: schemas.LocationCreate, db: Session = Depends(get_db)):
    loc = models.Location(**payload.model_dump())
    db.add(loc)
    db.commit()
    db.refresh(loc)
    return loc


@router.delete("/{location_id}", status_code=204)
def delete_location(location_id: int, db: Session = Depends(get_db)):
    loc = db.query(models.Location).get(location_id)
    if not loc:
        raise HTTPException(404, "Location not found")
    db.delete(loc)
    db.commit()
    return None


@router.patch("/{location_id}/toggle-watch", response_model=schemas.LocationOut)
def toggle_watch(location_id: int, db: Session = Depends(get_db)):
    loc = db.query(models.Location).get(location_id)
    if not loc:
        raise HTTPException(404, "Location not found")
    loc.is_watched = not loc.is_watched
    db.commit()
    db.refresh(loc)
    return loc
