import { FluidSpinner } from '@/src/components/admin/FluidSpinner'

import { cn } from '../../lib/cn'

type Props = {
  label?: string
  /** inline = ligne · block = zone centrée · overlay = pastille sur contenu */
  variant?: 'inline' | 'block' | 'overlay'
  className?: string
}

/** Chargement discret sur la zone concernée (pas freeze page entière). */
export function LoadingZone({
  label = 'Chargement…',
  variant = 'block',
  className,
}: Props) {
  if (variant === 'inline') {
    return (
      <span
        className={cn('inline-flex items-center gap-2 text-sm text-[color:var(--muted)]', className)}
        role="status"
        aria-live="polite"
      >
        <FluidSpinner size={12} />
        {label}
      </span>
    )
  }

  if (variant === 'overlay') {
    return (
      <div
        className={cn(
          'absolute inset-0 z-10 flex items-center justify-center bg-[var(--page-bg)]/55 backdrop-blur-[1px]',
          className,
        )}
        role="status"
        aria-live="polite"
        aria-busy
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 shadow-da-sm">
          <FluidSpinner size={14} />
          <span className="text-[11px] font-semibold text-[color:var(--muted)]">{label}</span>
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'flex min-h-[8rem] flex-col items-center justify-center gap-2 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] px-4 py-10',
        className,
      )}
      role="status"
      aria-live="polite"
      aria-busy
    >
      <FluidSpinner size={16} />
      <p className="text-sm font-semibold text-[color:var(--muted)]">{label}</p>
    </div>
  )
}
