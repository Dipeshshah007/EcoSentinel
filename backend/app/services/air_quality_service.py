"""
Air quality provider.

Primary: AQICN (World Air Quality Index) free token.
Fallback: Open-Meteo Air Quality API — free, NO key required.
"""
import httpx
from app.config import settings

AQICN_URL = "https://api.waqi.info/feed/geo:{lat};{lon}/"
OPEN_METEO_AQ_URL = "https://air-quality-api.open-meteo.com/v1/air-quality"


async def get_air_quality(lat: float, lon: float) -> dict:
    if settings.AQICN_API_KEY:
        try:
            return await _get_from_aqicn(lat, lon)
        except Exception:
            pass
    return await _get_from_open_meteo(lat, lon)


async def _get_from_aqicn(lat: float, lon: float) -> dict:
    url = AQICN_URL.format(lat=lat, lon=lon)
    async with httpx.AsyncClient(timeout=10) as client:
        r = await client.get(url, params={"token": settings.AQICN_API_KEY})
        r.raise_for_status()
        data = r.json()
    if data.get("status") != "ok":
        raise ValueError("AQICN returned non-ok status")
    d = data["data"]
    return {
        "aqi": d.get("aqi"),
        "pm25": (d.get("iaqi", {}).get("pm25") or {}).get("v"),
        "source": "aqicn",
    }


async def _get_from_open_meteo(lat: float, lon: float) -> dict:
    params = {"latitude": lat, "longitude": lon, "current": "pm2_5,us_aqi"}
    async with httpx.AsyncClient(timeout=10) as client:
        r = await client.get(OPEN_METEO_AQ_URL, params=params)
        r.raise_for_status()
        data = r.json()
    cur = data.get("current", {})
    return {
        "aqi": cur.get("us_aqi"),
        "pm25": cur.get("pm2_5"),
        "source": "open-meteo-aq",
    }
