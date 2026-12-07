'use client'

import type { ReactNode } from 'react'

import Button from './Button'

type Props = {
  title?: string
  message?: string
  onRetry?: () => void
  action?: ReactNode
}

/** Erreur page / zone — message simple + réessayer. */
export function ErrorState({
  title = 'Une erreur est survenue',
  message = 'Réessaie dans un instant.',
  onRetry,
  action,
}: Props) {
  return (
    <div
      className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] px-5 py-10 text-center shadow-da-sm"
      role="alert"
    >
      <span className="inline-flex items-center gap-2 text-sm text-[var(--status-bad)]">
        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--status-bad)]" aria-hidden />
        {title}
      </span>
      <p className="text-sm text-[color:var(--muted)]">{message}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {onRetry ? (
          <Button type="button" size="sm" onClick={onRetry}>
            Réessayer
          </Button>
        ) : null}
        {action}
      </div>
    </div>
  )
}
