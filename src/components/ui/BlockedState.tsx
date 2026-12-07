import type { ReactNode } from 'react'

import { cn } from '../../lib/cn'

import { StatusPastille, type StatusPastilleTone } from './StatusPastille'

type Props = {
  title: string
  description?: ReactNode
  action?: ReactNode
  tone?: StatusPastilleTone
  className?: string
}

/**
 * Blocage produit (quota / paywall / essai) — pastille + détail + CTA.
 * Remplace les dialects ad-hoc Doc / Storage / trial.
 */
export function BlockedState({
  title,
  description,
  action,
  tone = 'danger',
  className,
}: Props) {
  return (
    <div
      className={cn(
        'rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3',
        className,
      )}
      role="alert"
    >
      <StatusPastille tone={tone}>{title}</StatusPastille>
      {description ? (
        <div className="mt-2 text-sm leading-relaxed text-[color:var(--muted)]">{description}</div>
      ) : null}
      {action ? <div className="mt-2.5">{action}</div> : null}
    </div>
  )
}
