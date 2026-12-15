import { useState } from 'react'
import type { AppState } from '../types'
import type { Update } from '../store'
import { LifeWheel } from '../components/LifeWheel'
import { uid } from '../util'

const COLORS = ['#4cc9f0', '#8f7bff', '#5eead4', '#f7b801', '#a3e635', '#ff6fb5', '#fb923c', '#f472b6']

export function Lebensrad({ state, update }: { state: AppState; update: Update }) {
  const [selected, setSelected] = useState(state.focusAreaId)
  const area = state.areas.find((a) => a.id === selected) ?? state.areas[0]
  const lowest = [...state.areas].sort((a, b) => a.score - b.score)[0]

  const setArea = (id: string, patch: Partial<(typeof state.areas)[number]>) =>
    update((s) => ({ ...s, areas: s.areas.map((a) => (a.id === id ? { ...a, ...patch } : a)) }))

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <div className="eyebrow">Wie geht es dir in deinen Bereichen?</div>
          <h1>Lebensrad</h1>
        </div>
      </header>
      <div className="grid-2 wheel-grid">
        <section className="card center">
          <LifeWheel areas={state.areas} focusId={state.focusAreaId} size={300} onSelect={setSelected} />
          {lowest && lowest.id !== state.focusAreaId && (
            <p className="muted small">Am niedrigsten gerade: {lowest.emoji} {lowest.name} ({lowest.score}/10)</p>
          )}
        </section>
        <section className="card">
          {state.areas.map((a) => (
            <div key={a.id} className={`area-row ${a.id === selected ? 'sel' : ''}`} onClick={() => setSelected(a.id)}>
              <span className="area-name">{a.emoji} {a.name}</span>
              <input type="range" min={1} max={10} value={a.score} style={{ accentColor: a.color }} onChange={(e) => setArea(a.id, { score: +e.target.value })} />
              <b className="score">{a.score}</b>
            </div>
          ))}
          {area && (
            <div className="area-edit">
              <div className="row">
                <input className="emoji-in" value={area.emoji} onChange={(e) => setArea(area.id, { emoji: e.target.value })} />
                <input value={area.name} onChange={(e) => setArea(area.id, { name: e.target.value })} />
              </div>
              <div className="row wrap">
                <button className="btn" disabled={state.focusAreaId === area.id} onClick={() => update((s) => ({ ...s, focusAreaId: area.id }))}>
                  {state.focusAreaId === area.id ? '★ Fokus der Woche' : 'Als Fokus setzen'}
                </button>
                <button className="btn ghost" disabled={state.areas.length <= 3} onClick={() => {
                  update((s) => ({ ...s, areas: s.areas.filter((x) => x.id !== area.id) }))
                  setSelected(state.areas[0].id)
                }}>Bereich entfernen</button>
              </div>
            </div>
          )}
          <button className="btn ghost full" disabled={state.areas.length >= 10} onClick={() => {
            const id = uid()
            update((s) => ({ ...s, areas: [...s.areas, { id, name: 'Neuer Bereich', emoji: '⭐', color: COLORS[s.areas.length % COLORS.length], score: 5 }] }))
            setSelected(id)
          }}>+ Bereich hinzufügen</button>
        </section>
      </div>
    </div>
  )
}
