'use client'

import { useFormStatus } from 'react-dom'

import { FluidSpinner } from '@/src/components/admin/FluidSpinner'

export function ClientPortalBrandSubmit({
  children,
  pendingLabel = 'Enregistrement…',
  primaryColor,
  brandFg,
  className = '',
}: {
  children: React.ReactNode
  pendingLabel?: string
  primaryColor: string
  brandFg: string
  className?: string
}) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold shadow-da-sm on-brand disabled:opacity-70 ${className}`}
      style={{ backgroundColor: primaryColor, color: brandFg }}
    >
      {pending ? (
        <>
          <FluidSpinner size={12} className="text-[var(--brand-fg)]" />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </button>
  )
}
