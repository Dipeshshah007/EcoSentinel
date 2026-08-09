"""
AgentOrchestrator
------------------
The conductor of the multi-agent system. Runs the full agentic pipeline for
a single location:

   DataCollectorAgent  -->  RiskAnalyzerAgent  -->  AlertAgent
   (perceive)                (reason)               (act)

and persists results, then broadcasts the fresh state to any connected
real-time clients. This is intentionally a simple, readable sequential
pipeline (easy to explain in an interview) but each agent is fully
decoupled, so it is trivial to extend into a graph (e.g. LangGraph) with
branching/parallel agents later — noted in the README's future scope.
"""
import json
import datetime as dt
from sqlalchemy.orm import Session

from app.agents.data_collector_agent import DataCollectorAgent
from app.agents.risk_analyzer_agent import RiskAnalyzerAgent
from app.agents.alert_agent import AlertAgent
from app.models import Location, RiskAssessment, Alert
from app.websocket_manager import ws_manager

collector = DataCollectorAgent()
analyzer = RiskAnalyzerAgent()
alert_agent = AlertAgent()


class AgentOrchestrator:
    async def run_for_location(self, db: Session, location: Location) -> RiskAssessment:
        # 1. PERCEIVE
        signals = await collector.run(location.latitude, location.longitude)

        # 2. REASON
        assessment = await analyzer.run(signals)

        # 3. PERSIST
        record = RiskAssessment(
            location_id=location.id,
            temperature_c=signals.get("temperature_c"),
            humidity_pct=signals.get("humidity_pct"),
            wind_speed_ms=signals.get("wind_speed_ms"),
            weather_condition=signals.get("weather_condition"),
            aqi=signals.get("aqi"),
            pm25=signals.get("pm25"),
            nearby_events=signals.get("nearby_events_json"),
            seismic_magnitude=signals.get("seismic_magnitude"),
            overall_risk_score=assessment["overall_risk_score"],
            risk_level=assessment["risk_level"],
            category_scores=json.dumps(assessment["category_scores"]),
            reasoning=assessment["reasoning"],
            recommended_actions=json.dumps(assessment["recommended_actions"]),
        )
        db.add(record)
        db.commit()
        db.refresh(record)

        # 4. ACT (conditionally)
        if alert_agent.should_alert(assessment["risk_level"]):
            payload = alert_agent.build_alert(location.name, assessment)
            alert = Alert(location_id=location.id, **payload)
            db.add(alert)
            db.commit()
            db.refresh(alert)
            await alert_agent.dispatch({
                "id": alert.id,
                "location_id": location.id,
                "location_name": location.name,
                "severity": alert.severity,
                "title": alert.title,
                "message": alert.message,
                "created_at": alert.created_at.isoformat(),
            })

        # 5. Always broadcast the latest risk snapshot for live dashboard updates
        await ws_manager.broadcast({
            "type": "risk_update",
            "data": {
                "location_id": location.id,
                "location_name": location.name,
                "overall_risk_score": assessment["overall_risk_score"],
                "risk_level": assessment["risk_level"],
                "created_at": record.created_at.isoformat(),
            },
        })

        return record

    async def run_for_all_watched(self, db: Session):
        locations = db.query(Location).filter(Location.is_watched == True).all()  # noqa: E712
        results = []
        for loc in locations:
            try:
                results.append(await self.run_for_location(db, loc))
            except Exception as e:
                # One location failing should never take down the whole sweep
                print(f"[Orchestrator] Failed for location {loc.id} ({loc.name}): {e}")
        return results


orchestrator = AgentOrchestrator()
