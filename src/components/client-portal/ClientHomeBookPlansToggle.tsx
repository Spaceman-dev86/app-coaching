'use client'

import { useState, type ReactNode } from 'react'

import { contrastBrandFg } from '../../lib/coach/clientBrandTheme'

type Props = {
  primaryColor: string
  children: ReactNode
  /** Titre Accueil (même ligne que le bouton Plans). */
  title: ReactNode
  /** Ouvert seulement si flash / query explicite — sinon masqué à l’arrivée. */
  defaultOpen?: boolean
  waitingCount?: number
}

export function ClientHomeBookPlansToggle({
  primaryColor,
  children,
  title,
  defaultOpen = false,
  waitingCount = 0,
}: Props) {
  const [open, setOpen] = useState(defaultOpen)
  const brandFg = contrastBrandFg(primaryColor)

  return (
    <div className="grid gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">{title}</div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="mt-0.5 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold shadow-da-sm"
          style={{ color: primaryColor }}
          aria-expanded={open}
        >
          {open ? 'Masquer' : 'Plans'}
          {!open && waitingCount > 0 ? (
            <span
              className="inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-extrabold on-brand"
              style={{ backgroundColor: primaryColor, color: brandFg }}
            >
              {waitingCount}
            </span>
          ) : null}
        </button>
      </div>
      {open ? children : null}
    </div>
  )
}
