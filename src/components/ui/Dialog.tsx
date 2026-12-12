'use client'

import { useEffect, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import {
  clientPortalBrandStyle,
  readClientPortalBrandStyleFromDom,
} from '@/src/lib/coach/clientBrandTheme'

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
  /** `center` = toujours centré (portail client) · `sheet` = bas mobile / centre desktop. */
  align?: 'sheet' | 'center'
  /**
   * Portail client : brand coach (évite DA Krid / Trainly sur le portal body).
   * Admin/coach : omis → tokens page ou lecture shell.
   */
  brandColor?: string
  brandFg?: string
}

/** Popup coach unique — cadre / overlay / Escape / fermeture. */
export function Dialog({
  open,
  title,
  titleId,
  onClose,
  children,
  maxWidthClass = 'max-w-lg',
  align = 'sheet',
  brandColor,
  brandFg,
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
  if (typeof document === 'undefined') return null

  const centered = align === 'center'
  const themeAttr = document.querySelector('[data-theme]')?.getAttribute('data-theme')

  // Brand explicite > lecture DOM — appliqué sur le panneau (pas seulement l’overlay
  // data-theme, sinon les tokens Trainly du sélecteur [data-theme] gagnent souvent).
  const brandStyle = (
    brandColor?.trim()
      ? clientPortalBrandStyle(brandColor, undefined)
      : readClientPortalBrandStyleFromDom()
  ) as CSSProperties

  if (brandColor?.trim() && brandFg?.trim()) {
    brandStyle['--brand-fg'] = brandFg.trim()
    brandStyle['--icon-solid-fg'] = brandFg.trim()
  }

  const panel = (
    <>
      <div className="mb-3 flex items-start justify-between gap-3">
        <h2 id={titleId} className="text-base font-extrabold text-[color:var(--fg)]">
          {title}
        </h2>
        <IconButton type="button" label="Fermer" tone="soft" size="sm" onClick={onClose}>
          <IconClose size={16} />
        </IconButton>
      </div>
      {children}
    </>
  )

  if (centered) {
    return createPortal(
      <div
        className="da-vv-overlay z-[9999]"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-theme={themeAttr || undefined}
      >
        <button
          type="button"
          className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
          aria-label="Fermer"
          onClick={onClose}
        />
        <div className="absolute left-1/2 top-1/2 z-10 w-[min(420px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2">
          <div
            className={`da-vv-dialog no-scrollbar overflow-y-auto overscroll-contain rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-da-md ${maxWidthClass}`}
            style={brandStyle}
          >
            {panel}
          </div>
        </div>
      </div>,
      document.body,
    )
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.75rem))] sm:items-center sm:px-4 sm:pb-[max(1rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-theme={themeAttr || undefined}
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
        aria-label="Fermer"
        onClick={onClose}
      />
      <div
        className={`no-scrollbar relative z-10 max-h-[min(72dvh,36rem)] w-full ${maxWidthClass} overflow-y-auto overscroll-contain rounded-t-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-da-md sm:rounded-[var(--radius-lg)]`}
        style={brandStyle}
      >
        {panel}
      </div>
    </div>,
    document.body,
  )
}
