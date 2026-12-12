import type { SupabaseClient } from '@supabase/supabase-js'

import { decodeDaySessionOrder } from '@/src/lib/programs/builderDayOrder'
import { dateIsoForPlanDay } from '@/src/lib/nutrition/plans'

import {
  localTodayIso,
  orderedPlanSessions,
  sessionDateIsoForPlan,
} from './planSessions'
import {
  buildSessionSnapshot,
  emptyRealized,
  type SessionRunStyle,
} from './sessionRuns'
import type {
  PreviewSessionRow,
  PreviewWeekRow,
  ProgramPreviewStructure,
} from '../fetchProgramPreviewStructure'

function parseLocalDateIso(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim())
  if (!m) return null
  const y = Number(m[1])
  const mo = Number(m[2])
  const d = Number(m[3])
  if (!y || !mo || !d) return null
  return new Date(y, mo - 1, d)
}

function toIso(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Ajoute N jours ouvrés (lun–ven). Ex. jeu + 2 → lun. ; dim + 2 → mar. */
export function addWeekdaysIso(iso: string, weekdays: number): string | null {
  const start = parseLocalDateIso(iso)
  if (!start || weekdays <= 0) return iso
  const d = new Date(start.getFullYear(), start.getMonth(), start.getDate())
  let left = weekdays
  while (left > 0) {
    d.setDate(d.getDate() + 1)
    const dow = d.getDay() // 0=dim … 6=sam
    if (dow !== 0 && dow !== 6) left -= 1
  }
  return toIso(d)
}

export function formatPlanDayShort(iso: string | null | undefined): string | null {
  if (!iso) return null
  const d = parseLocalDateIso(iso)
  if (!d) return null
  return d.toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

/** Fait après le jour prévu (calendrier). */
export function isSessionDoneLate(
  scheduledDate: string | null | undefined,
  actualDate: string | null | undefined,
): boolean {
  if (!scheduledDate || !actualDate) return false
  return actualDate > scheduledDate
}

export function plannedSessionDateIso(opts: {
  startDate: string
  weekOrder: number
  sessionOrder: number
}): string {
  const { day } = decodeDaySessionOrder(opts.sessionOrder)
  return dateIsoForPlanDay(opts.startDate, day, opts.weekOrder)
}

/** Dernier jour d’entraînement de la semaine programme (date ISO). */
export function weekLastTrainingDateIso(opts: {
  startDate: string
  weekOrder: number
  sessions: Array<{ session_order: number | null }>
}): string | null {
  let last: string | null = null
  for (const s of opts.sessions) {
    const iso = plannedSessionDateIso({
      startDate: opts.startDate,
      weekOrder: opts.weekOrder,
      sessionOrder: s.session_order ?? 0,
    })
    if (!last || iso > last) last = iso
  }
  return last
}

/**
 * Deadline « pas fait » : 2 jours ouvrés après le dernier entraînement de la semaine.
 * Lun–jeu → lundi suivant ; lun–dim → mardi suivant.
 */
export function weekPasFaitDeadlineIso(opts: {
  startDate: string
  weekOrder: number
  sessions: Array<{ session_order: number | null }>
}): string | null {
  const last = weekLastTrainingDateIso(opts)
  if (!last) return null
  return addWeekdaysIso(last, 2)
}

type PlanLite = {
  id: string
  client_id: string
  coach_id: string
  start_date: string
  is_calendar: boolean
  source_program_id: string
  status: string
}

type RunLite = {
  id: string
  source_session_id: string | null
  style: string
  scheduled_date: string | null
  actual_date: string | null
}

/**
 * Marque pas_fait les séances calendrier sans run terminé une fois la deadline semaine dépassée.
 * N’écrase pas en_cours / fait* / libre. Crée un run pas_fait si absent.
 */
export async function reconcileCalendarPlanPasFait(
  supabase: SupabaseClient,
  opts: {
    plan: PlanLite
    structure: ProgramPreviewStructure
    todayIso?: string
  },
): Promise<{ created: number; updated: number }> {
  const plan = opts.plan
  if (!plan.is_calendar || !plan.start_date) return { created: 0, updated: 0 }

  const today = opts.todayIso ?? localTodayIso()
  const structure = opts.structure

  const { data: runsRaw } = await supabase
    .from('session_runs')
    .select('id, source_session_id, style, scheduled_date, actual_date')
    .eq('plan_id', plan.id)
    .eq('client_id', plan.client_id)
    .is('deleted_at', null)

  const runs = (runsRaw ?? []) as RunLite[]
  const runBySession = new Map<string, RunLite>()
  for (const r of runs) {
    if (r.source_session_id) runBySession.set(r.source_session_id, r)
  }

  const weeks = structure.weeks.slice().sort((a, b) => (a.week_order ?? 0) - (b.week_order ?? 0))
  let created = 0
  let updated = 0
  const now = new Date().toISOString()

  for (const week of weeks) {
    const weekSessions = structure.sessions.filter((s) => s.week_id === week.id)
    if (!weekSessions.length) continue

    const deadline = weekPasFaitDeadlineIso({
      startDate: plan.start_date,
      weekOrder: week.week_order ?? 0,
      sessions: weekSessions,
    })
    if (!deadline || today <= deadline) continue

    for (const session of weekSessions) {
      const planned = sessionDateIsoForPlan({
        startDate: plan.start_date,
        isCalendar: true,
        weekOrder: week.week_order ?? 0,
        sessionOrder: session.session_order ?? 0,
      })
      if (!planned) continue

      const existing = runBySession.get(session.id)
      if (existing) {
        if (existing.style === 'en_cours') continue
        if (existing.style !== 'pas_fait') continue
        // déjà pas_fait — s’assurer scheduled_date = prévu
        if (existing.scheduled_date !== planned) {
          await supabase
            .from('session_runs')
            .update({ scheduled_date: planned, updated_at: now })
            .eq('id', existing.id)
          updated += 1
        }
        continue
      }

      const snapshot = buildSessionSnapshot(session, structure)
      const realized = emptyRealized(snapshot)
      const { error } = await supabase.from('session_runs').insert({
        client_id: plan.client_id,
        coach_id: plan.coach_id,
        plan_id: plan.id,
        source_session_id: session.id,
        source: 'plan',
        title: snapshot.title,
        scheduled_date: planned,
        actual_date: null,
        style: 'pas_fait' satisfies SessionRunStyle,
        snapshot,
        realized,
        finished_at: now,
        updated_at: now,
      })
      if (!error) created += 1
    }
  }

  return { created, updated }
}

export function resolvePlannedDateForSession(opts: {
  isCalendar: boolean
  startDate: string | null
  weeks: PreviewWeekRow[]
  sessions: PreviewSessionRow[]
  sessionId: string
}): string | null {
  if (!opts.isCalendar || !opts.startDate) return null
  const ordered = orderedPlanSessions(opts.weeks, opts.sessions)
  const hit = ordered.find((o) => o.session.id === opts.sessionId)
  if (!hit) return null
  return sessionDateIsoForPlan({
    startDate: opts.startDate,
    isCalendar: true,
    weekOrder: hit.week.week_order ?? 0,
    sessionOrder: hit.session.session_order ?? 0,
  })
}
