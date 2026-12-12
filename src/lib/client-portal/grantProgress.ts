import { resolveProgramIds, type PrestationContentLinkRow } from '../prestations/contentLinks'
import type { createClient } from '../supabase/server'

type Supabase = Awaited<ReturnType<typeof createClient>>

const DONE_STYLES = new Set(['fait', 'fait_edite'])

export type GrantFitnessProgress = {
  sessionsDone: number
  sessionsTotal: number
  sessionsLeft: number
  percent: number
  planTitles: string[]
}

function progressPct(done: number, total: number) {
  if (total <= 0) return 0
  return Math.min(100, Math.round((done / total) * 100))
}

/**
 * Progrès fitness d’un grant : plans liés (grant_id ou templates presta)
 * + runs fait / fait_edite hors libre.
 */
export async function loadGrantFitnessProgress(
  supabase: Supabase,
  opts: {
    clientId: string
    grantId: string
    prestation: PrestationContentLinkRow | null | undefined
    /** Si true et aucun plan lié, prend les plans actifs du client. */
    fallbackActivePlans?: boolean
  }
): Promise<GrantFitnessProgress> {
  const empty: GrantFitnessProgress = {
    sessionsDone: 0,
    sessionsTotal: 0,
    sessionsLeft: 0,
    percent: 0,
    planTitles: [],
  }

  const templateIds = resolveProgramIds(opts.prestation)

  type PlanRow = {
    id: string
    source_program_id: string | null
    template_program_id: string | null
    status: string
    programs: { title?: string } | { title?: string }[] | null
  }

  const select =
    'id, source_program_id, template_program_id, status, programs:source_program_id(title)'

  const { data: byGrant } = await supabase
    .from('client_fitness_plans')
    .select(select)
    .eq('client_id', opts.clientId)
    .eq('grant_id', opts.grantId)

  let plans = (byGrant ?? []) as PlanRow[]

  if (!plans.length && templateIds.length) {
    const { data: byTemplate } = await supabase
      .from('client_fitness_plans')
      .select(select)
      .eq('client_id', opts.clientId)
      .or(
        `template_program_id.in.(${templateIds.join(',')}),source_program_id.in.(${templateIds.join(',')})`
      )

    plans = (byTemplate ?? []) as PlanRow[]
  }

  if (!plans.length && opts.fallbackActivePlans) {
    const { data: active } = await supabase
      .from('client_fitness_plans')
      .select(select)
      .eq('client_id', opts.clientId)
      .in('status', ['active', 'in_progress', 'started', 'waiting'])

    plans = (active ?? []) as PlanRow[]
  }

  if (!plans.length) {
    return empty
  }

  const programIds = [
    ...new Set(plans.map((p) => p.source_program_id).filter((id): id is string => Boolean(id))),
  ]
  if (!programIds.length) return empty

  const { data: weeks } = await supabase
    .from('program_weeks')
    .select('program_id, sessions(id)')
    .in('program_id', programIds)

  let sessionsTotal = 0
  for (const w of weeks ?? []) {
    const n = Array.isArray(w.sessions) ? w.sessions.length : 0
    sessionsTotal += n
  }

  const planIds = plans.map((p) => p.id)
  const { data: runs } = await supabase
    .from('session_runs')
    .select('plan_id, source_session_id, style, source')
    .eq('client_id', opts.clientId)
    .in('plan_id', planIds)
    .is('deleted_at', null)

  const doneSessions = new Set<string>()
  for (const r of runs ?? []) {
    const style = String(r.style ?? '')
    const sid = r.source_session_id as string | null
    if (!sid || r.source === 'libre') continue
    if (!DONE_STYLES.has(style)) continue
    doneSessions.add(sid)
  }

  const sessionsDone = doneSessions.size
  const sessionsLeft = Math.max(0, sessionsTotal - sessionsDone)

  const planTitles = plans
    .map((p) => {
      const prog = Array.isArray(p.programs) ? p.programs[0] : p.programs
      return prog?.title?.trim() || null
    })
    .filter((t): t is string => Boolean(t))

  return {
    sessionsDone,
    sessionsTotal,
    sessionsLeft,
    percent: progressPct(sessionsDone, sessionsTotal),
    planTitles: [...new Set(planTitles)],
  }
}
