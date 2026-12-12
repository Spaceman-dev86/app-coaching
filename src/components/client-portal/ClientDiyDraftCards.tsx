'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'

import {
  deleteDiyDraftAction,
  startDiySessionAction,
} from '../../app/c/[slug]/seance-actions'
import { contrastBrandFg } from '../../lib/coach/clientBrandTheme'
import { ConfirmDialog } from '../ui/ConfirmDialog'

export type DiyDraftCardRow = {
  id: string
  title: string
  meta: string
}

type Props = {
  slug: string
  primaryColor: string
  drafts: DiyDraftCardRow[]
}

export function ClientDiyDraftCards({ slug, primaryColor, drafts }: Props) {
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function onDelete(draftId: string) {
    const id = draftId
    const fd = new FormData()
    fd.set('slug', slug)
    fd.set('draft_id', id)
    setConfirmId(null)
    startTransition(() => {
      void deleteDiyDraftAction(fd)
    })
  }

  function onStart(draftId: string) {
    const fd = new FormData()
    fd.set('slug', slug)
    fd.set('draft_id', draftId)
    startTransition(() => {
      void startDiySessionAction(fd)
    })
  }

  return (
    <>
      <ul className="grid gap-2">
        {drafts.map((d) => (
          <li
            key={d.id}
            className="flex items-center gap-2 rounded-xl px-1 py-2 transition hover:bg-[var(--accent)]/40"
          >
            <Link
              href={`/c/${slug}/seance/diy/${d.id}`}
              className="min-w-0 flex-1 py-0.5"
            >
              <p className="truncate font-semibold text-[color:var(--fg)]">
                {d.title.trim() || 'Séance libre'}
              </p>
              <p className="mt-0.5 text-xs text-[color:var(--muted)]">{d.meta}</p>
            </Link>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                disabled={pending}
                onClick={() => onStart(d.id)}
                className="rounded-lg px-2.5 py-1.5 text-xs font-bold disabled:opacity-40"
                style={{ color: primaryColor }}
              >
                Démarrer
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => setConfirmId(d.id)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-base font-bold text-[color:var(--muted)] disabled:opacity-40"
                aria-label={`Supprimer ${d.title}`}
                title="Supprimer"
              >
                ×
              </button>
            </div>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={Boolean(confirmId)}
        title="Supprimer la séance ?"
        message="Cette séance sera supprimée de Mes séances. L’historique des fois où tu l’as faite reste intact."
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        brandColor={primaryColor}
        brandFg={contrastBrandFg(primaryColor)}
        onConfirm={() => {
          if (confirmId) onDelete(confirmId)
        }}
        onCancel={() => setConfirmId(null)}
      />
    </>
  )
}
