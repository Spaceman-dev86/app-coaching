import Link from 'next/link'

export type HistoryTabId = 'exo' | 'seance' | 'programme'

const TABS: { id: HistoryTabId; label: string }[] = [
  { id: 'exo', label: 'Exo' },
  { id: 'seance', label: 'Séance' },
  { id: 'programme', label: 'Programme' },
]

export function ClientHistoryTabs({
  slug,
  primaryColor,
  brandFg,
  active,
}: {
  slug: string
  primaryColor: string
  brandFg: string
  active: HistoryTabId
}) {
  const base = `/c/${slug}/historique`

  return (
    <div
      className="flex gap-1 rounded-xl border border-[var(--border)] bg-[var(--accent)] p-1"
      role="tablist"
      aria-label="Historique"
    >
      {TABS.map((tab) => {
        const selected = active === tab.id
        const href = tab.id === 'exo' ? base : `${base}?tab=${tab.id}`
        return (
          <Link
            key={tab.id}
            href={href}
            role="tab"
            aria-selected={selected}
            className="flex-1 rounded-lg px-3 py-2 text-center text-xs font-extrabold transition"
            style={
              selected
                ? { backgroundColor: primaryColor, color: brandFg }
                : { color: 'var(--muted)' }
            }
          >
            {tab.label}
          </Link>
        )
      })}
    </div>
  )
}
