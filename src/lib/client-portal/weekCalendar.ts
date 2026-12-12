import type { RdvModality, RdvStatus } from '../calendar/rdv'
import type { SessionOutlineLine } from './planSessions'
import type { SessionRunStyle } from './sessionRuns'

export type CalendarDay = {
  date: Date
  iso: string // YYYY-MM-DD
  label: string // Lun, Mar…
  dayNum: number
  isToday: boolean
  isWeekend: boolean
}

export type CalendarRdvMeta = {
  startsAt: string | null
  endsAt: string | null
  modality: RdvModality | null
  location: string | null
  status: RdvStatus
  notes: string | null
  clientMessage: string | null
}

export type CalendarSessionMeta = {
  outline: SessionOutlineLine[]
  weekLabel: string | null
}

export type CalendarSessionDot = {
  id: string
  title: string
  style: SessionRunStyle | 'todo' | 'rdv' | 'rdv_pending' | 'meal' | 'meal_done'
  href: string
  dateIso: string
  kind?: 'session' | 'rdv' | 'meal'
  /** Pour valider un repas depuis Accueil. */
  mealMeta?: {
    planId: string
    mealId: string
    dayDate: string
    validated: boolean
  }
  rdvMeta?: CalendarRdvMeta
  sessionMeta?: CalendarSessionMeta
  /** Séance programme — pour charger le détail au changement de semaine. */
  outlineSessionId?: string | null
}

const DAY_LABELS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'] as const

export function toIsoDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

/** Lundi de la semaine contenant `ref` (local). */
export function startOfWeekMonday(ref: Date = new Date()): Date {
  const d = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate())
  const day = d.getDay() // 0=dim
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return d
}

export function addDays(d: Date, n: number): Date {
  const out = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  out.setDate(out.getDate() + n)
  return out
}

export function buildWeekDays(weekStart: Date, todayIso?: string): CalendarDay[] {
  const today = todayIso ?? toIsoDate(new Date())
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(weekStart, i)
    const iso = toIsoDate(date)
    return {
      date,
      iso,
      label: DAY_LABELS[i],
      dayNum: date.getDate(),
      isToday: iso === today,
      isWeekend: i >= 5,
    }
  })
}

export function weekRangeLabel(weekStart: Date): string {
  const end = addDays(weekStart, 6)
  const fmt = (d: Date) =>
    d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
  return `${fmt(weekStart)} – ${fmt(end)}`
}

/** Pastilles calendrier — 4 familles métier (+ nuances internes). */
export function styleDotClass(
  style: SessionRunStyle | 'todo' | 'rdv' | 'rdv_pending' | 'meal' | 'meal_done'
): string {
  switch (style) {
    case 'fait':
    case 'fait_edite':
      return 'bg-emerald-500'
    case 'en_cours':
      return 'bg-sky-500'
    case 'pas_fait':
      return 'bg-amber-500'
    case 'rdv':
    case 'rdv_pending':
      return 'bg-rose-500'
    case 'meal':
    case 'meal_done':
      return 'bg-lime-500'
    case 'libre':
    case 'todo':
    default:
      return 'bg-[var(--brand)]'
  }
}

export function styleChipClass(
  style: SessionRunStyle | 'todo' | 'rdv' | 'rdv_pending' | 'meal' | 'meal_done'
): string {
  switch (style) {
    case 'fait':
    case 'fait_edite':
      return 'bg-emerald-500/15 text-emerald-200 ring-emerald-500/25'
    case 'en_cours':
      return 'bg-sky-500/15 text-sky-200 ring-sky-500/25'
    case 'pas_fait':
      return 'bg-amber-500/15 text-amber-100 ring-amber-500/25'
    case 'rdv':
    case 'rdv_pending':
      return 'bg-rose-500/15 text-rose-200 ring-rose-500/25'
    case 'meal':
    case 'meal_done':
      return 'bg-lime-500/15 text-lime-100 ring-lime-500/25'
    case 'libre':
    case 'todo':
    default:
      return 'bg-[var(--accent)] text-[color:var(--fg)] ring-[var(--border)]'
  }
}

/** Légende Accueil (repas masqué pour l’instant). */
export const HOME_CALENDAR_LEGEND = [
  { key: 'todo', label: 'À faire', dotClass: 'bg-[var(--brand)]' },
  { key: 'fait', label: 'Fait', dotClass: 'bg-emerald-500' },
  { key: 'pas_fait', label: 'Non fait', dotClass: 'bg-amber-500' },
  { key: 'rdv', label: 'RDV', dotClass: 'bg-rose-500' },
] as const
