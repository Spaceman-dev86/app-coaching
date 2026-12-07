'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { useSoftHubNav } from '@/src/components/shell/useSoftHubNav'

const TABS = [
  {
    href: '/settings',
    label: 'Compte',
    match: (p: string) => p === '/settings',
  },
  {
    href: '/settings/billing',
    label: 'Abonnement',
    match: (p: string) => p.startsWith('/settings/billing'),
  },
  {
    href: '/settings/storage',
    label: 'Stockage',
    match: (p: string) => p.startsWith('/settings/storage'),
  },
  {
    href: '/settings/support',
    label: 'Aide',
    match: (p: string) => p.startsWith('/settings/support'),
  },
] as const

function tabClass(active: boolean) {
  return active
    ? 'shrink-0 rounded-lg bg-[var(--surface)] px-3 py-1.5 text-sm font-bold text-[var(--brand)] shadow-da-sm'
    : 'shrink-0 rounded-lg px-3 py-1.5 text-sm font-semibold text-[color:var(--muted)] hover:text-[var(--brand)]'
}

export function SettingsSubnav({
  savUnread = 0,
  showAdminGateway = false,
}: {
  savUnread?: number
  /** Compte platform_admin (ex. Remi) — retour back-office. */
  showAdminGateway?: boolean
}) {
  const pathname = usePathname() || '/settings'
  const { pending, go } = useSoftHubNav()

  return (
    <div className={`flex max-w-full flex-wrap items-center gap-2 ${pending ? 'opacity-70' : ''}`}>
      <div
        className="inline-flex max-w-full gap-0.5 overflow-x-auto rounded-xl bg-[var(--accent)] p-1"
        data-builder-chrome
      >
        {TABS.map((tab) => {
          const active = tab.match(pathname)
          return (
            <Link
              key={tab.href}
              href={tab.href}
              prefetch
              className={tabClass(active)}
              aria-current={active ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault()
                if (active) return
                go(tab.href)
              }}
            >
              {tab.label}
              {tab.href === '/settings/support' && savUnread > 0 ? (
                <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--brand)] px-1.5 text-[10px] font-bold text-[var(--brand-fg)]">
                  {savUnread > 9 ? '9+' : savUnread}
                </span>
              ) : null}
            </Link>
          )
        })}
      </div>
      {showAdminGateway ? (
        <Link
          href="/admin"
          className="shrink-0 rounded-[var(--radius-sm)] bg-[var(--brand)] px-3 py-1.5 text-sm font-bold text-[var(--brand-fg)] shadow-da-sm transition hover:opacity-90"
        >
          ← Admin
        </Link>
      ) : null}
    </div>
  )
}
