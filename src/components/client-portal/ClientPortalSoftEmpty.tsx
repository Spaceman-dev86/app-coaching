import type { ReactNode } from 'react'

import {
  SoftIconHome,
  SoftIconLock,
  type SoftIconProps,
} from '@/src/components/design/clientPortalSoftIcons'

type SoftIconComp = (props: SoftIconProps) => ReactNode

export function ClientPortalSoftEmpty({
  Icon = SoftIconHome,
  children,
  className = '',
}: {
  Icon?: SoftIconComp
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`flex flex-col items-center gap-2 px-4 py-8 text-center ${className}`}>
      <Icon size={40} />
      <div className="max-w-xs text-sm text-[color:var(--muted)]">{children}</div>
    </div>
  )
}

export function ClientPortalSoftLocked({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={`flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-da-sm ${className}`}
    >
      <SoftIconLock size={28} className="mt-0.5 shrink-0" />
      <div className="min-w-0 text-sm text-[color:var(--fg)]">{children}</div>
    </div>
  )
}
