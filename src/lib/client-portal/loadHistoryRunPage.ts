import { notFound } from 'next/navigation'

import {
  buildFavoriteSet,
} from '@/src/lib/client-portal/historyLand'
import { loadClientFavorites } from '@/src/lib/client-portal/loadClientFavorites'
import {
  buildSessionReceiptStats,
  type ClientBodyForKcal,
  type SessionReceiptStats,
} from '@/src/lib/client-portal/receiptStats'
import {
  type SessionRunRealized,
  type SessionRunRow,
  type SessionRunSnapshot,
} from '@/src/lib/client-portal/sessionRuns'
import {
  requireClientPortal,
  type ClientPortalContext,
} from '@/src/lib/client-portal/context'
import { createClient } from '@/src/lib/supabase/server'

export type HistoryRunPageData = {
  ctx: ClientPortalContext
  run: SessionRunRow
  snapshot: SessionRunSnapshot | null
  realized: SessionRunRealized | null
  stats: SessionReceiptStats
  isFavorite: boolean
  programLabel: string | null
  originLabel: string
}

export async function loadHistoryRunPage(
  slug: string,
  runId: string
): Promise<HistoryRunPageData> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const ctx = await requireClientPortal(supabase, slug, user?.id)

  const [{ data: runRaw }, favRaw, { data: clientBody }] = await Promise.all([
    supabase
      .from('session_runs')
      .select(
        'id, title, style, source, source_session_id, scheduled_date, actual_date, started_at, finished_at, created_at, snapshot, realized, comment, feedback_ressenti, feedback_note, feedback_difficulty, plan_id, client_id, coach_id, updated_at'
      )
      .eq('id', runId)
      .eq('client_id', ctx.client.id)
      .is('deleted_at', null)
      .maybeSingle(),
    loadClientFavorites(supabase, ctx.client.id),
    supabase
      .from('clients')
      .select('weight_kg, height_cm, sex, birth_date')
      .eq('id', ctx.client.id)
      .maybeSingle(),
  ])

  if (!runRaw) notFound()
  const run = runRaw as unknown as SessionRunRow
  if (run.style === 'en_cours') notFound()

  const snapshot = run.snapshot as SessionRunSnapshot | null
  const realized = run.realized as SessionRunRealized | null

  const exerciseIds = new Set<string>()
  for (const item of snapshot?.items ?? []) {
    if (item.kind === 'exercise') {
      if (item.exercise_id) exerciseIds.add(item.exercise_id)
    } else {
      for (const ex of item.exercises) {
        if (ex.exercise_id) exerciseIds.add(ex.exercise_id)
      }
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

  const stats = buildSessionReceiptStats({
    snapshot,
    realized,
    startedAt: run.started_at,
    finishedAt: run.finished_at,
    body: (clientBody ?? null) as ClientBodyForKcal | null,
    muscleByExerciseId,
  })

  const favorites = buildFavoriteSet(favRaw)
  const isFavorite = favorites.has(`session_run:${run.id}`)
  const originLabel = run.source === 'libre' ? 'Perso' : 'Coach'

  let programLabel: string | null = null
  if (run.plan_id) {
    const { data: plan } = await supabase
      .from('client_fitness_plans')
      .select('programs:source_program_id(title)')
      .eq('id', run.plan_id)
      .maybeSingle()
    const prog = plan?.programs as { title?: string } | { title?: string }[] | null
    const title = Array.isArray(prog) ? prog[0]?.title : prog?.title
    if (title?.trim()) programLabel = title.trim()
  }

  return {
    ctx,
    run,
    snapshot,
    realized,
    stats,
    isFavorite,
    programLabel,
    originLabel,
  }
}
