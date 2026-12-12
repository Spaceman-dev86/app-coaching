import type { SupabaseClient } from '@supabase/supabase-js'

import type { ClientPortalContext } from './context'
import {
  buildSessionReceiptStats,
  type ClientBodyForKcal,
  type SessionReceiptStats,
} from './receiptStats'
import type {
  SessionRunRealized,
  SessionRunRow,
  SessionRunSnapshot,
} from './sessionRuns'

export type SessionReceiptPayload = {
  runId: string
  sessionTitle: string
  programLabel: string | null
  startedAt: string | null
  finishedAt: string | null
  stats: SessionReceiptStats
  primaryColor: string
  secondaryColor: string
  appName: string
  logoUrl: string | null
  clientName: string
  clientPhotoUrl: string | null
  coachName: string
  slug: string
}

/** Charge le payload reçu partageable — null si run absent / encore en cours. */
export async function loadSessionReceiptPayload(
  supabase: SupabaseClient,
  ctx: ClientPortalContext,
  runId: string,
): Promise<SessionReceiptPayload | null> {
  const id = runId.trim()
  if (!id) return null

  const { data: runRaw } = await supabase
    .from('session_runs')
    .select(
      'id, title, style, source, source_session_id, scheduled_date, actual_date, started_at, finished_at, created_at, snapshot, realized',
    )
    .eq('id', id)
    .eq('client_id', ctx.client.id)
    .is('deleted_at', null)
    .maybeSingle()

  if (!runRaw) return null
  if ((runRaw as { style: string }).style === 'en_cours') return null

  const run = runRaw as unknown as SessionRunRow
  const snapshot = run.snapshot as SessionRunSnapshot | null
  const realized = run.realized as SessionRunRealized | null

  const { data: clientBody } = await supabase
    .from('clients')
    .select('weight_kg, height_cm, sex, birth_date')
    .eq('id', ctx.client.id)
    .maybeSingle()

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

  const { data: publicProfile } = await supabase
    .from('coach_public_profile')
    .select('public_name, photo_url')
    .eq('coach_id', ctx.coachId)
    .maybeSingle()

  let programLabel: string | null = null
  if (run.source_session_id) {
    const { data: sess } = await supabase
      .from('sessions')
      .select('week_id, title')
      .eq('id', run.source_session_id)
      .maybeSingle()
    if (sess?.week_id) {
      const { data: week } = await supabase
        .from('program_weeks')
        .select('title, program_id, week_order')
        .eq('id', sess.week_id)
        .maybeSingle()
      if (week?.program_id) {
        const { data: program } = await supabase
          .from('programs')
          .select('title')
          .eq('id', week.program_id)
          .maybeSingle()
        const weekLabel = week.title?.trim() || `Semaine ${(week.week_order ?? 0) + 1}`
        programLabel = [program?.title?.trim(), weekLabel].filter(Boolean).join(' · ') || null
      }
    }
  }

  const stats = buildSessionReceiptStats({
    snapshot,
    realized,
    startedAt: run.started_at,
    finishedAt: run.finished_at,
    body: (clientBody as ClientBodyForKcal | null) ?? null,
    muscleByExerciseId,
  })

  const clientName = [ctx.client.first_name, ctx.client.last_name]
    .map((s) => s?.trim())
    .filter(Boolean)
    .join(' ')

  return {
    runId: run.id,
    sessionTitle: snapshot?.title?.trim() || run.title?.trim() || 'Séance',
    programLabel,
    startedAt: run.started_at,
    finishedAt: run.finished_at,
    stats,
    primaryColor: ctx.primaryColor,
    secondaryColor: ctx.secondaryColor,
    appName: ctx.appName,
    logoUrl: ctx.logoUrl,
    clientName,
    clientPhotoUrl: ctx.client.avatar_url,
    coachName: publicProfile?.public_name?.trim() || ctx.appName,
    slug: ctx.slug,
  }
}
