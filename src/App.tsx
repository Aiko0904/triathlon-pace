import { useState } from 'react'
import { useAppState, type Update } from './store'
import { useGarmin } from './garmin'
import { Heute } from './pages/Heute'
import { Woche } from './pages/Woche'
import { Lebensrad } from './pages/Lebensrad'
import { Ziele } from './pages/Ziele'
import { Notizen } from './pages/Notizen'
import { Pace } from './pages/Pace'
import { Einstellungen } from './pages/Einstellungen'

const NAV = [
  { id: 'heute', label: 'Heute', icon: '☀️' },
  { id: 'woche', label: 'Woche', icon: '📅' },
  { id: 'rad', label: 'Lebensrad', icon: '🎡' },
  { id: 'ziele', label: 'Ziele', icon: '🎯' },
  { id: 'notizen', label: 'Notizen', icon: '📝' },
  { id: 'pace', label: 'Pace', icon: '⏱️' },
  { id: 'ich', label: 'Ich', icon: '👤' },
] as const
type PageId = (typeof NAV)[number]['id']

export default function App() {
  const [state, setState] = useAppState()
  const update: Update = (fn) => setState((s) => fn(s))
  const garmin = useGarmin(state.settings)
  const [page, setPage] = useState<PageId>(() => (location.hash.slice(1) as PageId) || 'heute')
  const go = (p: PageId) => {
    setPage(p)
    history.replaceState(null, '', '#' + p)
    window.scrollTo(0, 0)
  }
  const props = { state, update, garmin }

  return (
    <div className="shell">
      <nav className="sidebar">
        <div className="brand">
          <img src="./icon.svg" alt="" width={34} height={34} />
          <div><b>Tri Planer</b><span>Sport & Leben</span></div>
        </div>
        {NAV.map((n) => (
          <button key={n.id} className={`nav-item ${page === n.id ? 'active' : ''}`} onClick={() => go(n.id)}>
            <span className="nav-icon">{n.icon}</span>
            <span className="nav-label">{n.label}</span>
          </button>
        ))}
      </nav>
      <main>
        {page === 'heute' && <Heute {...props} />}
        {page === 'woche' && <Woche {...props} />}
        {page === 'rad' && <Lebensrad {...props} />}
        {page === 'ziele' && <Ziele {...props} />}
        {page === 'notizen' && <Notizen {...props} />}
        {page === 'pace' && <Pace />}
        {page === 'ich' && <Einstellungen {...props} />}
      </main>
    </div>
  )
}
