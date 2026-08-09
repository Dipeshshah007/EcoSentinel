# 🛰️ EcoSentinel — Environmental Risk Monitoring Agent System

**An agentic AI/ML full-stack application that continuously monitors air
quality, weather extremes, wildfires/storms, and seismic activity for any
location on Earth — and pushes real-time risk alerts to a live dashboard.**

[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> 📖 Full system design & sequence diagrams: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
> 🚀 Step-by-step local setup (VS Code, all free tools): [`docs/SETUP.md`](docs/SETUP.md)

---

## What is this?

EcoSentinel is a **multi-agent AI system** wrapped in a production-shaped
full-stack app. A `DataCollectorAgent` gathers live environmental signals for
any watched location from four independent public data feeds, a
`RiskAnalyzerAgent` reasons over those signals (via a free-tier LLM or a
transparent rule-based engine) to produce a 0–100 risk score with an
explanation, and an `AlertAgent` decides whether to raise a real-time alert —
all coordinated by an orchestrator that runs on demand or autonomously on a
schedule. It's built to be genuinely generic: point it at a city, a factory
site, a farm, a coastline, or your own neighborhood, and it monitors the same
way.

## Screenshots

*(Add your own screenshots here after running it locally — a dashboard shot,
a location-detail shot, and the alert toast make a strong README banner.)*

```
docs/screenshots/dashboard.png
docs/screenshots/location-detail.png
docs/screenshots/alerts.png
```

---

## 1. What real-time problem does this solve?

Environmental hazards — poor air quality, heatwaves, wildfires, storms, and
earthquakes — are each tracked by *separate*, siloed government or research
tools (a wildfire tracker here, an AQI site there, a seismic feed somewhere
else), none of which combine signals into a single, understandable risk
picture or notify anyone proactively. People, businesses, and local
organizations are left to manually check multiple sources, if they check at
all, and often only learn about compounding risk (e.g. bad air quality *plus*
an approaching storm *plus* a nearby wildfire) after it's already affecting
them. There is no lightweight, open, real-time layer that fuses these signals
per-location and pushes an alert the moment risk crosses a threshold.

## 2. Our solution

EcoSentinel fuses four independent environmental data streams
(weather, air quality, natural-hazard events, seismic activity) per location
through an **agentic pipeline**:

1. **Perceive** — `DataCollectorAgent` pulls all four signals *concurrently*.
2. **Reason** — `RiskAnalyzerAgent` scores overall risk (0–100), breaks it
   down by category, and explains *why* in plain English, using a pluggable
   free-tier LLM (Groq/Gemini) or a fully transparent rule-based fallback.
3. **Act** — `AlertAgent` raises and broadcasts a real-time alert the instant
   risk crosses HIGH/CRITICAL, over WebSocket, to every connected dashboard.
4. **Repeat autonomously** — a scheduler re-runs the pipeline for every
   watched location on an interval, so the system monitors continuously
   without a human triggering each check.

The result is one dashboard, one risk number, one explanation, and one alert
feed — for any location you add.

## 3. Who are the end users?

- **Individuals & families** in wildfire-, storm-, or air-quality-prone areas
  who want one glance at whether it's safe to go outside today.
- **Small businesses & event organizers** (construction sites, farms,
  outdoor venues, logistics/delivery fleets) who need to decide whether
  conditions are safe to operate.
- **Local governments, NGOs & community groups** who want a lightweight,
  self-hostable early-warning layer without buying enterprise environmental
  software.
- **Students, researchers & hobbyist meteorologists** exploring environmental
  data fusion and agentic AI system design.
- **Recruiters / hiring managers** (the immediate audience for this repo!)
  evaluating full-stack + applied-AI engineering ability.

## 4. How scalable is it?

The current implementation is intentionally simple to run for $0, but every
design choice has a clear scale-up path:

| Concern | Current (portfolio scale) | Scale-up path |
|---|---|---|
| Data collection | Sequential per-location sweep, async/concurrent per-location | Fan out sweeps across a task queue (Celery/RQ) or serverless functions, one job per location |
| Database | SQLite file | Swap `DATABASE_URL` to PostgreSQL — zero code changes (SQLAlchemy) |
| Real-time delivery | In-process WebSocket manager (single server) | Redis pub/sub or a managed service (Pusher/Ably) to fan out across multiple backend instances |
| AI reasoning | One LLM call per assessment | Batch requests, cache repeated regional assessments, or self-host an open model (e.g. via Ollama) once volume justifies it |
| Locations monitored | Handful, demoed with 4 cities | Data layer and agent pipeline are already location-agnostic and async — horizontal scaling is a matter of infrastructure, not redesign |

Because each agent is stateless and takes `(lat, lon)` in, structured JSON
out, the pipeline is naturally parallelizable — this is one of the strongest
"scale it up" talking points for an interview.

## 5. Is it cost-effective? What's the future scope?

**Cost today: $0.** Every default path — weather (Open-Meteo), air quality
(Open-Meteo Air Quality), hazard events (NASA EONET), seismic data (USGS),
and AI reasoning (rule-based engine, or Groq/Gemini free tiers) — runs on
free, keyless, or free-signup services. Hosting is also free-tier friendly
(Render + Vercel/Netlify, see [`docs/SETUP.md`](docs/SETUP.md#7-free-deployment-optional-for-a-live-portfolio-link)).

**Future scope:**
- **Push notifications** via email/SMS (free tiers: Resend, Twilio trial) in
  addition to the in-app WebSocket feed.
- **Graph-based agent orchestration** (e.g. LangGraph) to allow branching —
  e.g. a `DeepInvestigationAgent` that triggers only when initial risk is
  borderline, instead of a fixed linear pipeline.
- **User accounts & personalized watchlists**, with per-user alert thresholds.
- **Historical trend forecasting** — a lightweight ML model (e.g. Prophet or
  a simple LSTM) trained on each location's own history to predict risk
  24–48 hours ahead, not just report current conditions.
- **Mobile app / PWA** wrapper for push notifications on the go.
- **Community reporting** — let users flag ground-truth conditions (smoke
  smell, flooding) to enrich the signal beyond official feeds.
- **Multi-tenant / org mode** — teams monitoring multiple sites (e.g. a
  logistics company's warehouses) with role-based alert routing.

---

## Tech stack

**Backend:** FastAPI · SQLAlchemy · Pydantic v2 · APScheduler · WebSockets · httpx
**Frontend:** React 18 · Vite · Tailwind CSS · Recharts · React-Leaflet · Axios
**AI/Agents:** Custom multi-agent pipeline (perceive → reason → act) · Groq (free) / Gemini (free) / deterministic rule-based fallback
**Data sources:** Open-Meteo, NASA EONET, USGS Earthquake Feed (all free/keyless), OpenWeatherMap & AQICN (optional free-tier upgrades)
**Database:** SQLite (dev) → PostgreSQL (prod-ready via same SQLAlchemy models)

## Project structure

```
ecosentinel/
├── backend/
│   ├── app/
│   │   ├── agents/            # DataCollectorAgent, RiskAnalyzerAgent, AlertAgent, Orchestrator
│   │   ├── services/           # weather, air quality, disaster, LLM providers
│   │   ├── routers/            # locations, risks, alerts REST + WebSocket endpoints
│   │   ├── models.py            # SQLAlchemy models
│   │   ├── schemas.py           # Pydantic schemas
│   │   ├── config.py            # env-driven settings, all optional
│   │   ├── scheduler.py         # autonomous periodic sweep
│   │   └── main.py              # FastAPI app entrypoint
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/          # RiskGauge, RiskMap, LocationCard, AlertItem, Navbar...
│   │   ├── pages/                # Dashboard, LocationDetail, AlertsPage
│   │   ├── hooks/useLiveFeed.js  # WebSocket hook
│   │   └── api/client.js         # REST client
│   └── package.json
├── docs/
│   ├── ARCHITECTURE.md          # diagrams + design rationale
│   └── SETUP.md                  # step-by-step VS Code setup (free tools)
└── README.md
```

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
Then open http://localhost:5173. Full walkthrough with screenshots-worth of
detail: [`docs/SETUP.md`](docs/SETUP.md).

## License

MIT — see [`LICENSE`](LICENSE). Free to use, fork, and extend for your own
portfolio.
