'use client'

import { useSearchParams } from 'next/navigation'

import { ClientFicheFlash } from './ClientFicheFlash'

/** Lit les flash query params (layout fiche n’a pas searchParams). */
export function ClientFicheFlashFromUrl() {
  const sp = useSearchParams()
  return (
    <ClientFicheFlash
      rdvCreated={sp.has('rdv')}
      clientCreated={sp.has('created')}
      templateCreated={sp.has('template_created')}
      assigned={sp.has('assigned')}
      granted={sp.has('granted')}
      ended={sp.has('ended')}
      sent={sp.has('sent')}
      deleted={sp.has('deleted')}
      invited={sp.has('invited')}
      unlinked={sp.has('unlinked')}
      error={sp.get('error')}
    />
  )
}
