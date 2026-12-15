interface Props {
  value?: number
  max?: number
  label: string
  sub?: string
  color: string
  display?: string
}

/** Kleiner Fortschrittsring für Kennzahlen wie Body Battery oder Readiness. */
export function Ring({ value, max = 100, label, sub, color, display }: Props) {
  const r = 30
  const circ = 2 * Math.PI * r
  const pct = value == null ? 0 : Math.min(1, value / max)
  return (
    <div className="ring">
      <svg viewBox="0 0 80 80" width="80" height="80">
        <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="8" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${circ * pct} ${circ}`}
          transform="rotate(-90 40 40)"
        />
        <text x="40" y="44" textAnchor="middle" fill="#fff" fontSize="17" fontWeight="700">
          {display ?? (value == null ? '–' : Math.round(value))}
        </text>
      </svg>
      <div className="ring-label">{label}</div>
      {sub && <div className="muted small">{sub}</div>}
    </div>
  )
}
