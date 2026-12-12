import { ClientHistoriqueHub } from '../../../../components/client-portal/ClientHistoriqueHub'
import { type HistoryTabId } from '../../../../components/client-portal/ClientHistoryTabs'
import { ClientPortalShell } from '../../../../components/client-portal/ClientPortalShell'
import { contrastBrandFg } from '../../../../lib/coach/clientBrandTheme'
import { portalShellProps, requireClientPortal } from '../../../../lib/client-portal/context'
import { type ClientFitnessPlanRow } from '../../../../lib/client-portal/fitnessPlans'
import {
  buildFavoriteSet,
  buildHistoryCalendarDays,
  buildHistoryLandRows,
} from '../../../../lib/client-portal/historyLand'
import { loadClientFavorites } from '../../../../lib/client-portal/loadClientFavorites'
import { type SessionRunRow } from '../../../../lib/client-portal/sessionRuns'
import { createClient } from '../../../../lib/supabase/server'

/** Hub Historique — qualités = page `/historique/qualites` (pas chargées ici). */
export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }> | { slug: string }
  searchParams?: Promise<{ tab?: string }> | { tab?: string }
}

function parseTab(raw: string | undefined): HistoryTabId {
  if (raw === 'seance' || raw === 'programme') return raw
  return 'exo'
}

export default async function ClientHistoriquePage({ params, searchParams }: Props) {
  const { slug } = await Promise.resolve(params)
  const q = await Promise.resolve(searchParams ?? {})
  const tab = parseTab(typeof q.tab === 'string' ? q.tab : undefined)

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const ctx = await requireClientPortal(supabase, slug, user?.id, { user })
  const brandFg = contrastBrandFg(ctx.primaryColor)

  const needsRunBodies = tab === 'exo'
  const [{ data: runsRaw }, favRaw, { data: plansRaw }] = await Promise.all([
    supabase
      .from('session_runs')
      .select(
        needsRunBodies
          ? 'id, title, style, source_session_id, actual_date, finished_at, started_at, created_at, source, snapshot, realized'
          : 'id, title, style, source_session_id, actual_date, finished_at, started_at, created_at, source',
      )
      .eq('client_id', ctx.client.id)
      .is('deleted_at', null)
      .neq('style', 'en_cours')
      .order('finished_at', { ascending: false })
      .limit(40),
    loadClientFavorites(supabase, ctx.client.id),
    supabase
      .from('client_fitness_plans')
      .select(
        'id, status, is_calendar, start_date, source_program_id, created_at, programs:source_program_id(id, title, description, is_calendar)',
      )
      .eq('client_id', ctx.client.id)
      .eq('status', 'done')
      .order('created_at', { ascending: false })
      .limit(50),
  ])

  const runs = (runsRaw ?? []) as unknown as SessionRunRow[]
  const donePlans = (plansRaw ?? []) as unknown as ClientFitnessPlanRow[]
  const favorites = buildFavoriteSet(favRaw)
  const rows = buildHistoryLandRows(runs, favorites)
  const calendarDays = buildHistoryCalendarDays(runs)
  const runList = runs.map((r) => ({
    id: r.id,
    title: r.title,
    style: r.style,
    actual_date: r.actual_date,
    finished_at: r.finished_at,
    created_at: r.created_at,
    source: r.source,
    isFavorite: favorites.has(`session_run:${r.id}`),
  }))

  return (
    <ClientPortalShell {...portalShellProps(ctx)}>
      <ClientHistoriqueHub
        slug={ctx.slug}
        primaryColor={ctx.primaryColor}
        brandFg={brandFg}
        activeTab={tab}
        rows={rows}
        calendarDays={calendarDays}
        runs={runList}
        donePlans={donePlans}
      />
    </ClientPortalShell>
  )
}
