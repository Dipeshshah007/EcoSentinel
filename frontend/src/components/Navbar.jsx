import { NavLink } from 'react-router-dom'
import { Radar, Bell, LayoutGrid } from 'lucide-react'

export default function Navbar({ connected, activeAlertCount }) {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'bg-white/8 text-ink' : 'text-muted hover:text-ink hover:bg-white/5'
    }`

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-deep/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
        <div className="flex items-center gap-3">
          <div className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-cyan/30 bg-cyan/10">
            <Radar className="h-4.5 w-4.5 text-cyan" size={18} />
          </div>
          <div className="leading-tight">
            <p className="font-display text-[15px] font-semibold tracking-tight">EcoSentinel</p>
            <p className="text-[10px] uppercase tracking-widest text-muted">Risk Monitoring Agent System</p>
          </div>
        </div>

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={linkClass}><LayoutGrid size={15} /> Dashboard</NavLink>
          <NavLink to="/alerts" className={linkClass}><Bell size={15} /> Alerts</NavLink>
        </nav>

        <div className="flex items-center gap-4">
          {activeAlertCount > 0 && (
            <span className="hidden items-center gap-1.5 rounded-full bg-alert/10 px-2.5 py-1 text-[11px] font-mono text-alert sm:flex">
              <Bell size={12} /> {activeAlertCount} active
            </span>
          )}
          <div className="flex items-center gap-1.5 text-[11px] font-mono">
            <span className={`h-1.5 w-1.5 rounded-full ${connected ? 'bg-signal pulse-dot' : 'bg-muted'}`} />
            <span className={connected ? 'text-signal' : 'text-muted'}>{connected ? 'LIVE' : 'OFFLINE'}</span>
          </div>
        </div>
      </div>
    </header>
  )
}
