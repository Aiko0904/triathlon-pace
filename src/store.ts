import { useEffect, useState } from 'react'
import type { AppState } from './types'

const KEY = 'tri-planer-state-v1'

export const DEFAULT_STATE: AppState = {
  areas: [
    { id: 'training', name: 'Training', emoji: '🏊', color: '#4cc9f0', score: 7 },
    { id: 'body', name: 'Körper & Erholung', emoji: '🌙', color: '#8f7bff', score: 6 },
    { id: 'mind', name: 'Kopf', emoji: '🧠', color: '#5eead4', score: 6 },
    { id: 'work', name: 'Arbeit', emoji: '💼', color: '#f7b801', score: 5 },
    { id: 'money', name: 'Finanzen', emoji: '💶', color: '#a3e635', score: 6 },
    { id: 'love', name: 'Liebe', emoji: '💗', color: '#ff6fb5', score: 7 },
    { id: 'family', name: 'Familie & Zuhause', emoji: '🏡', color: '#fb923c', score: 8 },
    { id: 'fun', name: 'Freude', emoji: '🎉', color: '#f472b6', score: 5 },
  ],
  focusAreaId: 'work',
  goals: [
    { id: 'g1', title: '3× Schwimmen pro Woche', areaId: 'training', auto: { sport: 'swim', perWeek: 3 } },
    { id: 'g2', title: '2× Rad pro Woche', areaId: 'training', auto: { sport: 'bike', perWeek: 2 } },
    { id: 'g3', title: '3× Laufen pro Woche', areaId: 'training', auto: { sport: 'run', perWeek: 3 } },
    { id: 'g4', title: 'Wettkampf-Anmeldung erledigen', areaId: 'training' },
  ],
  habits: [
    { id: 'h1', title: 'Vor 23 Uhr ins Bett', areaId: 'body', log: [] },
    { id: 'h2', title: '10 Min. Mobility', areaId: 'body', log: [] },
    { id: 'h3', title: '2 L Wasser', areaId: 'body', log: [] },
    { id: 'h4', title: 'Abends Handy weg', areaId: 'mind', log: [] },
  ],
  tasks: [],
  notes: [],
  settings: {
    garminUrl: '',
    garminToken: '',
    raceName: '',
    raceDate: '',
    weekTargets: { swim: 2.5, bike: 4, run: 3, strength: 1 },
  },
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return DEFAULT_STATE
    const parsed = JSON.parse(raw) as Partial<AppState>
    return { ...DEFAULT_STATE, ...parsed, settings: { ...DEFAULT_STATE.settings, ...parsed.settings } }
  } catch {
    return DEFAULT_STATE
  }
}

export function useAppState() {
  const [state, setState] = useState<AppState>(load)
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])
  return [state, setState] as const
}

export type Update = (fn: (s: AppState) => AppState) => void
