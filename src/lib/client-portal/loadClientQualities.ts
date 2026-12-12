import {
  requireClientPortal,
  type ClientPortalContext,
} from '@/src/lib/client-portal/context'
import {
  buildQualitiesFromRuns,
  emptyQualitiesLand,
  type QualitiesLandData,
} from '@/src/lib/client-portal/qualitiesLand'
import { type SessionRunRow } from '@/src/lib/client-portal/sessionRuns'
import { createClient } from '@/src/lib/supabase/server'

export async function loadClientQualities(
  slug: string
): Promise<{ ctx: ClientPortalContext; qualities: QualitiesLandData }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const ctx = await requireClientPortal(supabase, slug, user?.id)

  const { data: runsRaw } = await supabase
    .from('session_runs')
    .select(
      'id, title, style, actual_date, finished_at, started_at, created_at, snapshot, realized',
    )
    .eq('client_id', ctx.client.id)
    .is('deleted_at', null)
    .neq('style', 'en_cours')
    .order('finished_at', { ascending: false })
    .limit(120)

  const runs = (runsRaw ?? []) as unknown as SessionRunRow[]

  const exerciseIds = new Set<string>()
  for (const run of runs) {
    for (const item of run.snapshot?.items ?? []) {
      if (item.kind === 'exercise') {
        if (item.exercise_id) exerciseIds.add(item.exercise_id)
      } else {
        for (const ex of item.exercises) {
          if (ex.exercise_id) exerciseIds.add(ex.exercise_id)
        }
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

  const qualities =
    runs.length > 0 ? buildQualitiesFromRuns(runs, muscleByExerciseId) : emptyQualitiesLand()

  return { ctx, qualities }
}
