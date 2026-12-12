'use client'

import { useRef, useState, type ReactNode } from 'react'

import type { ButtonSize, ButtonVariant } from './Button'
import { ConfirmDialog } from './ConfirmDialog'
import { PendingFormButton } from './PendingFormButton'

type Props = {
  children: ReactNode
  confirmMessage: string
  confirmTitle?: string
  confirmLabel?: string
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
  formAction?: (formData: FormData) => void | Promise<void>
  pendingLabel?: string
}

/** Bouton submit avec ConfirmDialog DA (plus de window.confirm). */
export function ConfirmSubmitButton({
  children,
  confirmMessage,
  confirmTitle = 'Confirmer',
  confirmLabel = 'Confirmer',
  variant,
  size,
  className,
  formAction,
  pendingLabel = 'Enregistrement…',
}: Props) {
  const [open, setOpen] = useState(false)
  const skipRef = useRef(false)
  const btnRef = useRef<HTMLButtonElement | null>(null)

  return (
    <>
      <PendingFormButton
        variant={variant}
        size={size ?? 'sm'}
        className={className}
        formAction={formAction}
        pendingLabel={pendingLabel}
        onClick={(e) => {
          if (skipRef.current) {
            skipRef.current = false
            return
          }
          e.preventDefault()
          btnRef.current = e.currentTarget
          setOpen(true)
        }}
      >
        {children}
      </PendingFormButton>
      <ConfirmDialog
        open={open}
        title={confirmTitle}
        message={confirmMessage}
        confirmLabel={confirmLabel}
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false)
          skipRef.current = true
          // Laisser fermer le Dialog avant le re-clic submit (évite le no-op).
          const btn = btnRef.current
          queueMicrotask(() => btn?.click())
        }}
      />
    </>
  )
}
