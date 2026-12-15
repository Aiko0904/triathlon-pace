import { useState } from 'react'
import { SPORT } from '../util'

const DISTANCES = {
  sprint: { label: 'Sprint', swim: 750, bike: 20, run: 5 },
  olympic: { label: 'Olympisch', swim: 1500, bike: 40, run: 10 },
  half: { label: 'Mitteldistanz (70.3)', swim: 1900, bike: 90, run: 21.1 },
  full: { label: 'Langdistanz', swim: 3800, bike: 180, run: 42.2 },
} as const
type DistKey = keyof typeof DISTANCES

/** "1:45" → Sekunden */
const parseMmSs = (s: string) => {
  const [m, sec = '0'] = s.split(':')
  const v = (+m || 0) * 60 + (+sec || 0)
  return isFinite(v) ? v : 0
}
const fmtHms = (sec: number) => {
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = Math.round(sec % 60)
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function Pace() {
  const [dist, setDist] = useState<DistKey>('olympic')
  const [swim, setSwim] = useState('2:00') // min/100 m
  const [bike, setBike] = useState(30) // km/h
  const [run, setRun] = useState('5:30') // min/km
  const [t1, setT1] = useState('2:30')
  const [t2, setT2] = useState('1:30')
  const d = DISTANCES[dist]

  const swimS = (parseMmSs(swim) * d.swim) / 100
  const bikeS = bike > 0 ? (d.bike / bike) * 3600 : 0
  const runS = parseMmSs(run) * d.run
  const total = swimS + bikeS + runS + parseMmSs(t1) + parseMmSs(t2)
  const legs = [
    { key: 'swim' as const, s: swimS, label: `${d.swim} m` },
    { key: 'bike' as const, s: bikeS, label: `${d.bike} km` },
    { key: 'run' as const, s: runS, label: `${d.run} km` },
  ]

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <div className="eyebrow">Zielzeit planen</div>
          <h1>Pace-Rechner</h1>
        </div>
      </header>
      <section className="card">
        <div className="seg">
          {(Object.keys(DISTANCES) as DistKey[]).map((k) => (
            <button key={k} className={k === dist ? 'on' : ''} onClick={() => setDist(k)}>{DISTANCES[k].label}</button>
          ))}
        </div>
        <div className="pace-grid">
          <label>{SPORT.swim.emoji} Schwimmen <small>min/100 m</small><input value={swim} onChange={(e) => setSwim(e.target.value)} /></label>
          <label>T1 <small>mm:ss</small><input value={t1} onChange={(e) => setT1(e.target.value)} /></label>
          <label>{SPORT.bike.emoji} Rad <small>km/h</small><input type="number" step="0.5" value={bike} onChange={(e) => setBike(+e.target.value)} /></label>
          <label>T2 <small>mm:ss</small><input value={t2} onChange={(e) => setT2(e.target.value)} /></label>
          <label>{SPORT.run.emoji} Laufen <small>min/km</small><input value={run} onChange={(e) => setRun(e.target.value)} /></label>
        </div>
      </section>
      <section className="card">
        <div className="card-title">Ergebnis · {d.label}</div>
        <div className="total">{fmtHms(total)}</div>
        <div className="split-bar">
          {legs.map((l) => <div key={l.key} style={{ flex: l.s, background: SPORT[l.key].color }} />)}
        </div>
        {legs.map((l) => (
          <div key={l.key} className="bar-line">
            <span className="w-label">{SPORT[l.key].emoji} {SPORT[l.key].label} · {l.label}</span>
            <b>{fmtHms(l.s)}</b>
          </div>
        ))}
        <div className="bar-line"><span className="w-label">Wechsel</span><b>{fmtHms(parseMmSs(t1) + parseMmSs(t2))}</b></div>
      </section>
    </div>
  )
}
