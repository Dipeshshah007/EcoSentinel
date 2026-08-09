import { useEffect, useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, RefreshCw } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts'
import { Locations, Risks } from '../api/client.js'
import RiskGauge from '../components/RiskGauge.jsx'
import RiskBadge from '../components/RiskBadge.jsx'

export default function LocationDetail() {
  const { id } = useParams()
  const [location, setLocation] = useState(null)
  const [history, setHistory] = useState([])
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const locs = await Locations.list()
    setLocation(locs.find(l => String(l.id) === id) || null)
    const h = await Risks.history(id, 30).catch(() => [])
    setHistory(h.slice().reverse())
  }, [id])

  useEffect(() => { load() }, [load])

  const analyze = async () => {
    setBusy(true)
    try { await Risks.analyze(id); await load() } finally { setBusy(false) }
  }

  const latest = history[history.length - 1]
  const chartData = history.map(h => ({
    time: new Date(h.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    score: h.overall_risk_score,
  }))
  const categories = latest?.category_scores ? JSON.parse(latest.category_scores) : null
  const radarData = categories ? Object.entries(categories).map(([k, v]) => ({
    category: k.replace('_', ' '), value: v,
  })) : []
  const actions = latest?.recommended_actions ? JSON.parse(latest.recommended_actions) : []
  const events = latest?.nearby_events ? JSON.parse(latest.nearby_events) : []

  if (!location) return <div className="mx-auto max-w-4xl px-6 py-10 text-muted">Loading…</div>

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft size={14} /> Back to dashboard
      </Link>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-muted">{location.country}</p>
          <h1 className="font-display text-3xl font-semibold text-ink">{location.name}</h1>
          <p className="mt-1 font-mono text-xs text-muted">{location.latitude}°, {location.longitude}°</p>
        </div>
        <div className="flex items-center gap-4">
          {latest && <RiskBadge level={latest.risk_level} />}
          <RiskGauge score={latest?.overall_risk_score ?? 0} level={latest?.risk_level ?? 'LOW'} size={90} />
          <button onClick={analyze} disabled={busy}
            className="flex items-center gap-2 rounded-xl border border-cyan/30 bg-cyan/10 px-4 py-2.5 text-sm font-medium text-cyan hover:bg-cyan/20 disabled:opacity-50">
            <RefreshCw size={15} className={busy ? 'animate-spin' : ''} /> {busy ? 'Analyzing…' : 'Analyze now'}
          </button>
        </div>
      </div>

      {latest?.reasoning && (
        <div className="mb-8 rounded-2xl border border-line bg-panel p-5">
          <p className="mb-1 text-[11px] uppercase tracking-wide text-muted">Agent assessment</p>
          <p className="text-sm leading-relaxed text-ink">{latest.reasoning}</p>
        </div>
      )}

      <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-panel p-5">
          <p className="mb-4 text-[11px] uppercase tracking-wide text-muted">Risk index — history</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="time" stroke="#7E97A0" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} stroke="#7E97A0" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: '#0F2029', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
              <Line type="monotone" dataKey="score" stroke="#4FD2E8" strokeWidth={2} dot={{ r: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-line bg-panel p-5">
          <p className="mb-4 text-[11px] uppercase tracking-wide text-muted">Risk by category</p>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="category" stroke="#7E97A0" fontSize={11} />
              <Radar dataKey="value" stroke="#39D98A" fill="#39D98A" fillOpacity={0.3} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-panel p-5">
          <p className="mb-3 text-[11px] uppercase tracking-wide text-muted">Recommended actions</p>
          <ul className="space-y-2 text-sm text-ink">
            {actions.length ? actions.map((a, i) => (
              <li key={i} className="flex gap-2"><span className="text-signal">›</span>{a}</li>
            )) : <li className="text-muted">No assessment yet.</li>}
          </ul>
        </div>
        <div className="rounded-2xl border border-line bg-panel p-5">
          <p className="mb-3 text-[11px] uppercase tracking-wide text-muted">Nearby hazard events</p>
          <ul className="space-y-2 text-sm text-ink">
            {events.length ? events.map((e, i) => (
              <li key={i} className="flex justify-between border-b border-line/60 pb-1.5 last:border-0">
                <span>{e.title} <span className="text-muted">({e.category})</span></span>
                <span className="font-mono text-xs text-muted">{e.distance_km} km</span>
              </li>
            )) : <li className="text-muted">No hazard events detected nearby.</li>}
          </ul>
        </div>
      </div>
    </div>
  )
}
