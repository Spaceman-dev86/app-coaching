import { UNIT_SHORT_FALLBACK } from '@/src/lib/catalog/rxPresets'
import { formatFilledPrescriptionLines } from '@/src/lib/sessions/blockDetail'

import { decodeDaySessionOrder } from '../programs/builderDayOrder'
import { dateIsoForPlanDay } from '../nutrition/plans'
import type {
  PreviewBlockExerciseRow,
  PreviewProgramExerciseRow,
  PreviewRxRow,
  PreviewSessionBlockRow,
  PreviewSessionItemRow,
  PreviewSessionRow,
  PreviewUnitRow,
  PreviewWeekRow,
  ProgramPreviewStructure,
} from '../fetchProgramPreviewStructure'

export type SessionOutlineChild = {
  title: string
  detail?: string | null
}

export type SessionOutlineLine = {
  kind: 'block' | 'exercise'
  title: string
  /** Rx avec unités (ex. « Séries 3 · Reps 10 · Kg 40 »). */
  detail?: string | null
  children?: SessionOutlineChild[]
}

export type OrderedPlanSession = {
  session: PreviewSessionRow
  week: PreviewWeekRow
}

export type PlanRunLite = {
  id: string
  style: string
  source_session_id: string | null
  plan_id?: string | null
}

export type HomeFocusSession = {
  mode: 'en_cours' | 'next'
  session: PreviewSessionRow
  week: PreviewWeekRow | null
  runId: string | null
  outline: SessionOutlineLine[]
  dateIso: string | null
}

function isSessionItemBlockKind(kind: string | null | undefined): boolean {
  const k = String(kind ?? '').trim().toLowerCase()
  return k === 'block' || k === 'session_block' || k === 'bloc' || k === 'circuit' || k === 'crosstraining'
}

function isSessionItemExerciseKind(kind: string | null | undefined): boolean {
  const k = String(kind ?? '').trim().toLowerCase()
  return k === 'exercise' || k === 'program_exercise'
}

function exerciseTitle(pe: PreviewProgramExerciseRow): string {
  return pe.exercise_library?.name?.trim() || pe.name?.trim() || 'Exercice'
}

/** Titre affiché client — jamais `session_order` encodé (ex. 10001). */
export function sessionDisplayTitle(
  session: { title?: string | null; session_order?: number | null },
  opts?: { indexInWeek?: number },
): string {
  const t = session.title?.trim()
  if (t) return t
  if (opts?.indexInWeek != null && opts.indexInWeek >= 0) {
    return `Séance ${opts.indexInWeek + 1}`
  }
  return 'Séance'
}

function blockTitle(block: PreviewSessionBlockRow): string {
  return block.title?.trim() || 'Bloc'
}

function buildUnitById(units: PreviewUnitRow[] | undefined) {
  return new Map(
    (units ?? []).map((u) => [
      u.id,
      { key: u.key, label: u.label, short_label: u.short_label },
    ]),
  )
}

function flatExerciseDetail(pe: PreviewProgramExerciseRow): string | null {
  const bits = [
    pe.sets != null ? `Séries ${pe.sets}` : null,
    pe.reps != null && String(pe.reps).trim() ? `Reps ${pe.reps}` : null,
    pe.load != null && String(pe.load).trim() ? `Kg ${pe.load}` : null,
    pe.rpe != null ? `RPE ${pe.rpe}` : null,
    pe.tempo != null && String(pe.tempo).trim() ? `Tempo ${pe.tempo}` : null,
    pe.rest_time != null && String(pe.rest_time).trim() ? `Repos ${pe.rest_time}` : null,
  ].filter(Boolean)
  return bits.length ? bits.join(' · ') : null
}

function flatBlockExerciseDetail(be: PreviewBlockExerciseRow): string | null {
  const bits = [
    be.sets != null ? `Séries ${be.sets}` : null,
    be.reps != null && String(be.reps).trim() ? `Reps ${be.reps}` : null,
    be.load_text != null && String(be.load_text).trim() ? `Kg ${be.load_text}` : null,
    be.rest_seconds != null ? `Repos ${be.rest_seconds}s` : null,
  ].filter(Boolean)
  return bits.length ? bits.join(' · ') : null
}

function rxDetail(
  prescriptions: PreviewRxRow[] | null | undefined,
  unitById: Map<string, { key: string; label: string; short_label?: string | null }>,
): string | null {
  if (!prescriptions?.length || unitById.size === 0) return null
  const lines = formatFilledPrescriptionLines(prescriptions, unitById, UNIT_SHORT_FALLBACK)
  if (!lines.length) return null
  if (lines.length === 1) return lines[0] ?? null
  return lines.map((line, i) => `S${i + 1} · ${line}`).join(' · ')
}

function exerciseDetail(
  pe: PreviewProgramExerciseRow,
  prescriptions: PreviewRxRow[] | null | undefined,
  unitById: Map<string, { key: string; label: string; short_label?: string | null }>,
): string | null {
  return rxDetail(prescriptions, unitById) ?? flatExerciseDetail(pe)
}

