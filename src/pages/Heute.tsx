import { useState } from 'react'
import type { AppState } from '../types'
import type { Update } from '../store'
import type { GarminHook } from '../garmin'
import { Ring } from '../components/Ring'
import { dailyAdvice, goalProgress, tr, weekActivities } from '../training'
import { SPORT, fmtDuration, longDate, todayIso, uid } from '../util'

export function Heute({ state, update, garmin }: { state: AppState; update: Update; garmin: GarminHook }) {
  const g = garmin.data.today
  const advice = dailyAdvice(g.readiness, g.bodyBattery, g.sleepScore)
  const today = todayIso()
  const tasks = state.tasks.filter((t) => t.date === today || (!t.done && t.date < today))
  const [text, setText] = useState('')
  const focus = state.areas.find((a) => a.id === state.focusAreaId)
  const todaysActs = garmin.data.activities.filter((a) => a.date === today)
  const daysToRace = state.settings.raceDate
    ? Math.ceil((new Date(state.settings.raceDate).getTime() - Date.now()) / 86400000)
    : null

  const addTask = () => {
    if (!text.trim()) return
    update((s) => ({ ...s, tasks: [...s.tasks, { id: uid(), text: text.trim(), date: today, done: false }] }))
    setText('')
  }
  const toggleHabit = (id: string) =>
    update((s) => ({
      ...s,
      habits: s.habits.map((h) =>
        h.id !== id ? h : { ...h, log: h.log.includes(today) ? h.log.filter((d) => d !== today) : [...h.log, today] }
      ),
    }))

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <div className="eyebrow">{longDate()}</div>
          <h1>Heute</h1>
        </div>
        {daysToRace != null && daysToRace >= 0 && (
          <div className="pill race">🏁 {state.settings.raceName || 'Wettkampf'} in {daysToRace} Tagen</div>
        )}
      </header>

      <section className="card">
        <div className="card-title">
          Dein Körper heute
          {garmin.data.source === 'demo' && <span className="tag">Beispieldaten</span>}
        </div>
        <div className="rings">
          <Ring value={g.readiness} label="Readiness" sub={tr.readiness(g.readinessLevel)} color="#5eead4" />
          <Ring value={g.bodyBattery} label="Body Battery" color="#4cc9f0" />
          <Ring value={g.sleepScore} label="Schlaf" sub={g.sleepHours ? `${g.sleepHours.toFixed(1)} h` : undefined} color="#8f7bff" />
          <Ring value={g.hrv} max={120} label="HRV" sub={tr.hrv(g.hrvStatus)} color="#ff6fb5" />
        </div>
        <div className={`advice ${advice.tone}`}>{advice.text}</div>
        <div className="stats-row muted small">
          {g.restingHr && <span>Ruhepuls {g.restingHr}</span>}
          {g.stress != null && <span>Stress {g.stress}</span>}
          {g.steps != null && <span>{g.steps.toLocaleString('de-DE')} Schritte</span>}
          {garmin.data.trainingStatus && <span>Status: {tr.status(garmin.data.trainingStatus)}</span>}
        </div>
      </section>

      <div className="grid-2">
        <section className="card">
          <div className="card-title">Aufgaben</div>
          <ul className="checklist">
            {tasks.map((t) => (
              <li key={t.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={t.done}
                    onChange={() =>
                      update((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)) }))
                    }
                  />
                  <span className={t.done ? 'done' : ''}>{t.text}</span>
                </label>
                <button className="icon-btn" aria-label="Löschen" onClick={() => update((s) => ({ ...s, tasks: s.tasks.filter((x) => x.id !== t.id) }))}>×</button>
              </li>
            ))}
            {!tasks.length && <li className="muted">Noch nichts geplant. Ein kleiner Schritt reicht.</li>}
          </ul>
          <div className="row">
            <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addTask()} placeholder="Neue Aufgabe…" />
            <button className="btn" onClick={addTask}>+</button>
          </div>
        </section>

        <section className="card">
          <div className="card-title">Habits</div>
          <ul className="checklist">
            {state.habits.map((h) => (
              <li key={h.id}>
                <label>
                  <input type="checkbox" checked={h.log.includes(today)} onChange={() => toggleHabit(h.id)} />
                  <span>{h.title}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid-2">
        {focus && (
          <section className="card focus" style={{ borderColor: focus.color + '66' }}>
            <div className="eyebrow">Fokus diese Woche</div>
            <h2>{focus.emoji} {focus.name}</h2>
            <p className="muted">Gerade bei {focus.score} von 10. Kein Druck, nur ein kleiner Schritt.</p>
          </section>
        )}
        <section className="card">
          <div className="card-title">Training</div>
          {todaysActs.length ? (
            todaysActs.map((a) => (
              <div key={a.id} className="activity">
                <span className="sport-dot" style={{ background: SPORT[a.sport].color }}>{SPORT[a.sport].emoji}</span>
                <div>
                  <div>{a.name}</div>
                  <div className="muted small">{fmtDuration(a.durationMin)}{a.distanceKm ? ` · ${a.distanceKm.toFixed(1)} km` : ''}</div>
                </div>
              </div>
            ))
          ) : (
            <p className="muted">Heute noch keine Einheit.</p>
          )}
          <div className="goal-mini">
            {state.goals.filter((x) => x.auto).map((goal) => {
              const p = goalProgress(goal, weekActivities(garmin.data.activities))
              return (
                <div key={goal.id} className="bar-line">
                  <span>{SPORT[goal.auto!.sport].emoji}</span>
                  <div className="bar"><div style={{ width: `${p.pct * 100}%`, background: SPORT[goal.auto!.sport].color }} /></div>
                  <span className="muted small">{p.text}</span>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}
