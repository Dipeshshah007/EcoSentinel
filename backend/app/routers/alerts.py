from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.websocket_manager import ws_manager

router = APIRouter(prefix="/api/alerts", tags=["alerts"])


@router.get("", response_model=list[schemas.AlertOut])
def list_alerts(unacknowledged_only: bool = False, limit: int = 100, db: Session = Depends(get_db)):
    q = db.query(models.Alert).order_by(models.Alert.created_at.desc())
    if unacknowledged_only:
        q = q.filter(models.Alert.acknowledged == False)  # noqa: E712
    return q.limit(limit).all()


@router.patch("/{alert_id}/acknowledge", response_model=schemas.AlertOut)
def acknowledge_alert(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(models.Alert).get(alert_id)
    if not alert:
        raise HTTPException(404, "Alert not found")
    alert.acknowledged = True
    db.commit()
    db.refresh(alert)
    return alert


ws_router = APIRouter()


@ws_router.websocket("/ws/live")
async def live_feed(websocket: WebSocket):
    """Real-time channel: streams risk_update and alert events to the dashboard."""
    await ws_manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()  # keep-alive / ignored client pings
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
