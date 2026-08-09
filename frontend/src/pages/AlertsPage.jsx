import { useEffect, useState, useCallback } from 'react'
import { Alerts } from '../api/client.js'
import AlertItem from '../components/AlertItem.jsx'

export default function AlertsPage({ lastEvent }) {
  const [alerts, setAlerts] = useState([])
  const [filter, setFilter] = useState('all') // all | unacknowledged

  const load = useCallback(async () => {
    setAlerts(await Alerts.list(filter === 'unacknowledged'))
  }, [filter])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    if (lastEvent?.type === 'alert') load()
  }, [lastEvent, load])

  const acknowledge = async (id) => {
    await Alerts.acknowledge(id)
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a))
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Alert Feed</h1>
          <p className="mt-1 text-sm text-muted">Real-time alerts raised by the Alert Agent when risk crosses HIGH/CRITICAL.</p>
        </div>
        <div className="flex gap-1 rounded-lg border border-line p-1">
          {['all', 'unacknowledged'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize ${filter === f ? 'bg-white/10 text-ink' : 'text-muted'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {alerts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line p-10 text-center text-muted">
            No alerts to show. All clear.
          </div>
        ) : alerts.map(a => (
          <AlertItem key={a.id} alert={a} onAcknowledge={acknowledge} />
        ))}
      </div>
    </div>
  )
}
