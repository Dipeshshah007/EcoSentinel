import { useEffect, useState, useCallback } from 'react'
import { Gauge, MapPinned, BellRing, Activity, RefreshCw } from 'lucide-react'
import { Locations, Risks } from '../api/client.js'
import StatCard from '../components/StatCard.jsx'
import LocationCard from '../components/LocationCard.jsx'
import RiskMap from '../components/RiskMap.jsx'
import AddLocationForm from '../components/AddLocationForm.jsx'

export default function Dashboard({ lastEvent }) {
  const [locations, setLocations] = useState([])
  const [assessments, setAssessments] = useState({}) // { [locationId]: latestAssessment }
  const [summary, setSummary] = useState(null)
  const [sweeping, setSweeping] = useState(false)
  const [loading, setLoading] = useState(true)

  const loadAll = useCallback(async () => {
    const locs = await Locations.list()
    setLocations(locs)
    const results = await Promise.all(
      locs.map(l => Risks.latest(l.id).catch(() => null))
    )
    const map = {}
    locs.forEach((l, i) => { if (results[i]) map[l.id] = results[i] })
    setAssessments(map)
    setSummary(await Risks.summary().catch(() => null))
    setLoading(false)
  }, [])

  useEffect(() => { loadAll() }, [loadAll])

  // React to live WebSocket events for real-time updates without polling
  useEffect(() => {
    if (!lastEvent) return
    if (lastEvent.type === 'risk_update') {
      Risks.latest(lastEvent.data.location_id).then(a => {
        setAssessments(prev => ({ ...prev, [lastEvent.data.location_id]: a }))
      }).catch(() => {})
      Risks.summary().then(setSummary).catch(() => {})
    }
  }, [lastEvent])

  const analyzeOne = async (id) => {
    const result = await Risks.analyze(id)
    setAssessments(prev => ({ ...prev, [id]: result }))
    setSummary(await Risks.summary().catch(() => null))
  }

  const analyzeAll = async () => {
    setSweeping(true)
    try {
      await Risks.analyzeAll()
      await loadAll()
    } finally {
      setSweeping(false)
    }
  }

  const addLocation = async (payload) => {
    const created = await Locations.create(payload)
    setLocations(prev => [created, ...prev])
  }

  const toggleWatch = async (id) => {
    const updated = await Locations.toggleWatch(id)
    setLocations(prev => prev.map(l => l.id === id ? updated : l))
  }

  const deleteLocation = async (id) => {
    await Locations.remove(id)
    setLocations(prev => prev.filter(l => l.id !== id))
    setAssessments(prev => { const c = { ...prev }; delete c[id]; return c })
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Monitoring Dashboard</h1>
          <p className="mt-1 text-sm text-muted">Live environmental risk across all watched locations.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={analyzeAll}
            disabled={sweeping}
            className="flex items-center gap-2 rounded-xl border border-signal/30 bg-signal/10 px-4 py-2.5 text-sm font-medium text-signal hover:bg-signal/20 disabled:opacity-50"
          >
            <RefreshCw size={15} className={sweeping ? 'animate-spin' : ''} />
            {sweeping ? 'Running agent sweep…' : 'Run agent sweep'}
          </button>
          <AddLocationForm onAdd={addLocation} />
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Watched locations" value={summary?.total_locations ?? '—'} icon={MapPinned} tone="cyan" />
        <StatCard label="Active alerts" value={summary?.active_alerts ?? '—'} icon={BellRing} tone="alert" />
        <StatCard label="High-risk sites" value={summary?.high_risk_locations ?? '—'} icon={Gauge} tone="caution" />
        <StatCard label="Avg. risk index" value={summary?.average_risk_score ?? '—'} icon={Activity} tone="signal" />
      </div>

      <div className="mb-8">
        <RiskMap locations={locations} assessmentsByLocation={assessments} />
      </div>

      {loading ? (
        <p className="text-sm text-muted">Loading monitored locations…</p>
      ) : locations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line p-10 text-center text-muted">
          No locations yet — add one above to start monitoring.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {locations.map(loc => (
            <LocationCard
              key={loc.id}
              location={loc}
              assessment={assessments[loc.id]}
              onAnalyze={analyzeOne}
              onToggleWatch={toggleWatch}
              onDelete={deleteLocation}
            />
          ))}
        </div>
      )}
    </div>
  )
}
