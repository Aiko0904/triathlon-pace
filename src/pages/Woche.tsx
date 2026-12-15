import type { AppState, Sport } from '../types'
import type { GarminHook } from '../garmin'
import { minutesBySport, weekActivities } from '../training'
import { SPORT, fmtDuration, todayIso, weekDays, weekdayShort, addDays } from '../util'
import { useState } from 'react'

const SPORTS: Exclude<Sport, 'other'>[] = ['swim', 'bike', 'run', 'strength']

export function Woche({ state, garmin }: { state: AppState; garmin: GarminHook }) {
  const [offset, setOffset] = useState(0)
  const ref = addDays(new Date(), offset * 7)
  const days = weekDays(ref)
  const acts = weekActivities(garmin.data.activities, ref)
  const mins = minutesBySport(acts)
  const total = Object.values(mins).reduce((a, b) => a + b, 0)
  const load = acts.reduce((s, a) => s + (a.load ?? 0), 0)
  const maxDay = Math.max(60, ...days.map((d) => acts.filter((a) => a.date === d).reduce((s, a) => s + a.durationMin, 0)))
  const today = todayIso()

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <div className="eyebrow">
            {new Date(days[0]).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })} –{' '}
            {new Date(days[6]).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })}
          </div>
          <h1>Meine Woche</h1>
        </div>
        <div className="row">
          <button className="btn ghost" onClick={() => setOffset(offset - 1)}>‹</button>
          <button className="btn ghost" onClick={() => setOffset(0)} disabled={offset === 0}>Heute</button>
          <button className="btn ghost" onClick={() => setOffset(offset + 1)} disabled={offset >= 0}>›</button>
        </div>
      </header>

      <section className="card">
        <div className="card-title">Umfang nach Sportart</div>
        {SPORTS.map((s) => {
          const target = state.settings.weekTargets[s] * 60
          const pct = target ? Math.min(1, mins[s] / target) : 0
          return (
            <div key={s} className="bar-line big">
              <span className="w-label">{SPORT[s].emoji} {SPORT[s].label}</span>
              <div className="bar"><div style={{ width: `${pct * 100}%`, background: SPORT[s].color }} /></div>
              <span className="muted small nowrap">{fmtDuration(mins[s])} / {fmtDuration(target)}</span>
            </div>
          )
        })}
        <div className="stats-row">
          <span><b>{fmtDuration(total)}</b> gesamt</span>
          <span><b>{acts.length}</b> Einheiten</span>
          {load > 0 && <span><b>{Math.round(load)}</b> Belastung</span>}
        </div>
      </section>

      <section className="card">
        <div className="card-title">Tage</div>
        <div className="week-chart">
          {days.map((d) => {
            const dayActs = acts.filter((a) => a.date === d)
            return (
              <div key={d} className={`day-col ${d === today ? 'today' : ''}`}>
                <div className="stack">
                  {dayActs.map((a) => (
                    <div key={a.id} title={`${a.name} · ${fmtDuration(a.durationMin)}`} style={{ height: `${(a.durationMin / maxDay) * 100}%`, background: SPORT[a.sport].color }} />
                  ))}
                </div>
                <div className="small muted">{weekdayShort(d)}</div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="card">
        <div className="card-title">Einheiten</div>
        {acts.length ? acts.map((a) => (
          <div key={a.id} className="activity">
            <span className="sport-dot" style={{ background: SPORT[a.sport].color }}>{SPORT[a.sport].emoji}</span>
            <div className="grow">
              <div>{a.name}</div>
              <div className="muted small">
                {weekdayShort(a.date)} · {fmtDuration(a.durationMin)}
                {a.distanceKm ? ` · ${a.distanceKm.toFixed(1)} km` : ''}
                {a.avgHr ? ` · Ø ${a.avgHr} bpm` : ''}
              </div>
            </div>
          </div>
        )) : <p className="muted">Keine Einheiten in dieser Woche.</p>}
      </section>
    </div>
  )
}
