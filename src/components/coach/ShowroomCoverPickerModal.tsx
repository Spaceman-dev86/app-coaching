'use client'

import { useId } from 'react'

import type { MediaLibraryCover } from '@/src/lib/mediaLibrary'
import { Dialog, EmptyState } from '@/src/components/ui'

type Props = {
  open: boolean
  covers: MediaLibraryCover[]
  pending?: boolean
  title?: string
  uploadLabel?: string
  onClose: () => void
  onPickLibrary: (cover: MediaLibraryCover) => void
  onPickUpload: () => void
}

/** Choix image : banque Trainly ou import fichier (cover showroom / photo presta). */
export function ShowroomCoverPickerModal({
  open,
  covers,
  pending = false,
  title = 'Changer cover',
  uploadLabel = 'Importer mon image…',
  onClose,
  onPickLibrary,
  onPickUpload,
}: Props) {
  const titleId = useId()

  return (
    <Dialog open={open} title={title} titleId={titleId} onClose={onClose} maxWidthClass="max-w-lg">
      <button
        type="button"
        disabled={pending}
        onClick={onPickUpload}
        className="mb-4 w-full rounded-xl border border-dashed border-[var(--border)] px-3 py-3 text-sm font-bold text-[color:var(--brand)] hover:bg-[var(--accent)] disabled:opacity-50"
      >
        {uploadLabel}
      </button>

      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[color:var(--muted)]">
        Banque Trainly
      </p>
      {!covers.length ? (
        <EmptyState title="Aucune image catalogue pour l’instant" className="py-6" />
      ) : (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {covers.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                disabled={pending}
                onClick={() => onPickLibrary(c)}
                className="group relative aspect-[16/10] w-full overflow-hidden rounded-xl ring-1 ring-[var(--border)] transition hover:ring-[var(--brand)] disabled:opacity-50"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={c.publicUrl}
                  alt={c.label ?? ''}
                  className="absolute inset-0 h-full w-full object-cover transition group-hover:scale-[1.03]"
                />
                {c.label ? (
                  <span className="absolute inset-x-0 bottom-0 bg-black/55 px-1.5 py-1 text-left text-[10px] font-semibold text-white">
                    {c.label}
                  </span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  )
}
