/** loading.tsx hubs — uniquement la barre fine en haut d’écran (pas de card spinner). */
export function CoachSegmentLoading({ label = 'Chargement…' }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" aria-busy aria-label={label}>
      <div className="shell-nav-progress-track shell-nav-progress-track--page" aria-hidden>
        <div className="shell-nav-progress-bar" />
      </div>
    </div>
  )
}
