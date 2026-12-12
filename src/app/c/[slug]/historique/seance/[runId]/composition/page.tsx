import { ClientHistoryRunClient } from '@/src/components/client-portal/ClientHistoryRunClient'
import { ClientPortalShell } from '@/src/components/client-portal/ClientPortalShell'
import { portalShellProps } from '@/src/lib/client-portal/context'
import { loadHistoryRunPage } from '@/src/lib/client-portal/loadHistoryRunPage'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string; runId: string }> | { slug: string; runId: string }
  searchParams?: Promise<{ error?: string }> | { error?: string }
}

export default async function ClientHistoriqueRunCompositionPage({
  params,
  searchParams,
}: Props) {
  const { slug, runId } = await Promise.resolve(params)
  const q = await Promise.resolve(searchParams ?? {})
  const { ctx, run, snapshot, realized, stats, isFavorite, programLabel, originLabel } =
    await loadHistoryRunPage(slug, runId)

  const when = run.finished_at || run.actual_date || run.created_at
  const whenLabel = when
    ? new Date(when).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : ''

  return (
    <ClientPortalShell {...portalShellProps(ctx)}>
      <ClientHistoryRunClient
        slug={ctx.slug}
        primaryColor={ctx.primaryColor}
        runId={run.id}
        title={run.title?.trim() || 'Séance'}
        whenLabel={whenLabel}
        originLabel={originLabel}
        programLabel={programLabel}
        startedAt={run.started_at}
        finishedAt={run.finished_at}
        stats={stats}
        feedback={{
          ressenti: run.feedback_ressenti ?? null,
          note: run.feedback_note ?? run.comment,
          difficulty: run.feedback_difficulty ?? null,
        }}
        isFavorite={isFavorite}
        section="composition"
        snapshot={snapshot}
        realized={realized}
        error={typeof q.error === 'string' ? q.error : null}
      />
    </ClientPortalShell>
  )
}
