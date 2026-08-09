"""
Pluggable LLM "reasoning brain" for the RiskAnalyzerAgent.

Three interchangeable backends, selected via LLM_PROVIDER in .env:
  - "groq"       -> Groq free tier (Llama 3.1 / 3.3), extremely fast, free.
  - "gemini"     -> Google Gemini free tier (AI Studio API key).
  - "rule_based" -> No external AI API at all. A transparent, deterministic
                    scoring model. This is the DEFAULT so the project runs
                    end-to-end with zero signups. Great fallback / offline mode.

All three return the exact same JSON contract, so the rest of the app
(and the frontend) never needs to know which one produced it.
"""
import json
import httpx
from app.config import settings

SYSTEM_PROMPT = """You are EcoSentinel's Risk Analyzer Agent, an expert environmental
risk assessor. Given raw sensor/environmental signals for a location, you must
output STRICT JSON (no markdown, no prose outside JSON) with this exact shape:

{
  "overall_risk_score": <float 0-100>,
  "risk_level": "LOW" | "MODERATE" | "HIGH" | "CRITICAL",
  "category_scores": {"air_quality": <0-100>, "weather": <0-100>, "disaster": <0-100>, "seismic": <0-100>},
  "reasoning": "<2-4 sentence plain-English explanation citing the specific signals>",
  "recommended_actions": ["<actionable recommendation>", "..."]
}

Scoring guide: 0-24 LOW, 25-49 MODERATE, 50-74 HIGH, 75-100 CRITICAL.
Weigh AQI/PM2.5, extreme temperature/wind, proximity to wildfires/storms/floods,
and earthquake magnitude. Be concise, specific, and never include text outside the JSON object.
"""


def _build_user_prompt(signals: dict) -> str:
    return f"Environmental signals for the location:\n{json.dumps(signals, indent=2)}\n\nRespond with the JSON object only."


async def analyze_risk(signals: dict) -> dict:
    provider = settings.LLM_PROVIDER.lower()
    try:
        if provider == "groq" and settings.GROQ_API_KEY:
            return await _analyze_with_groq(signals)
        if provider == "gemini" and settings.GEMINI_API_KEY:
            return await _analyze_with_gemini(signals)
    except Exception:
        pass  # any API failure -> safe deterministic fallback
    return _analyze_rule_based(signals)


async def _analyze_with_groq(signals: dict) -> dict:
    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {"Authorization": f"Bearer {settings.GROQ_API_KEY}"}
    payload = {
        "model": "llama-3.3-70b-versatile",
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": _build_user_prompt(signals)},
        ],
        "temperature": 0.2,
        "response_format": {"type": "json_object"},
    }
    async with httpx.AsyncClient(timeout=20) as client:
        r = await client.post(url, headers=headers, json=payload)
        r.raise_for_status()
        content = r.json()["choices"][0]["message"]["content"]
    return json.loads(content)


async def _analyze_with_gemini(signals: dict) -> dict:
    url = (f"https://generativelanguage.googleapis.com/v1beta/models/"
           f"gemini-1.5-flash:generateContent?key={settings.GEMINI_API_KEY}")
    payload = {
        "contents": [{"parts": [{"text": SYSTEM_PROMPT + "\n\n" + _build_user_prompt(signals)}]}],
        "generationConfig": {"temperature": 0.2, "responseMimeType": "application/json"},
    }
    async with httpx.AsyncClient(timeout=20) as client:
        r = await client.post(url, json=payload)
        r.raise_for_status()
        content = r.json()["candidates"][0]["content"]["parts"][0]["text"]
    return json.loads(content)


def _analyze_rule_based(signals: dict) -> dict:
    """
    Deterministic, fully transparent scoring model — no external AI call.
    Mirrors the same weighting an LLM is instructed to use, so behavior is
    consistent whichever backend is active.
    """
    aqi = signals.get("aqi") or 0
    pm25 = signals.get("pm25") or 0
    wind = signals.get("wind_speed_ms") or 0
    temp = signals.get("temperature_c")
    events = signals.get("nearby_events") or []
    quake_mag = signals.get("seismic_magnitude")

    air_score = min(100, max(aqi, pm25 * 2))
    weather_score = min(100, wind * 6 + (max(0, (temp - 35)) * 4 if temp else 0)
                         + (max(0, (5 - temp)) * 3 if temp is not None and temp < 5 else 0))
    disaster_score = min(100, sum(max(0, 40 - e.get("distance_km", 500) / 10) for e in events))
    seismic_score = min(100, (quake_mag or 0) * 14)

    overall = round(0.30 * air_score + 0.25 * weather_score + 0.25 * disaster_score + 0.20 * seismic_score, 1)
    overall = max(0.0, min(100.0, overall))

    if overall >= 75:
        level = "CRITICAL"
    elif overall >= 50:
        level = "HIGH"
    elif overall >= 25:
        level = "MODERATE"
    else:
        level = "LOW"

    reasons = []
    if aqi:
        reasons.append(f"AQI is {aqi}")
    if pm25:
        reasons.append(f"PM2.5 at {pm25} µg/m³")
    if wind and wind > 10:
        reasons.append(f"strong winds of {wind} m/s")
    if temp is not None and (temp > 35 or temp < 5):
        reasons.append(f"extreme temperature of {temp}°C")
    if events:
        reasons.append(f"{len(events)} nearby hazard event(s) incl. {events[0]['title']}")
    if quake_mag:
        reasons.append(f"a magnitude {quake_mag} earthquake in the region")
    reasoning = ("Risk assessed as " + level + " based on: " + "; ".join(reasons) + "."
                 if reasons else f"Risk assessed as {level}; no significant hazard signals detected.")

    actions = []
    if air_score >= 50:
        actions.append("Sensitive groups should limit outdoor exposure; consider air filtration indoors.")
    if weather_score >= 50:
        actions.append("Monitor local weather advisories; secure loose outdoor items if winds are high.")
    if disaster_score >= 40:
        actions.append("Review evacuation routes and stay updated on official hazard bulletins.")
    if seismic_score >= 40:
        actions.append("Review earthquake safety procedures and check structural preparedness.")
    if not actions:
        actions.append("No immediate action required — continue routine monitoring.")

    return {
        "overall_risk_score": overall,
        "risk_level": level,
        "category_scores": {
            "air_quality": round(air_score, 1),
            "weather": round(weather_score, 1),
            "disaster": round(disaster_score, 1),
            "seismic": round(seismic_score, 1),
        },
        "reasoning": reasoning,
        "recommended_actions": actions,
    }
