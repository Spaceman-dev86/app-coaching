import Link from 'next/link'

import { Button, Muted, PageTitle } from '@/src/components/ui'
import { AdminOffersDonut } from '../../components/admin/dashboard/AdminOffersDonut'
import { DashboardKpiRow } from '../../components/coach/dashboard/DashboardKpiRow'
import { KridMark } from '@/src/components/brand/KridLogo'
import { requirePlatformAdmin } from '../../lib/auth/requirePlatformAdmin'
import { loadAdminOpsStats } from '../../lib/admin/loadAdminOpsStats'

export const dynamic = 'force-dynamic'

export default async function AdminOpsPage() {
  const { supabase, profile } = await requirePlatformAdmin()
  const stats = await loadAdminOpsStats(supabase)

  const dateLabel = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  const greetName = profile.full_name?.trim() || profile.email?.split('@')[0] || null

  return (
    <div className="coach-dash mx-auto grid max-w-6xl gap-5 px-4 py-6 sm:gap-6 md:px-6">
      <header className="coach-dash-in flex flex-wrap items-center justify-between gap-4" data-builder-chrome>
        <div className="flex min-w-0 items-center gap-4">
          <div className="coach-dash-logo-glow relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[color-mix(in_srgb,var(--brand)_18%,var(--accent))] ring-1 ring-[color-mix(in_srgb,var(--brand)_40%,var(--border))] shadow-da-brand">
            <KridMark size="md" />
          </div>
          <div className="min-w-0">
            <PageTitle className="text-2xl">Bonjour{greetName ? `, ${greetName}` : ''}</PageTitle>
            <Muted className="mt-0.5">Ops plateforme · {dateLabel}</Muted>
          </div>
        </div>
        <Button href="/home" size="sm" className="shrink-0">
          Aller côté coach
        </Button>
      </header>

      <DashboardKpiRow
        items={[
          {
            href: '/admin/coaches',
            value: stats.coachesTotal,
            label: 'Coachs',
            hint: 'comptes actifs',
          },
          {
            href: '/admin/coaches',
            value: stats.clientsTotal,
            label: 'Clients finaux',
            hint: 'tous coaches',
          },
          {
            href: '/admin/coaches',
            value: stats.coachesActive7d,
            label: 'Connexions 7j',
            hint: `${stats.coachesActive24h} dernières 24h`,
          },
          {
            href: '/admin/billing',
            value: stats.activePaid,
            label: 'Abo actifs',
            hint: `${stats.trialCount} en essai`,
          },
        ]}
      />

      <div className="grid gap-5 lg:grid-cols-2 lg:items-stretch">
        <AdminOffersDonut
          slices={stats.offerSlices}
          trialCount={stats.trialCount}
          promoKrid86={stats.promoKrid86}
          activePaid={stats.activePaid}
        />

        <section
          className="coach-dash-in coach-dash-panel flex h-full flex-col rounded-2xl border border-[var(--border)] shadow-da-sm"
          style={{ animationDelay: '220ms' }}
        >
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-5 py-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-[color:var(--brand)]">
              Catalogue Krid
            </h2>
            <Link
              href="/admin/catalog"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--brand)_16%,transparent)] text-[color:var(--brand)] ring-1 ring-[color-mix(in_srgb,var(--brand)_35%,var(--border))]"
              aria-label="Catalogue"
            >
              →
            </Link>
          </div>
          <div className="grid flex-1 grid-cols-2 gap-3 p-5">
            {[
              { href: '/admin/exercises', label: 'Exercices', value: stats.kridExercises },
              { href: '/admin/exercises', label: 'Blocs', value: stats.kridBlocks },
              { href: '/admin/catalog', label: 'Séances', value: stats.kridSessions },
              { href: '/admin/programs', label: 'Programmes', value: stats.kridPrograms },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="rounded-xl border border-[var(--border)] bg-[var(--page-bg)] px-4 py-3 transition hover:border-[color-mix(in_srgb,var(--brand)_35%,var(--border))]"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[color:var(--muted)]">
                  {item.label}
                </p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-[color:var(--fg)]">
                  {item.value}
                </p>
                <p className="mt-1 text-xs font-semibold text-[color:var(--brand)]">publiés</p>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section
        className="coach-dash-in rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-da-sm"
        style={{ animationDelay: '260ms' }}
      >
        <h2 className="text-sm font-extrabold uppercase tracking-wide text-[color:var(--brand)]">
          Raccourcis
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: '/admin/sav', title: 'SAV', desc: 'Inbox tickets' },
            { href: '/admin/coaches', title: 'Coaches', desc: 'Liste & fiches' },
            { href: '/admin/billing', title: 'Compta', desc: 'Abo SaaS' },
            { href: '/admin/access', title: 'Accès', desc: 'Essai · staff' },
            { href: '/admin/catalog', title: 'Catalogue', desc: 'Builders' },
            { href: '/admin/documentation', title: 'Documentation', desc: 'Contenus' },
            { href: '/admin/design', title: 'Design', desc: 'Verrou DA' },
            { href: '/home', title: 'App coach', desc: 'Vue coach' },
          ].map((item) => (
            <Link
              key={item.href + item.title}
              href={item.href}
              className="rounded-xl border border-[var(--border)] bg-[var(--page-bg)] px-4 py-3 transition hover:border-[color-mix(in_srgb,var(--brand)_35%,var(--border))]"
            >
              <p className="font-bold text-[var(--brand)]">{item.title}</p>
              <p className="mt-0.5 text-sm text-[color:var(--muted)]">{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
