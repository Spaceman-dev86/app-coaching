import { notFound } from 'next/navigation'

import {
  requireClientPortal,
  type ClientPortalContext,
} from '@/src/lib/client-portal/context'
import { planProgramTitle, type ClientFitnessPlanRow } from '@/src/lib/client-portal/fitnessPlans'
import { formatVolumeKgOrT } from '@/src/lib/client-portal/historyLand'
import {
  buildSessionReceiptStats,
  formatDurationLabel,
  type ClientBodyForKcal,
} from '@/src/lib/client-portal/receiptStats'
import {
  buildSessionSnapshot,
  type SessionRunRealized,
  type SessionRunSnapshot,
  type SessionRunStyle,
} from '@/src/lib/client-portal/sessionRuns'
import { fetchProgramPreviewStructure } from '@/src/lib/fetchProgramPreviewStructure'
import {
  buildRunCompositionItems,
  styleToLevel,
  type RunCompositionItemView,
} from '@/src/lib/sessions/runCompositionView'
import { createClient } from '@/src/lib/supabase/server'

export type ClientPlanHistorySession = {
  key: string
  sessionId: string | null
  title: string
  items: RunCompositionItemView[]
}

export type ClientPlanHistoryWeek = {
  weekIndex: number
  label: string
  sessions: ClientPlanHistorySession[]
}

export type ClientPlanHistoryStats = {
  sessionsDone: number
  sessionsTotal: number
  conforme: number
  adapte: number
  nonFait: number
  tonnageKg: number
  tonnageLabel: string
  totalReps: number
  durationMin: number
  durationLabel: string | null
  kcal: number | null
  muscleGroups: string[]
}

export type ClientPlanHistoryData = {
  ctx: ClientPortalContext
  planId: string
  title: string
  rangeLabel: string
  isCalendar: boolean
  stats: ClientPlanHistoryStats
  weeks: ClientPlanHistoryWeek[]
}

type RunRow = {
  id: string
  source_session_id: string | null
  title: string | null
  style: string
  started_at: string | null
  finished_at: string | null
  actual_date: string | null
  scheduled_date: string | null
  snapshot: SessionRunSnapshot | null
  realized: SessionRunRealized | null
}

