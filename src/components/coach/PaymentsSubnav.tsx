'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { useSoftHubNav } from '@/src/components/shell/useSoftHubNav'

const TABS = [
  {
    href: '/payments',
    label: 'Paiements',
    match: (p: string) => p === '/payments' || p.startsWith('/payments?'),
  },
  {
    href: '/payments/suivi-clients',
    label: 'Suivi clients',
    match: (p: string) => p.startsWith('/payments/suivi-clients'),
  },
  {
    href: '/payments/factures',
    label: 'Factures',
    match: (p: string) => p.startsWith('/payments/factures'),
  },
  {
    href: '/payments/stats',
    label: 'Stats',
    match: (p: string) => p.startsWith('/payments/stats'),
  },
] as const

function tabClass(active: boolean) {
  return active
    ? 'shrink-0 rounded-lg bg-[var(--surface)] px-3 py-1.5 text-sm font-bold text-[color:var(--brand)] shadow-da-sm'
    : 'shrink-0 rounded-lg px-3 py-1.5 text-sm font-semibold text-[color:var(--muted)] hover:text-[color:var(--brand)]'
}

export function PaymentsSubnav() {
  const pathname = usePathname() || '/payments'
  const { pending, go } = useSoftHubNav()

  return (
    <div
      className={`inline-flex max-w-full gap-0.5 overflow-x-auto rounded-xl bg-[var(--accent)] p-1 ${
        pending ? 'opacity-70' : ''
      }`}
      data-builder-chrome
      aria-label="Section Paiements"
    >
      {TABS.map((tab) => {
        const active =
          tab.href === '/payments' ? pathname === '/payments' : tab.match(pathname)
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
          </Link>
        )
      })}
    </div>
  )
}
