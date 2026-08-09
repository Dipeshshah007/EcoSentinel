# EcoSentinel — System Architecture

## 1. High-level architecture

```mermaid
flowchart TB
    subgraph Client["Frontend — React + Vite + Tailwind"]
        UI[Dashboard / Map / Location Detail / Alerts]
        WS_CLIENT[WebSocket client]
    end

    subgraph API["Backend — FastAPI"]
        REST[REST API<br/>/api/locations /api/risks /api/alerts]
        WS_SERVER[WebSocket endpoint<br/>/ws/live]
        SCHED[APScheduler<br/>periodic sweep every N minutes]
        ORCH[Agent Orchestrator]
    end

    subgraph Agents["Multi-Agent Pipeline (Agentic AI core)"]
        A1[DataCollectorAgent<br/><i>perceive</i>]
        A2[RiskAnalyzerAgent<br/><i>reason</i>]
        A3[AlertAgent<br/><i>act</i>]
    end

    subgraph LLM["Pluggable Reasoning Backend"]
        L1[Groq free tier<br/>Llama 3.3 70B]
        L2[Gemini free tier<br/>1.5 Flash]
        L3[Rule-based engine<br/>zero external dependency]
    end

    subgraph FreeData["Free / No-Key Public Data Sources"]
        D1[Open-Meteo — Weather]
        D2[Open-Meteo Air Quality]
        D3[NASA EONET — wildfires, storms, volcanoes]
        D4[USGS — earthquakes]
        D5[OpenWeatherMap free tier — optional]
        D6[AQICN free token — optional]
    end

    DB[(SQLite / PostgreSQL<br/>Locations · RiskAssessments · Alerts)]

    UI <--> REST
    UI <-.->|real-time push| WS_CLIENT
    WS_CLIENT <-.-> WS_SERVER
    REST --> ORCH
    SCHED --> ORCH
    ORCH --> A1 --> A2 --> A3
    A1 --> D1 & D2 & D3 & D4 & D5 & D6
    A2 --> L1 & L2 & L3
    A3 -->|broadcast| WS_SERVER
    ORCH <--> DB
```

## 2. The agentic pipeline in detail

EcoSentinel is "agentic" in the sense that risk monitoring for each location
runs through three **decoupled, single-responsibility agents** coordinated by
an orchestrator, rather than one big function:

| Agent | Responsibility | Analogy |
|---|---|---|
| `DataCollectorAgent` | Perceives the environment — pulls live weather, air quality, wildfire/storm events, and seismic activity **concurrently** from 4 independent sources | The system's senses |
| `RiskAnalyzerAgent` | Reasons over the collected signals and produces a structured risk score, category breakdown, plain-English explanation, and recommended actions | The system's judgment |
| `AlertAgent` | Decides whether the assessment warrants an alert, drafts it, persists it, and pushes it to every connected dashboard in real time over WebSocket | The system's voice |

The `AgentOrchestrator` runs this pipeline per-location, either **on demand**
(user clicks "Analyze") or **autonomously** on a schedule (APScheduler sweep
every `POLL_INTERVAL_MINUTES`, default 15) — this autonomous, scheduled
re-evaluation loop is what makes it a monitoring *agent system* rather than a
one-shot report generator.

Each agent is a plain Python class with a single `run()` method and no
knowledge of the others — this makes the pipeline easy to explain in an
interview, easy to unit test in isolation, and easy to extend (see
*Future Scope* in the main README) into a branching graph, e.g. with
LangGraph, without restructuring the app.

## 3. Data flow for one assessment

```mermaid
sequenceDiagram
    participant U as User / Scheduler
    participant O as Orchestrator
    participant DC as DataCollectorAgent
    participant Ext as External APIs (parallel)
    participant RA as RiskAnalyzerAgent
    participant LLM as LLM / Rule Engine
    participant AA as AlertAgent
    participant DB as Database
    participant WS as WebSocket clients

    U->>O: run_for_location(location)
    O->>DC: run(lat, lon)
    DC->>Ext: gather() weather + air + events + quakes
    Ext-->>DC: raw signals
    DC-->>O: normalized signal bundle
    O->>RA: run(signals)
    RA->>LLM: analyze_risk(signals)
    LLM-->>RA: {score, level, categories, reasoning, actions}
    RA-->>O: risk assessment
    O->>DB: persist RiskAssessment
    O->>AA: should_alert(level)?
    alt HIGH or CRITICAL
        AA->>DB: persist Alert
        AA->>WS: broadcast alert event
    end
    O->>WS: broadcast risk_update event
```

## 4. Why this design is resilient (and free to run)

- **Every external integration has a free/no-key fallback.** Weather →
  OpenWeatherMap (optional key) or Open-Meteo (no key at all). Air quality →
  AQICN (optional token) or Open-Meteo Air Quality (no key). Disaster events →
  NASA EONET and USGS, both public and keyless. The LLM reasoning step
  defaults to a transparent, deterministic rule-based scorer if no Groq/Gemini
  key is configured — so the whole project runs with **zero signups**, and
  gets smarter the moment you add a free key.
- **Failures are isolated.** Each data source is fetched with
  `asyncio.gather(..., return_exceptions=True)`; one dead API never blocks or
  crashes the pipeline. One location failing during a sweep never stops the
  rest of the sweep.
- **Real-time without infrastructure.** A single WebSocket channel
  (`/ws/live`) broadcasts both `risk_update` and `alert` events to every
  connected browser tab — no message broker required for a portfolio-scale
  deployment.

## 5. Tech stack summary

| Layer | Technology | Why |
|---|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Recharts, React-Leaflet | Fast dev loop, small bundle, industry-standard skills for a resume |
| Backend | FastAPI, SQLAlchemy, Pydantic v2, APScheduler | Async-first, auto-generated OpenAPI docs at `/docs`, type-safe |
| Database | SQLite (dev) → PostgreSQL (prod, same SQLAlchemy code) | Zero-setup locally, trivial upgrade path |
| Real-time | Native WebSockets (FastAPI) | No extra broker needed at this scale |
| AI reasoning | Groq (free) / Gemini (free) / rule-based fallback | Always runnable for $0, upgradeable with a free key |
| External data | Open-Meteo, NASA EONET, USGS, OpenWeatherMap, AQICN | All free tiers or fully public/keyless |
