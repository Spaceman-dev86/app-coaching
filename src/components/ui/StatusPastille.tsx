import type { ReactNode } from 'react'

import { cn } from '../../lib/cn'

export type StatusPastilleTone = 'success' | 'warning' | 'danger'

const TEXT: Record<StatusPastilleTone, string> = {
  success: 'text-[var(--status-ok)]',
  warning: 'text-[var(--status-warn)]',
  danger: 'text-[var(--status-bad)]',
}

const DOT: Record<StatusPastilleTone, string> = {
  success: 'bg-[var(--status-ok)]',
  warning: 'bg-[var(--status-warn)]',
  danger: 'bg-[var(--status-bad)]',
}

/**
 * Pastille feedback DA : point coloré + libellé.
 * Remplace les gros bandeaux / pills plein fond.
 */
export function StatusPastille({
  tone,
  children,
  className,
}: {
  tone: StatusPastilleTone
  children: ReactNode
  className?: string
}) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-sm', TEXT[tone], className)}>
      <span className={cn('h-2.5 w-2.5 shrink-0 rounded-full', DOT[tone])} aria-hidden />
      {children}
    </span>
  )
}
