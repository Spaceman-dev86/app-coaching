import type { SupabaseClient } from '@supabase/supabase-js'

import type { SessionRunSnapshot } from '@/src/lib/client-portal/sessionRuns'

/** Ids `exercise_library` présents dans le snapshot (exos libres + exos de blocs). */
export function collectSnapshotExerciseLibraryIds(snapshot: SessionRunSnapshot): string[] {
  const ids = new Set<string>()
  for (const item of snapshot.items) {
    if (item.kind === 'exercise') {
      const id = String(item.exercise_id ?? '').trim()
      if (id) ids.add(id)
      continue
    }
    for (const ex of item.exercises) {
      const id = String(ex.exercise_id ?? '').trim()
      if (id) ids.add(id)
    }
  }
  return Array.from(ids)
}

/** Applique un map exercise_library.id → tracks_external_load sur un snapshot figé. */
export function applyTracksExternalLoadFlags(
  snapshot: SessionRunSnapshot,
  flagByExerciseId: Map<string, boolean>,
): SessionRunSnapshot {
  if (!flagByExerciseId.size) return snapshot
  let changed = false
  const items = snapshot.items.map((item) => {
    if (item.kind === 'exercise') {
      const id = String(item.exercise_id ?? '').trim()
      const flag = id ? flagByExerciseId.get(id) : undefined
      if (!flag || item.tracks_external_load) return item
      changed = true
      return { ...item, tracks_external_load: true }
    }
    let exercisesChanged = false
    const exercises = item.exercises.map((ex) => {
      const id = String(ex.exercise_id ?? '').trim()
      const flag = id ? flagByExerciseId.get(id) : undefined
      if (!flag || ex.tracks_external_load) return ex
      exercisesChanged = true
      return { ...ex, tracks_external_load: true }
    })
    if (!exercisesChanged) return item
    changed = true
    return { ...item, exercises }
  })
  return changed ? { ...snapshot, items } : snapshot
}

/** Enrichit un run en cours avec le flag live (snapshots antérieurs à la colonne). */
export async function enrichSnapshotTracksExternalLoad(
  supabase: SupabaseClient,
  snapshot: SessionRunSnapshot,
): Promise<SessionRunSnapshot> {
  const ids = collectSnapshotExerciseLibraryIds(snapshot)
  if (!ids.length) return snapshot

  const flagByExerciseId = new Map<string, boolean>()
  for (let i = 0; i < ids.length; i += 120) {
    const chunk = ids.slice(i, i + 120)
    const { data, error } = await supabase
      .from('exercise_library')
      .select('id,tracks_external_load')
      .in('id', chunk)
      .is('deleted_at', null)
    if (error) throw error
    for (const row of (data ?? []) as { id: string; tracks_external_load?: boolean | null }[]) {
      if (row.tracks_external_load) flagByExerciseId.set(row.id, true)
    }
  }

  return applyTracksExternalLoadFlags(snapshot, flagByExerciseId)
}
