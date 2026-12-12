import { ClientPortalShell } from '@/src/components/client-portal/ClientPortalShell'
import { ClientQualitiesPageClient } from '@/src/components/client-portal/ClientQualitiesPageClient'
import { portalShellProps } from '@/src/lib/client-portal/context'
import { loadClientQualities } from '@/src/lib/client-portal/loadClientQualities'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }> | { slug: string }
}

export default async function ClientHistoriqueQualitesPage({ params }: Props) {
  const { slug } = await Promise.resolve(params)
  const { ctx, qualities } = await loadClientQualities(slug)

  return (
    <ClientPortalShell {...portalShellProps(ctx)}>
      <ClientQualitiesPageClient
        slug={ctx.slug}
        primaryColor={ctx.primaryColor}
        data={qualities}
      />
    </ClientPortalShell>
  )
}
