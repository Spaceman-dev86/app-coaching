'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'

import {
  deleteDiyDraftAction,
  startDiySessionAction,
} from '../../app/c/[slug]/seance-actions'
import { contrastBrandFg } from '../../lib/coach/clientBrandTheme'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { PendingFormButton } from '../ui/PendingFormButton'

type Props = {
  slug: string
  draftId: string
  primaryColor: string
}

export function ClientDiyDraftActions({ slug, draftId, primaryColor }: Props) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [pending, startTransition] = useTransition()

  function onDelete() {
    const fd = new FormData()
    fd.set('slug', slug)
    fd.set('draft_id', draftId)
    setConfirmDelete(false)
    startTransition(() => {
      void deleteDiyDraftAction(fd)
    })
  }

  return (
    <div className="grid gap-3">
      <form action={startDiySessionAction} className="w-full">
        <input type="hidden" name="slug" value={slug} />
        <input type="hidden" name="draft_id" value={draftId} />
        <PendingFormButton
          type="submit"
          size="lg"
          className="w-full min-h-12 !bg-none bg-[var(--brand)] text-[var(--brand-fg)] shadow-da-sm hover:brightness-110"
          pendingLabel="Démarrage…"
        >
          Démarrer la séance
        </PendingFormButton>
      </form>

      <div className="flex gap-2">
        <Link
          href={`/c/${slug}/seance/new?draft=${draftId}`}
          className="flex min-h-12 flex-1 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] text-sm font-bold text-[color:var(--fg)] shadow-da-sm"
        >
          Éditer
        </Link>
        <button
          type="button"
          disabled={pending}
          onClick={() => setConfirmDelete(true)}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] text-lg font-bold text-[color:var(--muted)] shadow-da-sm disabled:opacity-40"
          aria-label="Supprimer la séance"
          title="Supprimer"
        >
          ×
        </button>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Supprimer la séance ?"
        message="Cette séance sera supprimée de Mes séances. L’historique des fois où tu l’as faite reste intact."
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        brandColor={primaryColor}
        brandFg={contrastBrandFg(primaryColor)}
        onConfirm={onDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}
