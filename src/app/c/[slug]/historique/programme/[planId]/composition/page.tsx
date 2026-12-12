import { ClientHistoryPlanClient } from '@/src/components/client-portal/ClientHistoryPlanClient'
import { ClientPortalShell } from '@/src/components/client-portal/ClientPortalShell'
import { portalShellProps } from '@/src/lib/client-portal/context'
import { loadClientPlanHistory } from '@/src/lib/client-portal/loadClientPlanHistory'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string; planId: string }> | { slug: string; planId: string }
}

export default async function ClientHistoriquePlanCompositionPage({ params }: Props) {
  const { slug, planId } = await Promise.resolve(params)
  const data = await loadClientPlanHistory(slug, planId)

  return (
    <ClientPortalShell {...portalShellProps(data.ctx)}>
      <ClientHistoryPlanClient
        slug={data.ctx.slug}
        primaryColor={data.ctx.primaryColor}
        planId={data.planId}
        title={data.title}
        rangeLabel={data.rangeLabel}
        isCalendar={data.isCalendar}
        stats={data.stats}
        weeks={data.weeks}
        section="composition"
      />
    </ClientPortalShell>
  )
}
