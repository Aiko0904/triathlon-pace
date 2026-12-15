import { useState } from 'react'
import type { AppState, Sport } from '../types'
import type { Update } from '../store'
import type { GarminHook } from '../garmin'
import { goalProgress } from '../training'
import { SPORT, addDays, iso, todayIso, uid } from '../util'

export function Ziele({ state, update, garmin }: { state: AppState; update: Update; garmin: GarminHook }) {
  const [title, setTitle] = useState('')
  const [areaId, setAreaId] = useState(state.areas[0]?.id ?? '')
  const [autoSport, setAutoSport] = useState<Sport | ''>('')
  const [perWeek, setPerWeek] = useState(3)
  const [habit, setHabit] = useState('')
  const last14 = Array.from({ length: 14 }, (_, i) => iso(addDays(new Date(), i - 13)))
  const areaOf = (id: string) => state.areas.find((a) => a.id === id)

  const addGoal = () => {
    if (!title.trim()) return
    update((s) => ({
      ...s,
      goals: [...s.goals, { id: uid(), title: title.trim(), areaId, ...(autoSport ? { auto: { sport: autoSport, perWeek } } : {}) }],
    }))
    setTitle('')
  }
  const addHabit = () => {
    if (!habit.trim()) return
    update((s) => ({ ...s, habits: [...s.habits, { id: uid(), title: habit.trim(), areaId, log: [] }] }))
    setHabit('')
  }
  const streak = (log: string[]) => {
    let n = 0
    for (let d = new Date(); log.includes(iso(d)); d = addDays(d, -1)) n++
    return n
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <div className="eyebrow">Was willst du erreichen?</div>
          <h1>Ziele & Habits</h1>
        </div>
      </header>

      <section className="card">
        <div className="card-title">Ziele</div>
        {state.goals.map((g) => {
          const p = goalProgress(g, garmin.data.activities)
          const a = areaOf(g.areaId)
          return (
            <div key={g.id} className="goal">
              {!g.auto && (
                <input type="checkbox" checked={!!g.done} onChange={() => update((s) => ({ ...s, goals: s.goals.map((x) => (x.id === g.id ? { ...x, done: !x.done } : x)) }))} />
              )}
              {g.auto && <span className="sport-dot sm" style={{ background: SPORT[g.auto.sport].color }}>{SPORT[g.auto.sport].emoji}</span>}
              <div className="grow">
                <div className={g.done ? 'done' : ''}>{g.title}</div>
                <div className="muted small">
                  {a && <span style={{ color: a.color }}>{a.emoji} {a.name}</span>} · {p.text}
                  {g.auto && <span className="tag">automatisch via Garmin</span>}
                </div>
                {g.auto && <div className="bar"><div style={{ width: `${p.pct * 100}%`, background: SPORT[g.auto.sport].color }} /></div>}
              </div>
              <button className="icon-btn" aria-label="Löschen" onClick={() => update((s) => ({ ...s, goals: s.goals.filter((x) => x.id !== g.id) }))}>×</button>
            </div>
          )
        })}
        <div className="form-grid">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Neues Ziel, z. B. „Olympische Distanz unter 2:45“" />
          <select value={areaId} onChange={(e) => setAreaId(e.target.value)}>
            {state.areas.map((a) => <option key={a.id} value={a.id}>{a.emoji} {a.name}</option>)}
          </select>
          <select value={autoSport} onChange={(e) => setAutoSport(e.target.value as Sport | '')}>
            <option value="">Manuell abhaken</option>
            {(['swim', 'bike', 'run', 'strength'] as Sport[]).map((s) => <option key={s} value={s}>Auto: {SPORT[s].label} pro Woche</option>)}
          </select>
          {autoSport && <input type="number" min={1} max={14} value={perWeek} onChange={(e) => setPerWeek(+e.target.value)} />}
          <button className="btn" onClick={addGoal}>Ziel hinzufügen</button>
        </div>
      </section>

      <section className="card">
        <div className="card-title">Habits · letzte 14 Tage</div>
        {state.habits.map((h) => (
          <div key={h.id} className="habit">
            <div className="habit-head">
              <span>{h.title}</span>
              <span className="muted small">🔥 {streak(h.log)} {streak(h.log) === 1 ? 'Tag' : 'Tage'}</span>
              <button className="icon-btn" aria-label="Löschen" onClick={() => update((s) => ({ ...s, habits: s.habits.filter((x) => x.id !== h.id) }))}>×</button>
            </div>
            <div className="dots">
              {last14.map((d) => {
                const on = h.log.includes(d)
                return (
                  <button
                    key={d}
                    className={`dot ${on ? 'on' : ''} ${d === todayIso() ? 'today' : ''}`}
                    style={on ? { background: areaOf(h.areaId)?.color } : undefined}
                    title={d}
                    onClick={() => update((s) => ({ ...s, habits: s.habits.map((x) => x.id !== h.id ? x : { ...x, log: on ? x.log.filter((y) => y !== d) : [...x.log, d] }) }))}
                  >{+d.slice(8)}</button>
                )
              })}
            </div>
          </div>
        ))}
        <div className="row">
          <input value={habit} onChange={(e) => setHabit(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addHabit()} placeholder="Neuer Habit…" />
          <button className="btn" onClick={addHabit}>+</button>
        </div>
      </section>
    </div>
  )
}
