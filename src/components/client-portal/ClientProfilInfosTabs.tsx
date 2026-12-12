import Link from 'next/link'

export type ProfilInfosTabId = 'info' | 'paiement'

const TABS: { id: ProfilInfosTabId; label: string }[] = [
  { id: 'info', label: 'Info' },
  { id: 'paiement', label: 'Paiement' },
]

export function ClientProfilInfosTabs({
  slug,
  primaryColor,
  brandFg,
  active,
}: {
  slug: string
  primaryColor: string
  brandFg: string
  active: ProfilInfosTabId
}) {
  const base = `/c/${slug}/profil/infos`

  return (
    <div
      className="flex gap-1 rounded-xl border border-[var(--border)] bg-[var(--accent)] p-1"
      role="tablist"
      aria-label="Infos client"
    >
      {TABS.map((tab) => {
        const selected = active === tab.id
        const href = tab.id === 'info' ? base : `${base}?tab=${tab.id}`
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
