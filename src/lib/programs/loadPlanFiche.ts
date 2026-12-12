import type { SupabaseClient } from '@supabase/supabase-js'

import {
  isSessionDoneLate,
  reconcileCalendarPlanPasFait,
} from '@/src/lib/client-portal/calendarPlanTiming'
import { runRealizationDateIso } from '@/src/lib/client-portal/planSessions'
import {
  type SessionRunRealized,
  type SessionRunSnapshot,
  type SessionRunStyle,
  buildSessionSnapshot,
} from '@/src/lib/client-portal/sessionRuns'
import { fetchProgramPreviewStructure } from '@/src/lib/fetchProgramPreviewStructure'
import {
  buildRunCompositionItems,
  complianceDotClass,
  complianceLabel,
  complianceTextClass,
  styleToLevel,
  type ComplianceLevel,
  type PlanFicheBlockExerciseView,
  type PlanFicheBlockView,
  type PlanFicheDemandLine,
  type PlanFicheExerciseView,
  type PlanFicheItemView,
  type PlanFicheRealizedLine,
  type PlanFicheRealizedRow,
} from '@/src/lib/sessions/runCompositionView'

export type {
  ComplianceLevel,
  PlanFicheBlockExerciseView,
  PlanFicheBlockView,
  PlanFicheDemandLine,
  PlanFicheExerciseView,
  PlanFicheItemView,
  PlanFicheRealizedLine,
  PlanFicheRealizedRow,
}
export { complianceDotClass, complianceLabel, complianceTextClass }

export type PlanFicheSessionView = {
  key: string
  sessionId: string | null
  runId: string | null
  title: string
  scheduledDate: string | null
  actualDate: string | null
  style: SessionRunStyle | null
  level: ComplianceLevel
  isFuture: boolean
  /** Faite après le jour prévu (calendrier). */
  isLate: boolean
  sessionComment: string | null
  coachComments: PlanFicheCoachComment[]
  items: PlanFicheItemView[]
}

export type PlanFicheCoachComment = {
  id: string
  text: string
  createdAt: string
}

export type PlanFicheWeekView = {
  weekIndex: number
  label: string
  sessions: PlanFicheSessionView[]
}

export type PlanFicheData = {
  planId: string
  /** Instance client (éditable) — ou template legacy. */
  programId: string | null
  /** Template hub d’origine (si photocopie). */
  templateProgramId: string | null
  programTitle: string
  clientId: string
  clientLabel: string
  status: string
  startLabel: string
  weeks: PlanFicheWeekView[]
}

function displayName(c: {
  first_name: string | null
  last_name: string | null
  email: string
}) {
  const n = [c.first_name, c.last_name].filter(Boolean).join(' ').trim()
  return n || c.email
}

