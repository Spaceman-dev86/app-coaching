import Link from 'next/link'

export type SeanceTabId = 'programme' | 'mes' | 'exercices'

const TABS: { id: SeanceTabId; label: string }[] = [
  { id: 'programme', label: 'Programme' },
  { id: 'mes', label: 'Mes séances' },
  { id: 'exercices', label: 'Exercices' },
]

export function ClientSeanceTabs({
  slug,
  primaryColor,
  brandFg,
  active,
}: {
  slug: string
  primaryColor: string
  brandFg: string
  active: SeanceTabId
}) {
  const base = `/c/${slug}/seance`

  return (
    <div
      className="flex gap-1 rounded-xl border border-[var(--border)] bg-[var(--accent)] p-1"
      role="tablist"
      aria-label="Séance"
    >
      {TABS.map((tab) => {
        const selected = active === tab.id
        const href = tab.id === 'programme' ? base : `${base}?tab=${tab.id}`
        return (
          <Link
            key={tab.id}
            href={href}
            role="tab"
            aria-selected={selected}
            className="flex-1 rounded-lg px-2 py-2 text-center text-[11px] font-extrabold transition sm:text-xs"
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
