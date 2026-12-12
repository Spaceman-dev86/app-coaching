import { Suspense } from 'react'
import { redirect } from 'next/navigation'

import { clientPortalLoginPath, slugFromPortalPath } from '../../../../lib/client-portal/loginPath'

import ClientLoginClient from './ClientLoginClient'

export default async function ClientLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string; error?: string }>
}) {
  const sp = await searchParams
  const slug = slugFromPortalPath(typeof sp.redirectTo === 'string' ? sp.redirectTo : null)
  if (slug) {
    redirect(clientPortalLoginPath(slug, sp.redirectTo, sp.error))
  }

  return (
    <Suspense>
      <ClientLoginClient />
    </Suspense>
  )
}
