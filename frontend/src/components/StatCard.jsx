export default function StatCard({ label, value, sub, icon: Icon, tone = 'cyan' }) {
  const toneClasses = {
    cyan: 'text-cyan bg-cyan/10 border-cyan/25',
    signal: 'text-signal bg-signal/10 border-signal/25',
    alert: 'text-alert bg-alert/10 border-alert/25',
    caution: 'text-caution bg-caution/10 border-caution/25',
  }
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-line bg-panel p-5">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${toneClasses[tone]}`}>
        <Icon size={18} />
      </div>
      <div>
        <p className="font-display text-2xl font-semibold leading-none text-ink">{value}</p>
        <p className="mt-1.5 text-[11px] uppercase tracking-wide text-muted">{label}</p>
        {sub && <p className="mt-0.5 text-[11px] text-muted/70">{sub}</p>}
      </div>
    </div>
  )
}
