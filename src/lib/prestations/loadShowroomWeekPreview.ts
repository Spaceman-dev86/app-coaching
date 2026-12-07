import type { SupabaseClient } from '@supabase/supabase-js'

import { decodeDaySessionOrder } from '../programs/builderDayOrder'

export const SHOWROOM_DAY_LABELS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'] as const

/** Entrée d’aperçu : bloc (titre seul) ou exo hors bloc. */
export type ShowroomWeekSessionItemPreview = {
  id: string
  kind: 'block' | 'exercise'
  title: string
}

export type ShowroomWeekSessionPreview = {
  id: string
  title: string
  items: ShowroomWeekSessionItemPreview[]
}

export type ShowroomWeekDayPreview = {
  dayIndex: number
  label: string
  sessions: ShowroomWeekSessionPreview[]
}

export type ShowroomWeekPreview = {
  id: string
  title: string
  weekOrder: number
  days: ShowroomWeekDayPreview[]
}

export type ShowroomWeekOption = {
  id: string
  programId: string
  title: string
  weekOrder: number
}

/** Liste des semaines d’un (ou plusieurs) programmes pour le sélecteur coach. */
export async function loadShowroomWeekOptions(
  supabase: SupabaseClient,
  programIds: string[],
): Promise<ShowroomWeekOption[]> {
  const ids = [...new Set(programIds.map((id) => String(id ?? '').trim()).filter(Boolean))]
  if (!ids.length) return []

  const { data } = await supabase
    .from('program_weeks')
    .select('id, program_id, title, week_order')
    .in('program_id', ids)
    .order('week_order', { ascending: true })

  return ((data ?? []) as Array<{
    id: string
    program_id: string
    title: string | null
    week_order: number | null
  }>).map((w) => ({
    id: w.id,
    programId: w.program_id,
    title: String(w.title ?? '').trim() || `Semaine ${(w.week_order ?? 0) + 1}`,
    weekOrder: w.week_order ?? 0,
  }))
}

function buildWeekPreview(
  week: { id: string; title: string | null; week_order: number | null },
  sessions: ShowroomWeekSessionPreview[],
  sessionOrders: Map<string, number>,
): ShowroomWeekPreview {
  const byDay = new Map<number, ShowroomWeekSessionPreview[]>()
  for (let d = 0; d < 7; d++) byDay.set(d, [])

  const ordered = sessions.slice().sort((a, b) => {
    const ao = sessionOrders.get(a.id) ?? 0
    const bo = sessionOrders.get(b.id) ?? 0
    return ao - bo
  })

  for (const s of ordered) {
    const { day } = decodeDaySessionOrder(sessionOrders.get(s.id) ?? 0)
    const list = byDay.get(day) ?? []
    list.push(s)
    byDay.set(day, list)
  }

  const days: ShowroomWeekDayPreview[] = SHOWROOM_DAY_LABELS.map((label, dayIndex) => ({
    dayIndex,
    label,
    sessions: byDay.get(dayIndex) ?? [],
  }))

  return {
    id: week.id,
    title: String(week.title ?? '').trim() || `Semaine ${(week.week_order ?? 0) + 1}`,
    weekOrder: week.week_order ?? 0,
    days,
  }
}

/** Aperçu compact Lun→Dim pour la popup showroom. */
export async function loadShowroomWeekPreview(
  supabase: SupabaseClient,
  weekId: string | null | undefined,
): Promise<ShowroomWeekPreview | null> {
  const id = String(weekId ?? '').trim()
  if (!id) return null
  const map = await loadShowroomWeekPreviews(supabase, [id])
  return map[id] ?? null
}

/**
 * Charge plusieurs aperçus semaine.
 * Composition = `session_items` : blocs (titre) + exos hors bloc (titre) — pas les exos dans un bloc.
 */
