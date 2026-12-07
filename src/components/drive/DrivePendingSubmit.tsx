'use client'

import { useEffect, useState } from 'react'
import { useFormStatus } from 'react-dom'

import { FluidSpinner } from '@/src/components/admin/FluidSpinner'

type Props = {
  idle: string
  /** Libellé pendant submit (défaut « Enregistrement… » si omis / « … »). */
  pending?: string
  className?: string
  title?: string
}

/**
 * Submit compact Drive — même contrat pending que PendingFormButton
 * (spinner + libellé sur le bouton cliqué).
 */
export function DrivePendingSubmit({
  idle,
  pending = 'Enregistrement…',
  className,
  title,
}: Props) {
  const { pending: busy } = useFormStatus()
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    if (!busy) setArmed(false)
  }, [busy])

  const showPending = busy && armed

  return (
    <button
      type="submit"
      disabled={busy}
      title={title}
      aria-busy={showPending}
      className={className}
      onClick={() => setArmed(true)}
    >
      {showPending ? (
        <span className="inline-flex items-center gap-1.5">
          <FluidSpinner size={10} className="text-current" />
          {pending === '…' ? '…' : pending}
        </span>
      ) : (
        idle
      )}
    </button>
  )
}
