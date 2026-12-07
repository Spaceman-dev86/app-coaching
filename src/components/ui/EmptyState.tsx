import type { ReactNode } from 'react'

import { cn } from '../../lib/cn'

type Props = {
  title: string
  description?: string
  action?: ReactNode
  className?: string
  /** Variante bordure pointillée (listes hub). */
  bordered?: boolean
}

/** Liste / zone vide — titre + phrase + CTA optionnel. */
export function EmptyState({
  title,
  description,
  action,
  className,
  bordered = true,
}: Props) {
  return (
    <div
      className={cn(
        'px-4 py-10 text-center',
        bordered &&
          'rounded-[var(--radius-lg)] border border-dashed border-[var(--border)] bg-[var(--surface)]',
        className,
      )}
      role="status"
    >
      <p className="text-sm font-extrabold text-[color:var(--fg)]">{title}</p>
      {description ? (
        <p className="mx-auto mt-1.5 max-w-md text-sm text-[color:var(--muted)]">{description}</p>
      ) : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  )
}