function formatDate(iso: string | null | undefined) {
  if (!iso) return '—'
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

type RunRow = {
  id: string
  source_session_id: string | null
  title: string | null
  scheduled_date: string | null
  actual_date: string | null
  finished_at: string | null
  style: string
  snapshot: SessionRunSnapshot | null
  realized: SessionRunRealized | null
  comment: string | null
  coach_comments: unknown
}

function parseCoachComments(raw: unknown): PlanFicheCoachComment[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((c) => {
      if (!c || typeof c !== 'object') return null
      const o = c as Record<string, unknown>
      const text = typeof o.text === 'string' ? o.text.trim() : ''
      const createdAt = typeof o.created_at === 'string' ? o.created_at : ''
      const id = typeof o.id === 'string' ? o.id : createdAt || text
      if (!text) return null
      return { id, text, createdAt }
    })
    .filter(Boolean) as PlanFicheCoachComment[]
}

/** Fiche plan client — données réelles (runs + structure programme). */
export async function loadPlanFiche(
  supabase: SupabaseClient,
  coachId: string,
  planId: string,
): Promise<PlanFicheData | null> {
  let planQ = await supabase
    .from('client_fitness_plans')
    .select(
      'id, status, start_date, is_calendar, created_at, source_program_id, template_program_id, client_id, programs!client_fitness_plans_source_program_id_fkey(title), clients(first_name, last_name, email)',
    )
    .eq('id', planId)
    .eq('coach_id', coachId)
    .maybeSingle()

  if (
    planQ.error &&
    /template_program_id|more than one relationship|Could not embed|is_calendar/i.test(
      planQ.error.message,
    )
  ) {
    planQ = await supabase
      .from('client_fitness_plans')
      .select(
        'id, status, start_date, is_calendar, created_at, source_program_id, client_id, programs!client_fitness_plans_source_program_id_fkey(title), clients(first_name, last_name, email)',
      )
      .eq('id', planId)
      .eq('coach_id', coachId)
      .maybeSingle()
  }

  if (planQ.error) throw new Error(planQ.error.message)
  const plan = planQ.data
  if (!plan) return null

  const program = plan.programs as unknown as { title: string | null } | null
  const client = plan.clients as unknown as {
    first_name: string | null
    last_name: string | null
    email: string
  } | null

  let structure: Awaited<ReturnType<typeof fetchProgramPreviewStructure>> | null = null
  if (plan.source_program_id) {
    try {
      structure = await fetchProgramPreviewStructure(supabase, plan.source_program_id)
    } catch {
      structure = null
    }
  }

  const planIsCalendar = Boolean((plan as { is_calendar?: boolean | null }).is_calendar)
  if (
    planIsCalendar &&
    plan.start_date &&
    plan.source_program_id &&
    structure &&
    plan.client_id
  ) {
    await reconcileCalendarPlanPasFait(supabase, {
      plan: {
        id: plan.id,
        client_id: plan.client_id,
        coach_id: coachId,
        start_date: plan.start_date,
        is_calendar: true,
        source_program_id: plan.source_program_id,
        status: plan.status,
      },
      structure,
    })
  }

  const { data: runs, error: rErr } = await supabase
    .from('session_runs')
    .select(
      'id, source_session_id, title, scheduled_date, actual_date, finished_at, style, snapshot, realized, comment, coach_comments',
    )
    .eq('plan_id', planId)
    .eq('coach_id', coachId)
    .order('scheduled_date', { ascending: true })

  if (rErr) throw new Error(rErr.message)

  const runRows = (runs ?? []) as unknown as RunRow[]
  const runBySession = new Map<string, RunRow>()
  for (const r of runRows) {
    if (r.source_session_id) runBySession.set(r.source_session_id, r)
  }

  let weeks: PlanFicheWeekView[] = []

  if (plan.source_program_id) {
    const { data: weekRows, error: wErr } = await supabase
      .from('program_weeks')
      .select('id, week_order, title, sessions(id, title, session_order)')
      .eq('program_id', plan.source_program_id)
      .order('week_order', { ascending: true })

    if (wErr) throw new Error(wErr.message)

    const previewSessions = structure?.sessions ?? []

    weeks = (weekRows ?? []).map((w, wi) => {
      const sessionsRaw = (w.sessions ?? []) as {
        id: string
        title: string | null
        session_order: number | null
      }[]
      const sessionOrderById = new Map(
        sessionsRaw.map((s) => [s.id, s.session_order ?? 0] as const),
      )
      const sessions = [...sessionsRaw]
        .sort((a, b) => (a.session_order ?? 0) - (b.session_order ?? 0))
        .map((s) => {
          const run = runBySession.get(s.id)
          const isFuture = !run
          let snapshot = (run?.snapshot as SessionRunSnapshot | null) ?? null
          if (!snapshot && structure) {
            const preview = previewSessions.find((ps) => ps.id === s.id)
            if (preview) snapshot = buildSessionSnapshot(preview, structure)
          }
          const realized = (run?.realized as SessionRunRealized | null) ?? null
          const style = (run?.style as SessionRunStyle | null) ?? null
          const scheduledDate = run?.scheduled_date ?? null
          const actualDate = runRealizationDateIso(run) ?? run?.actual_date ?? null
          return {
            key: run?.id ?? s.id,
            sessionId: s.id,
            runId: run?.id ?? null,
            title: run?.title?.trim() || s.title?.trim() || 'Séance',
            scheduledDate,
            actualDate,
            style,
            level: styleToLevel(style, isFuture),
            isFuture,
            isLate: isSessionDoneLate(scheduledDate, actualDate),
            sessionComment: run?.comment ?? null,
            coachComments: parseCoachComments(run?.coach_comments),
            items: buildRunCompositionItems(snapshot, realized, { isFuture }),
          } satisfies PlanFicheSessionView
        })
        .sort((a, b) => {
          // Faites / non fait → jour d’action ; sinon programmé ; même jour → ordre coach
          const actionA =
            a.style === 'fait' ||
            a.style === 'fait_edite' ||
            a.style === 'libre' ||
            a.style === 'pas_fait'
          const actionB =
            b.style === 'fait' ||
            b.style === 'fait_edite' ||
            b.style === 'libre' ||
            b.style === 'pas_fait'
          const isoA =
            (actionA ? a.actualDate : null) || a.scheduledDate || a.actualDate || '9999-99-99'
          const isoB =
            (actionB ? b.actualDate : null) || b.scheduledDate || b.actualDate || '9999-99-99'
          if (isoA !== isoB) return isoA.localeCompare(isoB)
          const oa = a.sessionId ? sessionOrderById.get(a.sessionId) ?? 0 : 0
          const ob = b.sessionId ? sessionOrderById.get(b.sessionId) ?? 0 : 0
          return oa - ob
        })

      return {
        weekIndex: wi,
        label: w.title?.trim() || `S${(w.week_order ?? wi) + 1}`,
        sessions,
      }
    })
  }

  // Fallback : uniquement les runs (si pas de structure programme)
  if (!weeks.length && runRows.length) {
    weeks = [
      {
        weekIndex: 0,
        label: 'S1',
        sessions: runRows.map((run) => {
          const isFuture = false
          const style = run.style as SessionRunStyle
          return {
            key: run.id,
            sessionId: run.source_session_id,
            runId: run.id,
            title: run.title?.trim() || 'Séance',
            scheduledDate: run.scheduled_date,
            actualDate: run.actual_date,
            style,
            level: styleToLevel(style, isFuture),
            isFuture,
            isLate: isSessionDoneLate(run.scheduled_date, run.actual_date),
            sessionComment: run.comment,
            coachComments: parseCoachComments(run.coach_comments),
            items: buildRunCompositionItems(run.snapshot, run.realized, { isFuture }),
          }
        }),
      },
    ]
  }

  // Runs orphelins (session plus dans le programme) → collés en fin de S1 ou nouvelle semaine
  const knownSessionIds = new Set(
    weeks.flatMap((w) => w.sessions.map((s) => s.sessionId).filter(Boolean) as string[]),
  )
  const orphans = runRows.filter(
    (r) => r.source_session_id && !knownSessionIds.has(r.source_session_id),
  )
  if (orphans.length) {
    if (!weeks.length) {
      weeks.push({ weekIndex: 0, label: 'S1', sessions: [] })
    }
    for (const run of orphans) {
      weeks[0]!.sessions.push({
        key: run.id,
        sessionId: run.source_session_id,
        runId: run.id,
        title: run.title?.trim() || 'Séance',
        scheduledDate: run.scheduled_date,
        actualDate: run.actual_date,
        style: run.style as SessionRunStyle,
        level: styleToLevel(run.style as SessionRunStyle, false),
        isFuture: false,
        isLate: isSessionDoneLate(run.scheduled_date, run.actual_date),
        sessionComment: run.comment,
        coachComments: parseCoachComments(run.coach_comments),
        items: buildRunCompositionItems(run.snapshot, run.realized, { isFuture: false }),
      })
    }
  }

  const startIso = plan.start_date ?? plan.created_at

  const templateProgramId =
    ((plan as { template_program_id?: string | null }).template_program_id as
      | string
      | null) || null

  return {
    planId: plan.id,
    programId: plan.source_program_id,
    templateProgramId,
    programTitle: program?.title?.trim() || 'Programme',
    clientId: plan.client_id,
    clientLabel: client ? displayName(client) : 'Client',
    status: plan.status,
    startLabel: formatDate(startIso),
    weeks,
  }
}
