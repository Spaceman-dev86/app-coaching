import { Suspense } from 'react'
import { notFound } from 'next/navigation'

import ClientLoginClient from '@/src/app/(auth)/login/client/ClientLoginClient'
import { loadLoginBranding } from '@/src/lib/client-portal/loadLoginBranding'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }> | { slug: string }
}

export default async function CoachClientLoginPage({ params }: Props) {
  const { slug } = await Promise.resolve(params)
  const branding = await loadLoginBranding(slug)
  if (!branding) notFound()

  return (
    <Suspense>
      <ClientLoginClient branding={branding} />
    </Suspense>
  )
}
