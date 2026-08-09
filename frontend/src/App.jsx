import { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { ShieldAlert, X } from 'lucide-react'
import Navbar from './components/Navbar.jsx'
import Dashboard from './pages/Dashboard.jsx'
import LocationDetail from './pages/LocationDetail.jsx'
import AlertsPage from './pages/AlertsPage.jsx'
import { useLiveFeed } from './hooks/useLiveFeed.js'
import { Alerts } from './api/client.js'

export default function App() {
  const { connected, lastEvent } = useLiveFeed()
  const [toast, setToast] = useState(null)
  const [activeAlertCount, setActiveAlertCount] = useState(0)

  useEffect(() => {
    Alerts.list(true).then(a => setActiveAlertCount(a.length)).catch(() => {})
  }, [])

  useEffect(() => {
    if (lastEvent?.type === 'alert') {
      setToast(lastEvent.data)
      setActiveAlertCount(c => c + 1)
      const t = setTimeout(() => setToast(null), 8000)
      return () => clearTimeout(t)
    }
  }, [lastEvent])

  return (
    <div className="min-h-screen">
      <Navbar connected={connected} activeAlertCount={activeAlertCount} />

      {toast && (
        <div className="fixed right-6 top-20 z-50 w-80 animate-[fadeIn_0.2s_ease] rounded-xl border border-critical/40 bg-panel p-4 shadow-glow">
          <div className="flex items-start gap-3">
            <ShieldAlert size={18} className="mt-0.5 shrink-0 text-critical" />
            <div className="flex-1">
              <p className="text-sm font-medium text-ink">{toast.title}</p>
              <p className="mt-1 text-xs text-muted">{toast.message}</p>
            </div>
            <button onClick={() => setToast(null)} className="text-muted hover:text-ink"><X size={14} /></button>
          </div>
        </div>
      )}

      <Routes>
        <Route path="/" element={<Dashboard lastEvent={lastEvent} />} />
        <Route path="/location/:id" element={<LocationDetail />} />
        <Route path="/alerts" element={<AlertsPage lastEvent={lastEvent} />} />
      </Routes>

      <footer className="mx-auto max-w-7xl px-6 py-10 text-center text-[11px] text-muted/60">
        EcoSentinel — Agentic AI Environmental Risk Monitoring · Built with FastAPI, React & free public data sources
      </footer>
    </div>
  )
}
