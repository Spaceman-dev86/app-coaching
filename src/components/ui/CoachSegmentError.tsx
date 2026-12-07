'use client'

import { ErrorState } from './ErrorState'

/** error.tsx hubs coach. */
export default function CoachSegmentError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="mx-auto max-w-4xl py-8">
      <ErrorState
        title="Une erreur est survenue"
        message={error.message?.trim() || 'Réessaie dans un instant.'}
        onRetry={reset}
      />
    </div>
  )
}
