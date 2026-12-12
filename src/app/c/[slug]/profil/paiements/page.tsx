import { redirect } from 'next/navigation'

type Props = {
  params: Promise<{ slug: string }> | { slug: string }
}

/** Alias → Infos client onglet Paiement. */
export default async function ClientProfilPaiementsRedirect({ params }: Props) {
  const { slug } = await Promise.resolve(params)
  redirect(`/c/${slug}/profil/infos?tab=paiement`)
}
