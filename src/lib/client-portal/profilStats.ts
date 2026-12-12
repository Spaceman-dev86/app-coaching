import { countUnopenedForClient } from '../bilans/bilans'
import type { createClient } from '../supabase/server'
import { startOfWeekMonday, toIsoDate } from './weekCalendar'

type Supabase = Awaited<ReturnType<typeof createClient>>

export type ClientProfilStats = {
  sessionsDone: number
  sessionsThisWeek: number
  bilansOpen: number
  grantsActive: number
}

/**
 * Stats hub Profil — données existantes, pas de nouvelle table.
 * Séances = runs terminées (finished_at), hors soft-delete / en_cours.
 */
export async function loadClientProfilStats(
  supabase: Supabase,
  clientId: string
): Promise<ClientProfilStats> {
  const weekStart = toIsoDate(startOfWeekMonday(new Date()))

  const [{ data: runsRaw }, bilansOpen, grantsCountRes] = await Promise.all([
    supabase
      .from('session_runs')
      .select('id, finished_at, actual_date, style')
      .eq('client_id', clientId)
      .is('deleted_at', null)
      .not('finished_at', 'is', null),
    countUnopenedForClient(supabase, clientId).catch(() => 0),
    supabase
      .from('client_grants')
      .select('id', { count: 'exact', head: true })
      .eq('client_id', clientId)
      .eq('status', 'active'),
  ])

  const runs = (runsRaw ?? []) as Array<{
    id: string
    finished_at: string | null
    actual_date: string | null
    style: string | null
  }>

  const finished = runs.filter((r) => r.style !== 'en_cours' && r.finished_at)
  const sessionsDone = finished.length
  const sessionsThisWeek = finished.filter((r) => {
    const day = r.actual_date || (r.finished_at ? r.finished_at.slice(0, 10) : null)
    return day != null && day >= weekStart
  }).length

  const grantsActive = grantsCountRes.count

  return {
    sessionsDone,
    sessionsThisWeek,
    bilansOpen,
    grantsActive: grantsActive ?? 0,
  }
}
