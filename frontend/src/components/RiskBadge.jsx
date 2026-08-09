export default function RiskBadge({ level }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-mono font-medium uppercase tracking-wide bg-white/5 risk-${level}`}>
      <span className={`h-1.5 w-1.5 rounded-full bg-risk-${level}`} />
      {level}
    </span>
  )
}
