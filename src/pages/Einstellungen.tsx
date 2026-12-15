import type { AppState, Sport } from '../types'
import type { Update } from '../store'
import { DEFAULT_STATE } from '../store'
import { isSnapshot, type GarminHook } from '../garmin'
import { SPORT } from '../util'

export function Einstellungen({ state, update, garmin }: { state: AppState; update: Update; garmin: GarminHook }) {
  const s = state.settings
  const set = (patch: Partial<typeof s>) => update((st) => ({ ...st, settings: { ...st.settings, ...patch } }))

  const importFile = async (f?: File) => {
    if (!f) return
    try {
      const json = JSON.parse(await f.text())
      if (!isSnapshot(json)) throw new Error()
      garmin.importSnapshot(json)
      alert('Garmin-Daten importiert.')
    } catch {
      alert('Die Datei hat nicht das erwartete Format (garmin.json aus garmin-sync).')
    }
  }
  const exportAll = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `tri-planer-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  }
  const importAll = async (f?: File) => {
    if (!f) return
    try {
      const json = JSON.parse(await f.text()) as AppState
      if (!Array.isArray(json.areas)) throw new Error()
      update(() => ({ ...DEFAULT_STATE, ...json, settings: { ...DEFAULT_STATE.settings, ...json.settings } }))
    } catch {
      alert('Backup konnte nicht gelesen werden.')
    }
  }

  return (
    <div className="page">
      <header className="page-head"><div><div className="eyebrow">Alles einrichten</div><h1>Ich</h1></div></header>

      <section className="card">
        <div className="card-title">Garmin</div>
        <p className="muted small">
          Quelle: <b>{garmin.data.source === 'demo' ? 'Beispieldaten' : 'Garmin'}</b> · Stand{' '}
          {new Date(garmin.data.updatedAt).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })}
        </p>
        <label className="field">Sync-Server (URL)
          <input value={s.garminUrl} onChange={(e) => set({ garminUrl: e.target.value.trim() })} placeholder="https://mein-sync.example.com" />
        </label>
        <label className="field">Zugangs-Token
          <input type="password" value={s.garminToken} onChange={(e) => set({ garminToken: e.target.value.trim() })} placeholder="APP_TOKEN aus garmin-sync/.env" />
        </label>
        <div className="row wrap">
          <button className="btn" disabled={!s.garminUrl || garmin.status === 'loading'} onClick={garmin.refresh}>
            {garmin.status === 'loading' ? 'Lade…' : 'Jetzt synchronisieren'}
          </button>
          <label className="btn ghost">garmin.json importieren
            <input type="file" accept="application/json" hidden onChange={(e) => importFile(e.target.files?.[0])} />
          </label>
          <button className="btn ghost" onClick={garmin.reset}>Beispieldaten</button>
        </div>
        {garmin.status === 'error' && <p className="error small">Sync fehlgeschlagen: {garmin.error}</p>}
        <p className="muted small">Einrichtung des Sync-Servers: siehe <code>garmin-sync/README.md</code> im Repository.</p>
      </section>

      <section className="card">
        <div className="card-title">Wettkampf</div>
        <div className="form-grid">
          <input value={s.raceName} onChange={(e) => set({ raceName: e.target.value })} placeholder="Name, z. B. Ironman 70.3 Kraichgau" />
          <input type="date" value={s.raceDate} onChange={(e) => set({ raceDate: e.target.value })} />
        </div>
      </section>

      <section className="card">
        <div className="card-title">Wochenziel in Stunden</div>
        <div className="form-grid">
          {(['swim', 'bike', 'run', 'strength'] as Exclude<Sport, 'other'>[]).map((k) => (
            <label key={k} className="field">{SPORT[k].emoji} {SPORT[k].label}
              <input type="number" min={0} step={0.5} value={s.weekTargets[k]} onChange={(e) => set({ weekTargets: { ...s.weekTargets, [k]: +e.target.value } })} />
            </label>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="card-title">Daten</div>
        <p className="muted small">Ziele, Habits und Notizen liegen nur auf diesem Gerät. Mach ab und zu ein Backup.</p>
        <div className="row wrap">
          <button className="btn ghost" onClick={exportAll}>Backup herunterladen</button>
          <label className="btn ghost">Backup laden
            <input type="file" accept="application/json" hidden onChange={(e) => importAll(e.target.files?.[0])} />
          </label>
        </div>
      </section>
    </div>
  )
}
