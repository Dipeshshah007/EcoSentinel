"""
Weather data provider.

Primary: OpenWeatherMap "Current Weather" free tier (60 calls/min free key).
Fallback: Open-Meteo (https://open-meteo.com) — 100% free, NO API key required
at all — used automatically if OPENWEATHER_API_KEY is not set. This means the
project runs with real live weather data even with zero signups.
"""
import httpx
from typing import Optional
from app.config import settings

OWM_URL = "https://api.openweathermap.org/data/2.5/weather"
OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"


async def get_weather(lat: float, lon: float) -> dict:
    if settings.OPENWEATHER_API_KEY:
        try:
            return await _get_from_openweather(lat, lon)
        except Exception:
            pass  # fall through to free no-key provider
    return await _get_from_open_meteo(lat, lon)


async def _get_from_openweather(lat: float, lon: float) -> dict:
    params = {
        "lat": lat, "lon": lon,
        "appid": settings.OPENWEATHER_API_KEY,
        "units": "metric",
    }
    async with httpx.AsyncClient(timeout=10) as client:
        r = await client.get(OWM_URL, params=params)
        r.raise_for_status()
        data = r.json()
    return {
        "temperature_c": data["main"]["temp"],
        "humidity_pct": data["main"]["humidity"],
        "wind_speed_ms": data["wind"]["speed"],
        "condition": data["weather"][0]["main"],
        "source": "openweathermap",
    }


async def _get_from_open_meteo(lat: float, lon: float) -> dict:
    params = {
        "latitude": lat, "longitude": lon,
        "current": "temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code",
    }
    async with httpx.AsyncClient(timeout=10) as client:
        r = await client.get(OPEN_METEO_URL, params=params)
        r.raise_for_status()
        data = r.json()
    cur = data.get("current", {})
    return {
        "temperature_c": cur.get("temperature_2m"),
        "humidity_pct": cur.get("relative_humidity_2m"),
        "wind_speed_ms": cur.get("wind_speed_10m"),
        "condition": _wmo_code_to_text(cur.get("weather_code")),
        "source": "open-meteo",
    }


def _wmo_code_to_text(code: Optional[int]) -> str:
    mapping = {
        0: "Clear", 1: "Mainly Clear", 2: "Partly Cloudy", 3: "Overcast",
        45: "Fog", 48: "Rime Fog", 51: "Light Drizzle", 61: "Rain",
        63: "Moderate Rain", 65: "Heavy Rain", 71: "Snow", 80: "Rain Showers",
        95: "Thunderstorm", 96: "Thunderstorm w/ Hail",
    }
    return mapping.get(code, "Unknown")
