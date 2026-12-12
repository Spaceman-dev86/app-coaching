import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string; runId: string }> | { slug: string; runId: string }
}

/** Ancien URL reçu → overlay Accueil. */
export default async function ClientSessionReceiptPage({ params }: Props) {
  const { slug, runId } = await Promise.resolve(params)
  redirect(`/c/${slug}/home?recu=${encodeURIComponent(runId)}`)
}
