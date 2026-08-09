import { formatDistanceToNow } from 'date-fns'
import { AlertTriangle, ShieldAlert, Check } from 'lucide-react'

export default function AlertItem({ alert, onAcknowledge }) {
  const critical = alert.severity === 'CRITICAL'
  const Icon = critical ? ShieldAlert : AlertTriangle

  return (
    <div className={`flex items-start gap-3 rounded-xl border p-4 ${
      alert.acknowledged ? 'border-line bg-panel/50 opacity-60' : critical ? 'border-critical/40 bg-critical/5' : 'border-caution/30 bg-caution/5'
    }`}>
      <Icon size={18} className={critical ? 'mt-0.5 text-critical' : 'mt-0.5 text-caution'} />
      <div className="flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-ink">{alert.title}</p>
          <span className="shrink-0 font-mono text-[10px] text-muted">
            {formatDistanceToNow(new Date(alert.created_at), { addSuffix: true })}
          </span>
        </div>
        <p className="mt-1 text-[13px] leading-relaxed text-muted">{alert.message}</p>
      </div>
      {!alert.acknowledged && (
        <button
          onClick={() => onAcknowledge(alert.id)}
          title="Acknowledge"
          className="shrink-0 rounded-lg border border-line p-1.5 text-muted hover:border-signal/40 hover:text-signal"
        >
          <Check size={14} />
        </button>
      )}
    </div>
  )
}
