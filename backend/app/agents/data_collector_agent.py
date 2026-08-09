"""
DataCollectorAgent
-------------------
Responsible for gathering raw environmental signals about a location from
multiple independent public data sources IN PARALLEL. This is the
"perception" layer of the agent system — it doesn't reason about risk,
it only observes the environment.
"""
import asyncio
import json
from app.services import weather_service, air_quality_service, disaster_service


class DataCollectorAgent:
    name = "DataCollectorAgent"

    async def run(self, lat: float, lon: float) -> dict:
        weather, air, events, quake = await asyncio.gather(
            weather_service.get_weather(lat, lon),
            air_quality_service.get_air_quality(lat, lon),
            disaster_service.get_nearby_events(lat, lon),
            disaster_service.get_seismic_risk(lat, lon),
            return_exceptions=True,
        )

        weather = weather if isinstance(weather, dict) else {}
        air = air if isinstance(air, dict) else {}
        events = events if isinstance(events, list) else []
        quake = quake if not isinstance(quake, Exception) else None

        return {
            "temperature_c": weather.get("temperature_c"),
            "humidity_pct": weather.get("humidity_pct"),
            "wind_speed_ms": weather.get("wind_speed_ms"),
            "weather_condition": weather.get("condition"),
            "aqi": air.get("aqi"),
            "pm25": air.get("pm25"),
            "nearby_events": events,
            "nearby_events_json": json.dumps(events),
            "seismic_magnitude": quake,
        }
