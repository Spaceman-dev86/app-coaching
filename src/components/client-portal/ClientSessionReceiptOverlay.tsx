'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'

import { clientPortalBrandStyle } from '@/src/lib/coach/clientBrandTheme'
import type { SessionReceiptPayload } from '@/src/lib/client-portal/loadSessionReceipt'
import { IconClose } from '@/src/components/ui/icons'

import { ClientSessionReceiptShare } from './ClientSessionReceiptShare'

type Props = {
  payload: SessionReceiptPayload
}

/** Reçu éphémère plein écran — devant la tab bar · croix → Accueil. */
export function ClientSessionReceiptOverlay({ payload }: Props) {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  function closeToHome() {
    router.replace(`/c/${payload.slug}/home`)
  }

  if (!mounted) return null

  const themeAttr = document.querySelector('[data-theme]')?.getAttribute('data-theme')

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex flex-col bg-[var(--page-bg)] text-[color:var(--fg)]"
      role="dialog"
      aria-modal="true"
      aria-label="Reçu de séance"
      data-theme={themeAttr || undefined}
      style={clientPortalBrandStyle(payload.primaryColor)}
    >
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="min-w-0">
          <p className="text-sm font-extrabold text-[color:var(--fg)]">Reçu de séance</p>
          <p className="text-xs text-[color:var(--muted)]">Ajoute une photo et partage.</p>
        </div>
        <button
          type="button"
          onClick={closeToHome}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[color:var(--fg)] shadow-da-sm"
          aria-label="Fermer"
          title="Fermer"
        >
          <IconClose size={18} />
        </button>
      </div>

      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <ClientSessionReceiptShare
          slug={payload.slug}
          runId={payload.runId}
          sessionTitle={payload.sessionTitle}
          programLabel={payload.programLabel}
          startedAt={payload.startedAt}
          finishedAt={payload.finishedAt}
          stats={payload.stats}
          primaryColor={payload.primaryColor}
          secondaryColor={payload.secondaryColor}
          appName={payload.appName}
          logoUrl={payload.logoUrl}
          clientName={payload.clientName}
          clientPhotoUrl={payload.clientPhotoUrl}
          coachName={payload.coachName}
        />
      </div>
    </div>,
    document.body,
  )
}
