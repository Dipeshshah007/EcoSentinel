# 🛰️ EcoSentinel — Environmental Risk Monitoring Agent System

**An agentic AI/ML full-stack application that continuously monitors air
quality, weather extremes, wildfires/storms, and seismic activity for any
location on Earth and pushes real-time risk alerts to a live dashboard.**

## 1. What real-time problem does this solve?

Environmental hazards poor air quality, heatwaves, wildfires, storms, and
earthquakes are each tracked by *separate*, siloed government or research
tools (a wildfire tracker here, an AQI site there, a seismic feed somewhere
else), none of which combine signals into a single, understandable risk
picture or notify anyone proactively. People, businesses, and local
organizations are left to manually check multiple sources, if they check at
all, and often only learn about compounding risk (e.g. bad air quality *plus*
an approaching storm *plus* a nearby wildfire) after it's already affecting
them. There is no lightweight, open, real-time layer that fuses these signals
per-location and pushes an alert the moment risk crosses a threshold.

## 2. My solution

EcoSentinel fuses four independent environmental data streams
(weather, air quality, natural-hazard events, seismic activity) per location
through an **agentic pipeline**:

1. **Perceive** — `DataCollectorAgent` pulls all four signals *concurrently*.
2. **Reason** — `RiskAnalyzerAgent` scores overall risk (0–100), breaks it
   down by category, and explains *why* in plain English, using a pluggable
   LLM  or a fully transparent rule-based fallback.
3. **Act** — `AlertAgent` raises and broadcasts a real-time alert the instant
   risk crosses HIGH/CRITICAL, over WebSocket, to every connected dashboard.
4. **Repeat autonomously** — a scheduler re-runs the pipeline for every
   watched location on an interval, so the system monitors continuously
   without a human triggering each check.

The result is one dashboard, one risk number, one explanation, and one alert
feed for any location you add.

## Tech stack

**Backend:** FastAPI · SQLAlchemy · Pydantic v2 · APScheduler · WebSockets · httpx
**Frontend:** React 18 · Vite · Tailwind CSS · Recharts · React-Leaflet · Axios
**AI/Agents:** Custom multi-agent pipeline (perceive → reason → act) · Groq / Gemini / deterministic rule-based fallback
**Data sources:** Open-Meteo, NASA EONET, USGS Earthquake Feed, OpenWeatherMap & AQICN 
**Database:** SQLite (dev) → PostgreSQL (prod-ready via same SQLAlchemy models)

## Quickstart

```bash
# Backend
cd backend && python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000

# Frontend (new terminal)
cd frontend && npm install && npm run dev
```



