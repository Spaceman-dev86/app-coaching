'use client'

import { useEffect, type ReactNode } from 'react'

import IconButton from './IconButton'
import { IconClose } from './icons'

type Props = {
  open: boolean
  title: string
  titleId: string
  onClose: () => void
  children: ReactNode
  /** Largeur max (défaut max-w-lg). */
  maxWidthClass?: string
}

/** Popup coach unique — cadre / overlay / Escape / fermeture. */
export function Dialog({
  open,
  title,
  titleId,
  onClose,
  children,
  maxWidthClass = 'max-w-lg',
}: Props) {
  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
        aria-label="Fermer"
        onClick={onClose}
      />
      <div
        className={`relative z-10 max-h-[90vh] w-full ${maxWidthClass} overflow-y-auto rounded-t-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-da-md sm:rounded-2xl`}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <h2 id={titleId} className="text-base font-extrabold text-[color:var(--fg)]">
            {title}
          </h2>
          <IconButton type="button" label="Fermer" tone="soft" size="sm" onClick={onClose}>
            <IconClose size={16} />
          </IconButton>
        </div>
        {children}
      </div>
    </div>
  )
}