export async function loadShowroomWeekPreviews(
  supabase: SupabaseClient,
  weekIds: string[],
): Promise<Record<string, ShowroomWeekPreview>> {
  const ids = [...new Set(weekIds.map((id) => String(id ?? '').trim()).filter(Boolean))]
  if (!ids.length) return {}

  const { data: weeksRaw } = await supabase
    .from('program_weeks')
    .select('id, title, week_order')
    .in('id', ids)

  const weeks = (weeksRaw ?? []) as Array<{
    id: string
    title: string | null
    week_order: number | null
  }>
  if (!weeks.length) return {}

  const { data: sessionsRaw } = await supabase
    .from('sessions')
    .select('id, title, session_order, week_id')
    .in('week_id', weeks.map((w) => w.id))
    .order('session_order', { ascending: true })

  const sessions = (sessionsRaw ?? []) as Array<{
    id: string
    title: string | null
    session_order: number
    week_id: string
  }>

  const sessionIds = sessions.map((s) => s.id)
  const sessionOrders = new Map(sessions.map((s) => [s.id, s.session_order]))
  const itemsBySession = new Map<string, ShowroomWeekSessionItemPreview[]>()

  if (sessionIds.length) {
    const { data: itemsRaw } = await supabase
      .from('session_items')
      .select('id, session_id, position, kind, program_exercise_id, session_block_id')
      .in('session_id', sessionIds)
      .order('position', { ascending: true })

    const items = (itemsRaw ?? []) as Array<{
      id: string
      session_id: string
      position: number
      kind: string
      program_exercise_id: string | null
      session_block_id: string | null
    }>

    const peIds = [
      ...new Set(
        items
          .filter((i) => i.kind === 'exercise' && i.program_exercise_id)
          .map((i) => i.program_exercise_id!),
      ),
    ]
    const sbIds = [
      ...new Set(
        items
          .filter((i) => i.kind === 'block' && i.session_block_id)
          .map((i) => i.session_block_id!),
      ),
    ]

    const peNameById = new Map<string, string>()
    if (peIds.length) {
      const { data: peRaw } = await supabase
        .from('program_exercises')
        .select('id, name')
        .in('id', peIds)
      for (const row of (peRaw ?? []) as Array<{ id: string; name: string | null }>) {
        const title = String(row.name ?? '').trim()
        if (title) peNameById.set(row.id, title)
      }
    }

    const sbTitleById = new Map<string, string>()
    if (sbIds.length) {
      const { data: sbRaw } = await supabase
        .from('session_blocks')
        .select('id, title')
        .in('id', sbIds)
      for (const row of (sbRaw ?? []) as Array<{ id: string; title: string | null }>) {
        sbTitleById.set(row.id, String(row.title ?? '').trim() || 'Bloc')
      }
    }

    for (const it of items.slice().sort((a, b) => a.position - b.position)) {
      if (it.kind === 'rest') continue

      if (it.kind === 'block' && it.session_block_id) {
        const list = itemsBySession.get(it.session_id) ?? []
        list.push({
          id: it.id,
          kind: 'block',
          title: sbTitleById.get(it.session_block_id) ?? 'Bloc',
        })
        itemsBySession.set(it.session_id, list)
        continue
      }

      if (it.kind === 'exercise' && it.program_exercise_id) {
        const title = peNameById.get(it.program_exercise_id)
        if (!title) continue
        const list = itemsBySession.get(it.session_id) ?? []
        list.push({
          id: it.id,
          kind: 'exercise',
          title,
        })
        itemsBySession.set(it.session_id, list)
      }
    }
  }

  const byWeek = new Map<string, ShowroomWeekSessionPreview[]>()
  for (const s of sessions) {
    const list = byWeek.get(s.week_id) ?? []
    list.push({
      id: s.id,
      title: String(s.title ?? '').trim() || 'Séance',
      items: itemsBySession.get(s.id) ?? [],
    })
    byWeek.set(s.week_id, list)
  }

  const out: Record<string, ShowroomWeekPreview> = {}
  for (const w of weeks) {
    out[w.id] = buildWeekPreview(w, byWeek.get(w.id) ?? [], sessionOrders)
  }
  return out
}
