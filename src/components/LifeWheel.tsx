import type { LifeArea } from '../types'

interface Props {
  areas: LifeArea[]
  focusId?: string
  size?: number
  onSelect?: (id: string) => void
}

const polar = (cx: number, cy: number, r: number, a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)]

export function LifeWheel({ areas, focusId, size = 280, onSelect }: Props) {
  const c = size / 2
  const rMax = c - 8
  const rMin = rMax * 0.28
  const n = areas.length
  const step = (Math.PI * 2) / n
  const avg = areas.reduce((s, a) => s + a.score, 0) / Math.max(n, 1)

  const slice = (i: number, r: number) => {
    const a0 = -Math.PI / 2 + i * step + 0.02
    const a1 = a0 + step - 0.04
    const [x0, y0] = polar(c, c, rMin, a0)
    const [x1, y1] = polar(c, c, r, a0)
    const [x2, y2] = polar(c, c, r, a1)
    const [x3, y3] = polar(c, c, rMin, a1)
    return `M${x0},${y0} L${x1},${y1} A${r},${r} 0 0 1 ${x2},${y2} L${x3},${y3} A${rMin},${rMin} 0 0 0 ${x0},${y0}Z`
  }

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width="100%" style={{ maxWidth: size }} role="img" aria-label="Lebensrad">
      <defs>
        <radialGradient id="wheelBg">
          <stop offset="0" stopColor="#2a2d5a" />
          <stop offset="1" stopColor="#15173a" />
        </radialGradient>
      </defs>
      <circle cx={c} cy={c} r={rMax} fill="url(#wheelBg)" stroke="rgba(255,255,255,.08)" />
      {areas.map((a, i) => {
        const r = rMin + ((rMax - rMin) * a.score) / 10
        const mid = -Math.PI / 2 + (i + 0.5) * step
        const [ex, ey] = polar(c, c, rMin + (rMax - rMin) * 0.62, mid)
        const focus = a.id === focusId
        return (
          <g key={a.id} onClick={() => onSelect?.(a.id)} style={{ cursor: onSelect ? 'pointer' : undefined }}>
            <path d={slice(i, rMax)} fill="rgba(255,255,255,.035)" />
            <path
              d={slice(i, r)}
              fill={a.color}
              opacity={focus ? 0.95 : 0.6}
              stroke={focus ? '#fff' : 'none'}
              strokeWidth={focus ? 2 : 0}
            />
            <text x={ex} y={ey} textAnchor="middle" dominantBaseline="central" fontSize={size / 16}>
              {a.emoji}
            </text>
          </g>
        )
      })}
      <circle cx={c} cy={c} r={rMin - 4} fill="#0f1130" stroke="rgba(255,255,255,.12)" />
      <text x={c} y={c - 4} textAnchor="middle" fill="#fff" fontSize={size / 9} fontWeight={700}>
        {Math.round(avg * 10)}
      </text>
      <text x={c} y={c + size / 14} textAnchor="middle" fill="#9aa3c7" fontSize={size / 28} letterSpacing="1">
        LEBENSWERT
      </text>
    </svg>
  )
}