function formatDay(iso: string | null | undefined): string | null {
  if (!iso) return null
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function collectExerciseIdsFromSnapshot(snapshot: SessionRunSnapshot | null): string[] {
  const ids: string[] = []
  for (const item of snapshot?.items ?? []) {
    if (item.kind === 'exercise') {
      if (item.exercise_id) ids.push(item.exercise_id)
    } else {
      for (const ex of item.exercises) {
        if (ex.exercise_id) ids.push(ex.exercise_id)
      }
    }
  }
  return ids
}

export async function loadClientPlanHistory(
  slug: string,
  planId: string
): Promise<ClientPlanHistoryData> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const ctx = await requireClientPortal(supabase, slug, user?.id)

  const { data: planRaw } = await supabase
    .from('client_fitness_plans')
    .select(
      'id, status, is_calendar, start_date, source_program_id, created_at, programs:source_program_id(id, title, description, is_calendar)',
    )
    .eq('id', planId)
    .eq('client_id', ctx.client.id)
    .eq('status', 'done')
    .maybeSingle()

  if (!planRaw) notFound()
  const plan = planRaw as unknown as ClientFitnessPlanRow

  const [{ data: runsRaw }, { data: clientBody }] = await Promise.all([
    supabase
      .from('session_runs')
      .select(
        'id, source_session_id, title, style, started_at, finished_at, actual_date, scheduled_date, snapshot, realized',
      )
      .eq('plan_id', planId)
      .eq('client_id', ctx.client.id)
      .is('deleted_at', null)
      .order('scheduled_date', { ascending: true }),
    supabase
      .from('clients')
      .select('weight_kg, height_cm, sex, birth_date')
      .eq('id', ctx.client.id)
      .maybeSingle(),
  ])

  const runs = (runsRaw ?? []) as unknown as RunRow[]
  const body = (clientBody ?? null) as ClientBodyForKcal | null

  let structure: Awaited<ReturnType<typeof fetchProgramPreviewStructure>> | null = null
  if (plan.source_program_id) {
    try {
      structure = await fetchProgramPreviewStructure(supabase, plan.source_program_id)
    } catch {
      structure = null
    }
  }

  const exerciseIds = new Set<string>()
  for (const run of runs) {
    for (const id of collectExerciseIdsFromSnapshot(run.snapshot)) exerciseIds.add(id)
  }
  if (structure) {
    for (const pe of structure.programExercises ?? []) {
      if (pe.exercise_id) exerciseIds.add(pe.exercise_id)
    }
  }

  const muscleByExerciseId: Record<string, string | null> = {}
  if (exerciseIds.size > 0) {
    const { data: exRows } = await supabase
      .from('exercise_library')
      .select('id, muscle_group')
      .in('id', [...exerciseIds])
    for (const row of exRows ?? []) {
      muscleByExerciseId[row.id] = row.muscle_group
    }
  }

  let tonnageKg = 0
  let totalReps = 0
  let durationMin = 0
  let kcalSum = 0
  let kcalKnown = false
  const muscleSeen = new Set<string>()
  const muscleGroups: string[] = []
  let conforme = 0
  let adapte = 0
  let nonFait = 0
  let sessionsDone = 0

  for (const run of runs) {
    const style = run.style as SessionRunStyle
    const level = styleToLevel(style, false)
    if (level === 'conforme') conforme += 1
    else if (level === 'adapte') adapte += 1
    else if (level === 'non_fait') nonFait += 1

    if (style === 'fait' || style === 'fait_edite' || style === 'libre') {
      sessionsDone += 1
    }

    const stats = buildSessionReceiptStats({
      snapshot: run.snapshot,
      realized: run.realized,
      startedAt: run.started_at,
      finishedAt: run.finished_at,
      body,
      muscleByExerciseId,
    })
    tonnageKg += stats.tonnageKg
    totalReps += stats.totalReps
    if (stats.durationMin != null) durationMin += stats.durationMin
    if (stats.kcal != null) {
      kcalSum += stats.kcal
      kcalKnown = true
    }
    for (const m of stats.muscleGroups) {
      const key = m.toLowerCase()
      if (muscleSeen.has(key)) continue
      muscleSeen.add(key)
      muscleGroups.push(m)
    }
  }

  tonnageKg = Math.round(tonnageKg * 10) / 10

  const runBySession = new Map<string, RunRow>()
  for (const r of runs) {
    if (r.source_session_id) runBySession.set(r.source_session_id, r)
  }

  let weeks: ClientPlanHistoryWeek[] = []

  if (plan.source_program_id) {
    const { data: weekRows } = await supabase
      .from('program_weeks')
      .select('id, week_order, title, sessions(id, title, session_order)')
      .eq('program_id', plan.source_program_id)
      .order('week_order', { ascending: true })

    const previewSessions = structure?.sessions ?? []

    weeks = (weekRows ?? []).map((w, wi) => {
      const sessionsRaw = (w.sessions ?? []) as {
        id: string
        title: string | null
        session_order: number | null
      }[]
      const sessions = [...sessionsRaw]
        .sort((a, b) => (a.session_order ?? 0) - (b.session_order ?? 0))
        .map((s) => {
          const run = runBySession.get(s.id)
          let snapshot = (run?.snapshot as SessionRunSnapshot | null) ?? null
          if (!snapshot && structure) {
            const preview = previewSessions.find((ps) => ps.id === s.id)
            if (preview) snapshot = buildSessionSnapshot(preview, structure)
          }
          // Composition = programme envoyé → demand only (realized null)
          const items = buildRunCompositionItems(snapshot, null, { isFuture: true })
          return {
            key: s.id,
            sessionId: s.id,
            title: run?.title?.trim() || s.title?.trim() || 'Séance',
            items,
          }
        })

      return {
        weekIndex: wi,
        label: w.title?.trim() || `S${(w.week_order ?? wi) + 1}`,
        sessions,
      }
    })
  }

  if (!weeks.length && runs.length) {
    weeks = [
      {
        weekIndex: 0,
        label: 'S1',
        sessions: runs.map((run) => ({
          key: run.id,
          sessionId: run.source_session_id,
          title: run.title?.trim() || 'Séance',
          items: buildRunCompositionItems(run.snapshot, null, { isFuture: true }),
        })),
      },
    ]
  }

  const sessionsTotal =
    weeks.reduce((n, w) => n + w.sessions.length, 0) || runs.length

  const startLabel = formatDay(plan.start_date) || formatDay(plan.created_at)
  const endCandidates = runs
    .map((r) => r.finished_at || r.actual_date)
    .filter(Boolean)
    .sort()
  const endLabel = formatDay(endCandidates[endCandidates.length - 1] ?? null)
  const rangeLabel = [startLabel, endLabel].filter(Boolean).join(' → ') || 'Terminé'

  return {
    ctx,
    planId: plan.id,
    title: planProgramTitle(plan),
    rangeLabel,
    isCalendar: Boolean(plan.is_calendar),
    stats: {
      sessionsDone,
      sessionsTotal,
      conforme,
      adapte,
      nonFait,
      tonnageKg,
      tonnageLabel: tonnageKg > 0 ? formatVolumeKgOrT(tonnageKg) : '—',
      totalReps,
      durationMin,
      durationLabel: formatDurationLabel(durationMin > 0 ? durationMin : null),
      kcal: kcalKnown ? Math.round(kcalSum) : null,
      muscleGroups,
    },
    weeks,
  }
}
