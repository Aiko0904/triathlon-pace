import { useCallback, useEffect, useState } from 'react'
import type { GarminActivity, GarminSnapshot, Settings, Sport } from './types'
import { addDays, iso, todayIso, weekStart } from './util'

const CACHE_KEY = 'tri-planer-garmin-v1'

/** Beispieldaten, solange keine Garmin-Quelle eingerichtet ist. */
export function demoSnapshot(): GarminSnapshot {
  const start = weekStart(new Date())
  const plan: [number, Sport, string, number, number, number][] = [
    [-6, 'run', 'Lockerer Dauerlauf', 45, 8.2, 142],
    [-5, 'swim', 'Technik Schwimmen', 50, 2.2, 128],
    [-3, 'bike', 'Grundlage Rad', 120, 55, 131],
    [-2, 'strength', 'Kraft Rumpf', 35, 0, 110],
    [0, 'swim', 'Intervalle 10×100 m', 55, 2.6, 139],
    [1, 'run', 'Schwelle 3×8 min', 55, 10.1, 158],
    [2, 'bike', 'Sweet Spot', 75, 34, 147],
  ]
  const activities: GarminActivity[] = plan
    .map(([d, sport, name, durationMin, distanceKm, avgHr], i) => ({
      id: `demo-${i}`,
      date: iso(addDays(start, d)),
      sport,
      name,
      durationMin,
      distanceKm,
      avgHr,
      load: Math.round(durationMin * (avgHr - 90) / 40),
    }))
    .filter((a) => a.date <= todayIso())
    .reverse()
  return {
    updatedAt: new Date().toISOString(),
    source: 'demo',
    today: {
      date: todayIso(),
      readiness: 68,
      readinessLevel: 'MODERATE',
      bodyBattery: 72,
      sleepScore: 81,
      sleepHours: 7.4,
      hrv: 58,
      hrvStatus: 'BALANCED',
      restingHr: 49,
      steps: 6400,
      stress: 27,
    },
    activities,
    trainingStatus: 'PRODUCTIVE',
    vo2max: 51,
  }
}

function readCache(): GarminSnapshot | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    return raw ? (JSON.parse(raw) as GarminSnapshot) : null
  } catch {
    return null
  }
}

export function saveSnapshot(s: GarminSnapshot) {
  localStorage.setItem(CACHE_KEY, JSON.stringify(s))
}

export function isSnapshot(x: unknown): x is GarminSnapshot {
  const s = x as GarminSnapshot
  return !!s && typeof s === 'object' && !!s.today && Array.isArray(s.activities)
}

export function useGarmin(settings: Settings) {
  const [data, setData] = useState<GarminSnapshot>(() => readCache() ?? demoSnapshot())
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    if (!settings.garminUrl) return
    setStatus('loading')
    setError('')
    try {
      const url = settings.garminUrl.replace(/\/$/, '') + '/snapshot'
      const res = await fetch(url, {
        headers: settings.garminToken ? { Authorization: `Bearer ${settings.garminToken}` } : {},
      })
      if (!res.ok) throw new Error(`Server antwortet mit ${res.status}`)
      const json = await res.json()
      if (!isSnapshot(json)) throw new Error('Unerwartetes Datenformat')
      saveSnapshot(json)
      setData(json)
      setStatus('idle')
    } catch (e) {
      setStatus('error')
      setError(e instanceof Error ? e.message : String(e))
    }
  }, [settings.garminUrl, settings.garminToken])

  useEffect(() => {
    refresh()
  }, [refresh])

  const importSnapshot = (s: GarminSnapshot) => {
    saveSnapshot(s)
    setData(s)
  }
  const reset = () => {
    localStorage.removeItem(CACHE_KEY)
    setData(demoSnapshot())
  }

  return { data, status, error, refresh, importSnapshot, reset }
}

export type GarminHook = ReturnType<typeof useGarmin>
