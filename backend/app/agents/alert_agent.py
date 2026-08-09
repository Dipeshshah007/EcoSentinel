"""
AlertAgent
----------
The "action" layer. Decides, based on the risk assessment, whether an alert
needs to be raised, at what severity, and drafts a human-readable message.
Also responsible for pushing the alert out over WebSocket in real time.
"""
from app.websocket_manager import ws_manager


class AlertAgent:
    name = "AlertAgent"

    def should_alert(self, risk_level: str) -> bool:
        return risk_level in ("HIGH", "CRITICAL")

    def build_alert(self, location_name: str, assessment: dict) -> dict:
        severity = "CRITICAL" if assessment["risk_level"] == "CRITICAL" else "WARNING"
        title = f"{severity}: {assessment['risk_level']} environmental risk in {location_name}"
        message = assessment.get("reasoning", "Elevated environmental risk detected.")
        return {"severity": severity, "title": title, "message": message}

    async def dispatch(self, alert_payload: dict):
        """Push the alert to all connected real-time dashboard clients."""
        await ws_manager.broadcast({"type": "alert", "data": alert_payload})
