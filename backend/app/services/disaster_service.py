"""
Natural-hazard event provider.

- NASA EONET (Earth Observatory Natural Event Tracker): wildfires, storms,
  volcanoes, floods, etc. Completely free, no API key required.
- USGS Earthquake Feed: real-time seismic events. Completely free, no key.

Both are official, public, government/agency data sources — great to name
on a resume ("integrated NASA EONET & USGS public data feeds").
"""
import math
import httpx

EONET_URL = "https://eonet.gsfc.nasa.gov/api/v3/events"
USGS_URL = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_week.geojson"

EARTH_RADIUS_KM = 6371.0
SEARCH_RADIUS_KM = 500  # events within this radius are considered "nearby"


def _haversine_km(lat1, lon1, lat2, lon2) -> float:
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (math.sin(dlat / 2) ** 2
         + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2)
    return 2 * EARTH_RADIUS_KM * math.asin(math.sqrt(a))


async def get_nearby_events(lat: float, lon: float) -> list[dict]:
    """Returns wildfires/storms/volcanoes/floods near the given point."""
    events = []
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            r = await client.get(EONET_URL, params={"status": "open", "limit": 200})
            r.raise_for_status()
            data = r.json()
        for ev in data.get("events", []):
            geometries = ev.get("geometry", [])
            if not geometries:
                continue
            coords = geometries[-1].get("coordinates")
            if not coords or len(coords) < 2:
                continue
            ev_lon, ev_lat = coords[0], coords[1]
            dist = _haversine_km(lat, lon, ev_lat, ev_lon)
            if dist <= SEARCH_RADIUS_KM:
                category = ev.get("categories", [{}])[0].get("title", "Event")
                events.append({
                    "title": ev.get("title"),
                    "category": category,
                    "distance_km": round(dist, 1),
                })
    except Exception:
        pass  # data source unreachable — degrade gracefully, no crash
    return sorted(events, key=lambda e: e["distance_km"])[:10]


async def get_seismic_risk(lat: float, lon: float) -> float | None:
    """Returns the magnitude of the closest significant earthquake this week, if any nearby."""
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            r = await client.get(USGS_URL)
            r.raise_for_status()
            data = r.json()
        best_mag = None
        best_dist = None
        for feat in data.get("features", []):
            coords = feat["geometry"]["coordinates"]
            ev_lon, ev_lat = coords[0], coords[1]
            dist = _haversine_km(lat, lon, ev_lat, ev_lon)
            if dist <= SEARCH_RADIUS_KM and (best_dist is None or dist < best_dist):
                best_dist = dist
                best_mag = feat["properties"]["mag"]
        return best_mag
    except Exception:
        return None
