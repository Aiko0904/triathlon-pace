import { useRef, useState } from 'react'
import type { AppState } from '../types'
import type { Update } from '../store'
import { todayIso, uid } from '../util'

// Web Speech API (Chrome, Safari, Edge). Firefox kann das nicht.
type Rec = { lang: string; continuous: boolean; interimResults: boolean; start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>; resultIndex: number }) => void) | null; onend: (() => void) | null }
const SpeechRec: (new () => Rec) | undefined =
  (window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec }).SpeechRecognition ??
  (window as unknown as { webkitSpeechRecognition?: new () => Rec }).webkitSpeechRecognition

/**
 * Sortiert einen Brain-Dump: Zeilen/Sätze mit „Aufgabe“, „muss“, „todo“ → Aufgaben,
 * „Ziel“ → Ziele, alles andere → Notiz.
 */
function sortDump(text: string) {
  const parts = text.split(/\n|(?<=[.!?])\s+/).map((p) => p.trim()).filter(Boolean)
  const tasks: string[] = []
  const goals: string[] = []
  const notes: string[] = []
  for (const p of parts) {
    const clean = p.replace(/^(aufgabe|todo|to-do|ziel)\s*[:\-]?\s*/i, '').replace(/[.]$/, '')
    if (/^ziel\b|ich will .* (schaffen|erreichen)/i.test(p)) goals.push(clean)
    else if (/^(aufgabe|todo|to-do)\b|\b(muss|sollte|nicht vergessen|erledigen|anrufen|buchen|kaufen)\b/i.test(p)) tasks.push(clean)
    else notes.push(p)
  }
  return { tasks, goals, notes }
}

export function Notizen({ state, update }: { state: AppState; update: Update }) {
  const [text, setText] = useState('')
  const [listening, setListening] = useState(false)
  const [result, setResult] = useState('')
  const rec = useRef<Rec | null>(null)

  const toggleMic = () => {
    if (!SpeechRec) return
    if (listening) {
      rec.current?.stop()
      return
    }
    const r = new SpeechRec()
    r.lang = 'de-DE'
    r.continuous = true
    r.interimResults = false
    r.onresult = (e) => {
      let add = ''
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) add += e.results[i][0].transcript + '. '
      setText((t) => (t ? t + ' ' : '') + add.trim())
    }
    r.onend = () => setListening(false)
    rec.current = r
    r.start()
    setListening(true)
  }

  const process = () => {
    const { tasks, goals, notes } = sortDump(text)
    if (!tasks.length && !goals.length && !notes.length) return
    const now = new Date().toISOString()
    update((s) => ({
      ...s,
      tasks: [...s.tasks, ...tasks.map((t) => ({ id: uid(), text: t, date: todayIso(), done: false }))],
      goals: [...s.goals, ...goals.map((g) => ({ id: uid(), title: g, areaId: s.focusAreaId }))],
      notes: [...notes.map((n) => ({ id: uid(), text: n, createdAt: now })), ...s.notes],
    }))
    setResult(`Sortiert: ${tasks.length} Aufgaben, ${goals.length} Ziele, ${notes.length} Notizen.`)
    setText('')
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <div className="eyebrow">Kopf frei machen</div>
          <h1>Notizen</h1>
        </div>
      </header>
      <section className="card">
        <div className="card-title">Brain-Dump</div>
        <p className="muted small">
          Sprich oder schreib einfach drauflos. Sätze mit „muss“, „Aufgabe“ oder „anrufen“ werden Aufgaben,
          Sätze mit „Ziel“ werden Ziele, der Rest landet als Notiz.
        </p>
        <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ich muss morgen das Rad zum Service bringen. Ziel: 1500 m am Stück kraulen. Heute fühlten sich die Beine schwer an…" />
        <div className="row wrap">
          {SpeechRec && (
            <button className={`btn ${listening ? 'rec' : 'ghost'}`} onClick={toggleMic}>
              {listening ? '● Aufnahme stoppen' : '🎙 Sprechen'}
            </button>
          )}
          <button className="btn" onClick={process} disabled={!text.trim()}>Sortieren</button>
          {result && <span className="muted small">{result}</span>}
        </div>
      </section>
      <section className="card">
        <div className="card-title">Notizen</div>
        {state.notes.map((n) => (
          <div key={n.id} className="note">
            <div className="grow">
              <div>{n.text}</div>
              <div className="muted small">{new Date(n.createdAt).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })}</div>
            </div>
            <button className="icon-btn" aria-label="Löschen" onClick={() => update((s) => ({ ...s, notes: s.notes.filter((x) => x.id !== n.id) }))}>×</button>
          </div>
        ))}
        {!state.notes.length && <p className="muted">Noch keine Notizen.</p>}
      </section>
    </div>
  )
}
