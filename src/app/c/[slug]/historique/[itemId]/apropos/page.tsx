import { ClientHistoryItemClient } from '../../../../../../components/client-portal/ClientHistoryItemClient'
import { ClientPortalShell } from '../../../../../../components/client-portal/ClientPortalShell'
import { portalShellProps } from '../../../../../../lib/client-portal/context'
import { loadHistoryItemPage } from '../../../../../../lib/client-portal/loadHistoryItemPage'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string; itemId: string }> | { slug: string; itemId: string }
}

export default async function ClientHistoriqueItemAproposPage({ params }: Props) {
  const { slug, itemId } = await Promise.resolve(params)
  const { ctx, item, isFavorite, about } = await loadHistoryItemPage(slug, itemId)

  return (
    <ClientPortalShell {...portalShellProps(ctx)}>
      <ClientHistoryItemClient
        slug={ctx.slug}
        primaryColor={ctx.primaryColor}
        item={item}
        isFavorite={isFavorite}
        about={about}
        section="apropos"
      />
    </ClientPortalShell>
  )
}
