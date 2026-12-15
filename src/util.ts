import type { Sport } from './types'

export const uid = () => Math.random().toString(36).slice(2, 10)

export const iso = (d: Date) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return z.toISOString().slice(0, 10)
}
export const todayIso = () => iso(new Date())

export const addDays = (d: Date, n: number) => {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

/** Montag der Woche, in der d liegt */
export const weekStart = (d: Date) => {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7))
  return x
}

export const weekDays = (d = new Date()) => {
  const s = weekStart(d)
  return Array.from({ length: 7 }, (_, i) => iso(addDays(s, i)))
}

export const SPORT: Record<Sport, { label: string; emoji: string; color: string }> = {
  swim: { label: 'Schwimmen', emoji: '🏊', color: '#4cc9f0' },
  bike: { label: 'Rad', emoji: '🚴', color: '#f7b801' },
  run: { label: 'Laufen', emoji: '🏃', color: '#ff6fb5' },
  strength: { label: 'Kraft', emoji: '🏋️', color: '#8f7bff' },
  other: { label: 'Sonstiges', emoji: '✨', color: '#9aa3c7' },
}

export const fmtDuration = (min: number) => {
  const h = Math.floor(min / 60)
  const m = Math.round(min % 60)
  return h ? `${h} h ${m.toString().padStart(2, '0')} min` : `${m} min`
}

export const weekdayShort = (isoDate: string) =>
  new Date(isoDate + 'T12:00').toLocaleDateString('de-DE', { weekday: 'short' }).replace('.', '')

export const longDate = (d = new Date()) =>
  d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })
