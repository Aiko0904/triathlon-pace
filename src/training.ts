import type { GarminActivity, Goal, Sport } from './types'
import { weekDays } from './util'

export function weekActivities(acts: GarminActivity[], d = new Date()) {
  const days = weekDays(d)
  return acts.filter((a) => a.date >= days[0] && a.date <= days[6])
}

export function minutesBySport(acts: GarminActivity[]) {
  const out: Record<Sport, number> = { swim: 0, bike: 0, run: 0, strength: 0, other: 0 }
  for (const a of acts) out[a.sport] += a.durationMin
  return out
}

/** Fortschritt eines Ziels (0..1) und Text dazu */
export function goalProgress(goal: Goal, acts: GarminActivity[]): { pct: number; text: string } {
  if (goal.auto) {
    const n = weekActivities(acts).filter((a) => a.sport === goal.auto!.sport).length
    return { pct: Math.min(1, n / goal.auto.perWeek), text: `${n} / ${goal.auto.perWeek} diese Woche` }
  }
  return { pct: goal.done ? 1 : 0, text: goal.done ? 'erledigt' : 'offen' }
}

const READINESS: Record<string, string> = {
  PRIME: 'Top', HIGH: 'Hoch', MODERATE: 'Mittel', LOW: 'Niedrig', POOR: 'Sehr niedrig',
}
const STATUS: Record<string, string> = {
  PRODUCTIVE: 'Produktiv', MAINTAINING: 'Erhaltend', PEAKING: 'Topform', RECOVERY: 'Erholung',
  UNPRODUCTIVE: 'Unproduktiv', DETRAINING: 'Formverlust', OVERREACHING: 'Überlastung', STRAINED: 'Strapaziert',
}
const HRV: Record<string, string> = { BALANCED: 'ausgeglichen', UNBALANCED: 'unausgeglichen', LOW: 'niedrig', POOR: 'sehr niedrig' }

export const tr = {
  readiness: (k?: string) => (k ? READINESS[k.toUpperCase()] ?? k : undefined),
  status: (k?: string) => (k ? STATUS[k.toUpperCase().replace(/_\d+$/, '')] ?? k : undefined),
  hrv: (k?: string) => (k ? HRV[k.toUpperCase()] ?? k : undefined),
}

/** Einfache Tagesempfehlung aus Readiness, Body Battery und Schlaf. */
export function dailyAdvice(readiness?: number, bodyBattery?: number, sleepScore?: number) {
  const r = readiness ?? 50
  const b = bodyBattery ?? 50
  const s = sleepScore ?? 60
  if (r >= 75 && b >= 60) return { tone: 'go', text: 'Du bist gut erholt. Heute passt eine harte Einheit oder Intervalle.' }
  if (r < 40 || b < 30 || s < 50)
    return { tone: 'rest', text: 'Dein Körper braucht Erholung. Locker bewegen, Mobility oder Ruhetag.' }
  return { tone: 'easy', text: 'Solide Basis. Ideal für Grundlage: locker und lang, ruhig im Zone-2-Bereich.' }
}
