# EcoSentinel — Step-by-Step Setup (VS Code, 100% free tools)

This guide assumes VS Code, which you already use, and uses **only free
software and free API tiers** end to end. Total cost: **$0**.

---

## 0. Prerequisites (all free)

| Tool | Purpose | Install |
|---|---|---|
| Python 3.11+ | Backend runtime | https://www.python.org/downloads/ |
| Node.js 18+ (LTS) | Frontend runtime | https://nodejs.org/ |
| Git | Version control / GitHub | https://git-scm.com/downloads |
| VS Code extensions | DX | Install **Python** (Microsoft), **ES7+ React snippets**, **Tailwind CSS IntelliSense** — all free from the Extensions marketplace |

Verify installs in a VS Code terminal (`` Ctrl+` ``):
```bash
python3 --version
node --version
git --version
```

---

## 1. Get the project into VS Code

```bash
# If you received this as a zip: unzip it, then:
cd ecosentinel
code .          # opens the whole repo in VS Code
```

Open the built-in terminal and split it into two panels — one for `backend`,
one for `frontend` — using the split-terminal icon. You'll run both servers
side by side while developing.

---

## 2. Backend setup

```bash
cd backend
python3 -m venv .venv

# Activate the virtual environment:
source .venv/bin/activate        # macOS / Linux
.venv\Scripts\activate           # Windows (PowerShell: .venv\Scripts\Activate.ps1)

pip install -r requirements.txt
```

### 2.1 Configure environment variables
```bash
cp .env.example .env
```
Open `.env` in VS Code. **You can leave every key blank and the app still
runs fully** (weather/air-quality fall back to Open-Meteo, which needs no
key; AI reasoning falls back to a transparent rule-based engine). To unlock
richer behavior, grab any of these free keys (2 minutes each, no credit card):

- **Groq** (recommended — fast, generous free tier, gives you real LLM
  reasoning): https://console.groq.com/keys → paste into `GROQ_API_KEY`,
  set `LLM_PROVIDER=groq`
- **Google Gemini** (alternative free LLM): https://aistudio.google.com/apikey
  → paste into `GEMINI_API_KEY`, set `LLM_PROVIDER=gemini`
- **OpenWeatherMap** (optional, richer weather data):
  https://home.openweathermap.org/users/sign_up
- **AQICN** (optional, richer air-quality data):
  https://aqicn.org/data-platform/token/

### 2.2 Run the backend
```bash
uvicorn app.main:app --reload --port 8000
```
- API root: http://localhost:8000
- Interactive API docs (auto-generated, try every endpoint from the browser):
  http://localhost:8000/docs
- On first run, the database is created automatically (`ecosentinel.db`,
  SQLite — no separate database server to install) and seeded with 4 demo
  cities (Los Angeles, Delhi, Jakarta, Tokyo).

---

## 3. Frontend setup

Open the second terminal panel:
```bash
cd frontend
npm install
npm run dev
```
- App: http://localhost:5173
- The dev server proxies `/api` and `/ws` to `http://localhost:8000`
  automatically (see `vite.config.js`) — no CORS headaches.

---

## 4. Try it out

1. Open http://localhost:5173 — you'll see the dashboard with 4 seeded cities.
2. Click **"Run agent sweep"** — this triggers the full
   Collect → Analyze → Alert pipeline for every watched location and streams
   live updates back over WebSocket (watch the risk gauges animate).
3. Click into a city card to see its historical risk chart, category
   breakdown radar, recommended actions, and nearby hazard events.
4. Add your own location with the **"Add location to monitor"** form (use
   any latitude/longitude — try your own city).
5. If risk crosses HIGH/CRITICAL, a toast appears top-right and the alert
   shows up on the **Alerts** page — acknowledge it from there.
6. Leave both servers running: APScheduler will automatically re-sweep every
   15 minutes (configurable via `POLL_INTERVAL_MINUTES` in `.env`) so the
   dashboard keeps itself current — this is the "real-time monitoring" loop.

---

## 5. Common issues

| Symptom | Fix |
|---|---|
| `ModuleNotFoundError` on backend start | You forgot to activate the venv — re-run the `source .venv/bin/activate` step |
| Frontend loads but shows no data | Backend isn't running on port 8000, or you changed the port — check the terminal for errors |
| "OFFLINE" badge in navbar never turns green | WebSocket isn't reaching the backend — confirm `uvicorn` terminal shows no errors and you're using `npm run dev` (not `vite build`) |
| Risk scores always show 0 / LOW | Expected if you're on a restricted network — verify normal internet access; Open-Meteo/NASA/USGS need outbound HTTPS to public internet |
| Port already in use | `uvicorn app.main:app --reload --port 8001` (and update `vite.config.js` proxy target to match) |

---

## 6. Pushing to GitHub

```bash
cd ecosentinel
git init
git add .
git commit -m "EcoSentinel: agentic AI environmental risk monitoring system"
git branch -M main
git remote add origin https://github.com/<your-username>/ecosentinel.git
git push -u origin main
```
`.gitignore` files are already set up in both `backend/` and `frontend/` so
your virtual environment, `node_modules`, `.env` secrets, and local SQLite
database are never committed.

**Before pushing**, double-check `.env` is not staged:
```bash
git status   # .env should NOT appear in the list
```

---

## 7. Free deployment (optional, for a live portfolio link)

All free tiers, no credit card required for the basics:

| Component | Free host | Notes |
|---|---|---|
| Backend (FastAPI) | [Render](https://render.com) free web service | Set root dir to `backend`, start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| Frontend (React) | [Vercel](https://vercel.com) or [Netlify](https://netlify.com) | Set root dir to `frontend`, build command `npm run build`, output dir `dist`; set an env var for your deployed API URL and update `src/api/client.js`'s `baseURL` accordingly |
| Database | Render's free PostgreSQL, or keep SQLite for a small demo | Update `DATABASE_URL` in the backend's environment settings |

Having a live link (not just source code) alongside the GitHub repo makes a
noticeably stronger portfolio piece — recruiters can click it immediately.
