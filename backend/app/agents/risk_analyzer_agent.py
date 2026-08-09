"""
RiskAnalyzerAgent
------------------
The "reasoning" layer. Takes raw signals from DataCollectorAgent and produces
a structured risk assessment, delegating the actual scoring to the pluggable
LLM service (Groq / Gemini / rule-based fallback).
"""
from app.services.llm_service import analyze_risk


class RiskAnalyzerAgent:
    name = "RiskAnalyzerAgent"

    async def run(self, signals: dict) -> dict:
        payload = {
            "temperature_c": signals.get("temperature_c"),
            "humidity_pct": signals.get("humidity_pct"),
            "wind_speed_ms": signals.get("wind_speed_ms"),
            "weather_condition": signals.get("weather_condition"),
            "aqi": signals.get("aqi"),
            "pm25": signals.get("pm25"),
            "nearby_events": signals.get("nearby_events", []),
            "seismic_magnitude": signals.get("seismic_magnitude"),
        }
        result = await analyze_risk(payload)
        return result