function blockExerciseDetail(
  be: PreviewBlockExerciseRow,
  unitById: Map<string, { key: string; label: string; short_label?: string | null }>,
): string | null {
  return rxDetail(be.prescriptions, unitById) ?? flatBlockExerciseDetail(be)
}

function blockChildren(
  blockId: string,
  structure: Pick<ProgramPreviewStructure, 'blockExercises'>,
  unitById: Map<string, { key: string; label: string; short_label?: string | null }>,
): SessionOutlineChild[] {
  return structure.blockExercises
    .filter((be) => be.session_block_id === blockId)
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    .map((be) => ({
      title: be.exercise_library?.name?.trim() || be.exercise_name?.trim() || 'Exercice',
      detail: blockExerciseDetail(be, unitById),
    }))
}

/** Blocs + exos solo, avec Rx (unités) et enfants de bloc. */
export function buildSessionOutline(
  sessionId: string,
  structure: Pick<
    ProgramPreviewStructure,
    'sessionItems' | 'sessionBlocks' | 'programExercises' | 'blockExercises' | 'units'
  >,
): SessionOutlineLine[] {
  const unitById = buildUnitById(structure.units)
  const items = structure.sessionItems
    .filter((item) => item.session_id === sessionId)
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))

  if (!items.length) {
    return structure.programExercises
      .filter((pe) => pe.session_id === sessionId)
      .sort((a, b) => (a.exercise_order ?? 0) - (b.exercise_order ?? 0))
      .map((pe) => ({
        kind: 'exercise' as const,
        title: exerciseTitle(pe),
        detail: exerciseDetail(pe, null, unitById),
      }))
  }

  const blockById = new Map(structure.sessionBlocks.map((b) => [b.id, b]))
  const peById = new Map(structure.programExercises.map((pe) => [pe.id, pe]))
  const out: SessionOutlineLine[] = []

  for (const item of items as PreviewSessionItemRow[]) {
    if (isSessionItemExerciseKind(item.kind) && item.program_exercise_id) {
      const pe = peById.get(String(item.program_exercise_id))
      if (pe) {
        out.push({
          kind: 'exercise',
          title: exerciseTitle(pe),
          detail: exerciseDetail(pe, item.prescriptions, unitById),
        })
      }
      continue
    }
    if (isSessionItemBlockKind(item.kind) && item.session_block_id) {
      const block = blockById.get(String(item.session_block_id))
      if (block) {
        const children = blockChildren(block.id, structure, unitById)
        out.push({
          kind: 'block',
          title: blockTitle(block),
          detail: null,
          children,
        })
      }
    }
  }

  return out
}

export function orderedPlanSessions(
  weeks: PreviewWeekRow[],
  sessions: PreviewSessionRow[],
): OrderedPlanSession[] {
  const sortedWeeks = weeks.slice().sort((a, b) => (a.week_order ?? 0) - (b.week_order ?? 0))
  const out: OrderedPlanSession[] = []
  for (const week of sortedWeeks) {
    const weekSessions = sessions
      .filter((s) => s.week_id === week.id)
      .sort((a, b) => (a.session_order ?? 0) - (b.session_order ?? 0))
    for (const session of weekSessions) {
      out.push({ session, week })
    }
  }
  return out
}

function parseLocalDateIso(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim())
  if (!m) return null
  const y = Number(m[1])
  const mo = Number(m[2])
  const d = Number(m[3])
  if (!y || !mo || !d) return null
  return new Date(y, mo - 1, d)
}

export function localTodayIso(now = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Jour de réalisation (actual_date, sinon date locale de finished_at). */
export function runRealizationDateIso(run: {
  actual_date?: string | null
  finished_at?: string | null
} | null | undefined): string | null {
  if (!run) return null
  const actual = String(run.actual_date ?? '').trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(actual)) return actual
  const finished = String(run.finished_at ?? '').trim()
  if (!finished) return null
  const d = new Date(finished)
  if (Number.isNaN(d.getTime())) return null
  return localTodayIso(d)
}

/**
 * Date affichée sous la séance :
 * faite → jour réalisé ; non fait / reste → jour programmé.
 */
export function sessionListDisplayDateIso(opts: {
  status: 'todo' | 'en_cours' | 'done' | 'pas_fait' | string
  plannedIso: string | null
  realizedIso: string | null
}): string | null {
  if (opts.status === 'done' && opts.realizedIso) return opts.realizedIso
  return opts.plannedIso
}

/**
 * Date de tri liste semaine (≠ affichage pour non fait) :
 * 1) faite → jour réalisé
 * 2) non fait → jour où elle a été marquée (finished_at / actual)
 * 3) sinon → jour programmé
 * À iso égal → session_order coach.
 */
export function sessionListSortDateIso(opts: {
  status: 'todo' | 'en_cours' | 'done' | 'pas_fait' | string
  plannedIso: string | null
  realizedIso: string | null
}): string | null {
  if (opts.status === 'done' && opts.realizedIso) return opts.realizedIso
  if (opts.status === 'pas_fait' && opts.realizedIso) return opts.realizedIso
  return opts.plannedIso
}

