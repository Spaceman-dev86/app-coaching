'use client'

import Link from 'next/link'
import { Suspense } from 'react'
import { usePathname } from 'next/navigation'

import { useSoftHubNav } from '@/src/components/shell/useSoftHubNav'

function tabClass(active: boolean) {
  return active
    ? 'shrink-0 whitespace-nowrap rounded-lg bg-[var(--surface)] px-2.5 py-1.5 text-xs font-bold text-[color:var(--brand)] shadow-da-sm sm:px-3 sm:text-sm'
    : 'shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[color:var(--muted)] hover:text-[color:var(--brand)] sm:px-3 sm:text-sm'
}

const TABS = [
  {
    href: '/programs/encours',
    label: 'Programmes',
    match: (p: string) => p.startsWith('/programs') && !p.startsWith('/programs/sessions'),
  },
  {
    href: '/programs/sessions/mine',
    label: 'Séances',
    match: (p: string) => p.startsWith('/programs/sessions'),
  },
] as const

function ProgramsPrimaryNavInner() {
  const pathname = usePathname() || '/programs'
  const { pending, go } = useSoftHubNav()

  return (
    <nav
      className={`inline-flex max-w-full gap-0.5 overflow-x-auto rounded-xl bg-[var(--accent)] p-1 ${
        pending ? 'opacity-70' : ''
      }`}
      aria-label="Section Programmes"
      data-builder-chrome
    >
      {TABS.map((t) => {
        const active = t.match(pathname)
        return (
          <Link
            key={t.href}
            href={t.href}
            prefetch
            className={tabClass(active)}
            aria-current={active ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault()
              if (active) return
              go(t.href)
            }}
          >
            {t.label}
          </Link>
        )
      })}
    </nav>
  )
}

function Fallback() {
  return (
    <nav
      className="inline-flex max-w-full gap-0.5 overflow-x-auto rounded-xl bg-[var(--accent)] p-1"
      aria-label="Section Programmes"
    >
      {TABS.map((t) => (
        <span
          key={t.href}
          className="shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[color:var(--muted)] sm:px-3 sm:text-sm"
        >
          {t.label}
        </span>
      ))}
    </nav>
  )
}

export function ProgramsPrimaryNav() {
  return (
    <Suspense fallback={<Fallback />}>
      <ProgramsPrimaryNavInner />
    </Suspense>
  )
}
