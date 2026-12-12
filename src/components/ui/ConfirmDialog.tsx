'use client'

import { useId } from 'react'

import Button, { type ButtonVariant } from './Button'
import { Dialog } from './Dialog'

type Props = {
  open: boolean
  title?: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  /** Ton du bouton confirmer (défaut danger pour suppressions). */
  confirmVariant?: ButtonVariant
  onConfirm: () => void
  onCancel: () => void
  /** Portail client : brand coach (Annuler / ✕). */
  brandColor?: string
  brandFg?: string
}

/** « Tu es sûr ? » — Dialog DA centré (plus de window.confirm). */
export function ConfirmDialog({
  open,
  title = 'Confirmer',
  message,
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
  confirmVariant = 'danger',
  onConfirm,
  onCancel,
  brandColor,
  brandFg,
}: Props) {
  const titleId = useId()

  return (
    <Dialog
      open={open}
      title={title}
      titleId={titleId}
      onClose={onCancel}
      maxWidthClass="max-w-sm"
      align="center"
      brandColor={brandColor}
      brandFg={brandFg}
    >
      <p className="text-sm leading-relaxed text-[color:var(--muted)]">{message}</p>
      <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-[var(--border)] pt-4">
        <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button type="button" variant={confirmVariant} size="sm" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  )
}
