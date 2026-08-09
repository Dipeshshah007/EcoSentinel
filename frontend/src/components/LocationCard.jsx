import { useState } from 'react'
import { Link } from 'react-router-dom'
import { RefreshCw, Eye, EyeOff, Trash2, MapPin } from 'lucide-react'
import RiskGauge from './RiskGauge.jsx'
import RiskBadge from './RiskBadge.jsx'

export default function LocationCard({ location, assessment, onAnalyze, onToggleWatch, onDelete }) {
  const [busy, setBusy] = useState(false)

  const handleAnalyze = async (e) => {
    e.preventDefault()
    setBusy(true)
    try { await onAnalyze(location.id) } finally { setBusy(false) }
  }

  return (
    <Link
      to={`/location/${location.id}`}
      className={`group relative flex flex-col gap-4 rounded-2xl border border-line bg-panel p-5 transition-all hover:border-cyan/30 hover:bg-panel-raised ${assessment ? `ring-risk-${assessment.risk_level}` : ''}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-muted">
            <MapPin size={12} />
            <span className="text-[11px] uppercase tracking-wide">{location.country || '—'}</span>
          </div>
          <h3 className="font-display text-lg font-semibold text-ink">{location.name}</h3>
          <p className="mt-0.5 font-mono text-[11px] text-muted">
            {location.latitude.toFixed(2)}°, {location.longitude.toFixed(2)}°
          </p>
        </div>
        <RiskGauge score={assessment?.overall_risk_score ?? 0} level={assessment?.risk_level ?? 'LOW'} size={72} />
      </div>

      <div className="flex items-center justify-between">
        {assessment ? <RiskBadge level={assessment.risk_level} /> : (
          <span className="text-[11px] font-mono text-muted">not yet assessed</span>
        )}
        {!location.is_watched && (
          <span className="text-[10px] uppercase tracking-wide text-muted">paused</span>
        )}
      </div>

      {assessment?.reasoning && (
        <p className="line-clamp-2 text-[13px] leading-relaxed text-muted">{assessment.reasoning}</p>
      )}

      <div className="mt-auto flex items-center gap-2 pt-1 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          onClick={handleAnalyze}
          disabled={busy}
          className="flex items-center gap-1.5 rounded-lg border border-cyan/25 bg-cyan/10 px-2.5 py-1.5 text-[11px] font-medium text-cyan hover:bg-cyan/20 disabled:opacity-50"
        >
          <RefreshCw size={12} className={busy ? 'animate-spin' : ''} /> {busy ? 'Analyzing…' : 'Re-analyze'}
        </button>
        <button
          onClick={(e) => { e.preventDefault(); onToggleWatch(location.id) }}
          className="flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[11px] text-muted hover:text-ink"
        >
          {location.is_watched ? <Eye size={12} /> : <EyeOff size={12} />}
          {location.is_watched ? 'Watching' : 'Paused'}
        </button>
        <button
          onClick={(e) => { e.preventDefault(); onDelete(location.id) }}
          className="ml-auto rounded-lg border border-line p-1.5 text-muted hover:border-alert/40 hover:text-alert"
        >
          <Trash2 size={12} />
        </button>
      </div>
    </Link>
  )
}
