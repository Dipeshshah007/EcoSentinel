const COLORS = {
  LOW: '#39D98A',
  MODERATE: '#F2B441',
  HIGH: '#FF6A5C',
  CRITICAL: '#FF3B5C',
}

/**
 * Circular "sensor dial" gauge — the signature visual motif of EcoSentinel,
 * evoking a radar / instrument readout rather than a generic progress ring.
 */
export default function RiskGauge({ score = 0, level = 'LOW', size = 96 }) {
  const radius = (size - 12) / 2
  const circumference = 2 * Math.PI * radius
  const pct = Math.max(0, Math.min(100, score)) / 100
  const dash = circumference * pct
  const color = COLORS[level] || COLORS.LOW

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6"
        />
        {/* tick marks for instrument feel */}
        {Array.from({ length: 24 }).map((_, i) => {
          const angle = (i / 24) * 2 * Math.PI
          const x1 = size / 2 + (radius + 6) * Math.cos(angle)
          const y1 = size / 2 + (radius + 6) * Math.sin(angle)
          const x2 = size / 2 + (radius + 9) * Math.cos(angle)
          const y2 = size / 2 + (radius + 9) * Math.sin(angle)
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        })}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={color} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          style={{ transition: 'stroke-dasharray 0.6s ease, stroke 0.4s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-lg font-semibold" style={{ color }}>{Math.round(score)}</span>
        <span className="text-[9px] uppercase tracking-wider text-muted">risk idx</span>
      </div>
    </div>
  )
}