/** Tri chronologique ; même jour → ordre coach (session_order). */
export function compareSessionListByDisplayDate(
  a: { displayIso: string | null; sessionOrder: number },
  b: { displayIso: string | null; sessionOrder: number },
): number {
  const isoA = a.displayIso ?? '9999-99-99'
  const isoB = b.displayIso ?? '9999-99-99'
  if (isoA !== isoB) return isoA.localeCompare(isoB)
  return a.sessionOrder - b.sessionOrder
}

/** Semaine 0-based depuis start_date (jour 0 = start). */
export function planWeekOrderAtDate(
  startDateIso: string,
  dateIso: string,
  maxWeekOrder: number,
): number {
  const start = parseLocalDateIso(startDateIso)
  const date = parseLocalDateIso(dateIso)
  if (!start || !date) return 0
  const days = Math.floor((date.getTime() - start.getTime()) / (24 * 60 * 60 * 1000))
  if (days < 0) return 0
  const week = Math.floor(days / 7)
  const max = Math.max(0, maxWeekOrder)
  return Math.min(week, max)
}

export function sessionDateIsoForPlan(opts: {
  startDate: string | null
  isCalendar: boolean
  weekOrder: number
  sessionOrder: number
}): string | null {
  if (!opts.startDate || !opts.isCalendar) return null
  const { day } = decodeDaySessionOrder(opts.sessionOrder)
  return dateIsoForPlanDay(opts.startDate, day, opts.weekOrder)
}

function isCompletedRunStyle(style: string): boolean {
  return style !== 'en_cours'
}

export function pickHomeFocusSession(opts: {
  weeks: PreviewWeekRow[]
  sessions: PreviewSessionRow[]
  structure: Pick<
    ProgramPreviewStructure,
    'sessionItems' | 'sessionBlocks' | 'programExercises' | 'blockExercises' | 'units'
  >
  startDate: string | null
  isCalendar: boolean
  runs: PlanRunLite[]
  planId?: string | null
  /** YYYY-MM-DD local — défaut = aujourd’hui. */
  todayIso?: string
}): HomeFocusSession | null {
  const ordered = orderedPlanSessions(opts.weeks, opts.sessions)
  if (!ordered.length) return null

  const today = opts.todayIso ?? localTodayIso()
  const weekById = new Map(opts.weeks.map((w) => [w.id, w]))

  const planRuns = opts.planId
    ? opts.runs.filter((r) => !r.plan_id || r.plan_id === opts.planId)
    : opts.runs

  function toFocus(
    mode: 'en_cours' | 'next',
    session: PreviewSessionRow,
    week: PreviewWeekRow | null,
    runId: string | null,
  ): HomeFocusSession {
    return {
      mode,
      session,
      week,
      runId,
      outline: buildSessionOutline(session.id, opts.structure),
      dateIso: week
        ? sessionDateIsoForPlan({
            startDate: opts.startDate,
            isCalendar: opts.isCalendar,
            weekOrder: week.week_order ?? 0,
            sessionOrder: session.session_order ?? 0,
          })
        : null,
    }
  }

  const enCours = planRuns.find((r) => r.style === 'en_cours' && r.source_session_id) ?? null
  if (enCours?.source_session_id) {
    const found = ordered.find((o) => o.session.id === enCours.source_session_id)
    const session = found?.session ?? opts.sessions.find((s) => s.id === enCours.source_session_id)
    if (session) {
      const week = found?.week ?? weekById.get(session.week_id) ?? null
      return toFocus('en_cours', session, week, enCours.id)
    }
  }

  /** Faite = run terminé (fait / édité / pas fait), pas en_cours. */
  const doneIds = new Set(
    planRuns
      .filter((r) => r.source_session_id && isCompletedRunStyle(r.style))
      .map((r) => r.source_session_id as string),
  )

  const candidates = ordered
    .filter(({ session }) => !doneIds.has(session.id))
    .map(({ session, week }) => ({
      session,
      week,
      dateIso: sessionDateIsoForPlan({
        startDate: opts.startDate,
        isCalendar: opts.isCalendar,
        weekOrder: week.week_order ?? 0,
        sessionOrder: session.session_order ?? 0,
      }),
    }))

  if (!candidates.length) return null

  // 1) Séance du jour non faite → c’est la « prochaine »
  const todayHit = candidates.find((c) => c.dateIso === today)
  if (todayHit) {
    return toFocus('next', todayHit.session, todayHit.week, null)
  }

  // 2) Sinon première séance à venir (date ≥ aujourd’hui)
  const upcoming = candidates.find((c) => c.dateIso && c.dateIso >= today)
  if (upcoming) {
    return toFocus('next', upcoming.session, upcoming.week, null)
  }

  // 3) Mode hors calendrier / sans dates : 1ʳᵉ non faite dans l’ordre programme
  const first = candidates[0]!
  return toFocus('next', first.session, first.week, null)
}

export function isValidStartDateIso(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  return parseLocalDateIso(value) !== null
}
