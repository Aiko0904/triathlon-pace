export type Sport = 'swim' | 'bike' | 'run' | 'strength' | 'other'

export interface GarminActivity {
  id: string
  date: string // YYYY-MM-DD
  sport: Sport
  name: string
  durationMin: number
  distanceKm: number
  avgHr?: number
  load?: number
}

export interface GarminToday {
  date: string
  readiness?: number
  readinessLevel?: string
  bodyBattery?: number
  sleepScore?: number
  sleepHours?: number
  hrv?: number
  hrvStatus?: string
  restingHr?: number
  steps?: number
  stress?: number
}

/** Format, das garmin-sync/sync.py erzeugt und die App liest. */
export interface GarminSnapshot {
  updatedAt: string
  source: 'demo' | 'garmin'
  today: GarminToday
  activities: GarminActivity[]
  trainingStatus?: string
  vo2max?: number
}

export interface LifeArea {
  id: string
  name: string
  emoji: string
  color: string
  score: number // 1-10
}

export interface Goal {
  id: string
  title: string
  areaId: string
  /** Automatisch aus Garmin: x Einheiten einer Sportart pro Woche */
  auto?: { sport: Sport; perWeek: number }
  done?: boolean
  dueDate?: string
}

export interface Habit {
  id: string
  title: string
  areaId: string
  log: string[] // erledigte Tage YYYY-MM-DD
}

export interface Task {
  id: string
  text: string
  date: string
  done: boolean
}

export interface Note {
  id: string
  text: string
  createdAt: string
}

export interface WeekTargets {
  swim: number
  bike: number
  run: number
  strength: number
}

export interface Settings {
  garminUrl: string
  garminToken: string
  raceName: string
  raceDate: string
  weekTargets: WeekTargets // Stunden pro Woche
}

export interface AppState {
  areas: LifeArea[]
  focusAreaId: string
  goals: Goal[]
  habits: Habit[]
  tasks: Task[]
  notes: Note[]
  settings: Settings
}
