import Link from 'next/link'
import { Suspense } from 'react'

import { PageTitle, Muted, Eyebrow, Button, BlockedState } from '@/src/components/ui'
import { CoachQueryFlash } from '../../../components/coach/CoachQueryFlash'
import { SettingsSubnav } from '../../../components/coach/SettingsSubnav'
import { isPlatformAdmin } from '../../../lib/auth/roles'
import { requireCoachAppUser } from '../../../lib/auth/requireCoachAppUser'
import { loadCoachShellContext } from '../../../lib/coach/loadCoachShellContext'
import { getPlanById } from '../../../lib/appPricing'
import { isTrialExpired, trialDaysRemaining, TRIAL_DAYS } from '../../../lib/tenancy/ensureCoachTrial'

export const dynamic = 'force-dynamic'

const PLANS = [
  { id: 'starter', label: 'Starter', storage: '5 Go', blurb: 'Solo · démarrage' },
  { id: 'business', label: 'Business', storage: '25 Go', blurb: 'Cabinet · usage courant' },
  { id: 'scale', label: 'Scale', storage: '100 Go', blurb: 'Volume · équipe' },
] as const

const STATUS_LABEL: Record<string, string> = {
  trial: 'Essai',
  active: 'Actif',
  past_due: 'Paiement en échec',
  expired_trial: 'Essai terminé',
  canceled: 'Résilié',
}

type Props = {
  searchParams?:
    | Promise<{ reason?: string; error?: string; ok?: string }>
    | { reason?: string; error?: string; ok?: string }
}

export default async function SettingsBillingPage({ searchParams }: Props) {
  const q = await Promise.resolve(searchParams ?? {})
  const { supabase, userId } = await requireCoachAppUser()
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', userId).maybeSingle()

  const shell = await loadCoachShellContext(userId)
  const sub = shell.subscription
  const days = trialDaysRemaining(sub)
  const expired = isTrialExpired(sub)
  const statusKey = (sub?.status || '').toLowerCase()
  const statusLabel = STATUS_LABEL[statusKey] ?? sub?.status ?? '—'
  const unlocked = statusKey === 'active'

  return (
    <div className="mx-auto grid max-w-xl gap-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Eyebrow>Plateforme</Eyebrow>
            <PageTitle className="mt-2 text-2xl">Abonnement Krid</PageTitle>
            <Muted className="mt-1">SaaS plateforme · ≠ paiements de tes clients</Muted>
          </div>
          <SettingsSubnav
            savUnread={shell.savUnread}
            showAdminGateway={isPlatformAdmin(profile?.role)}
          />
        </div>

        {q.reason === 'trial_expired' || expired ? (
          <BlockedState
            tone="warning"
            title="Essai terminé"
            description="Active ton accès pour retrouver l’app complète."
            action={
              <Link
                href="#plans"
                className="text-sm font-semibold text-[color:var(--brand)] underline underline-offset-2"
              >
                Voir les offres →
              </Link>
            }
          />
        ) : null}
        <Suspense fallback={null}>
          <CoachQueryFlash
            okMessages={{
              promo: 'Accès activé. Tous les plans sont ouverts.',
              subscribed: 'Accès activé. Tous les plans sont ouverts.',
            }}
          />
        </Suspense>

        <section className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-da-sm">
          <Eyebrow>État actuel</Eyebrow>
          <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-[color:var(--muted)]">Statut</dt>
              <dd className="text-base font-extrabold text-[var(--brand)]">{statusLabel}</dd>
            </div>
            <div>
              <dt className="text-[color:var(--muted)]">Accès</dt>
              <dd className="text-base font-extrabold text-[color:var(--fg)]">
                {unlocked ? 'Tous les plans' : (sub?.plan_tier ?? '—')}
              </dd>
            </div>
            {statusKey === 'trial' && days != null ? (
              <div>
                <dt className="text-[color:var(--muted)]">Essai ({TRIAL_DAYS} j)</dt>
                <dd className="font-semibold text-[color:var(--fg)]">
                  {days} jour{days === 1 ? '' : 's'} restants
                </dd>
              </div>
            ) : null}
            {sub?.trial_ends_at ? (
              <div>
                <dt className="text-[color:var(--muted)]">Fin d’essai</dt>
                <dd className="font-semibold text-[color:var(--fg)]">
                  {new Date(sub.trial_ends_at).toLocaleDateString('fr-FR')}
                </dd>
              </div>
            ) : null}
          </dl>
          <Button href="/settings/storage" variant="secondary" size="sm" className="mt-4">
            Voir le stockage inclus
          </Button>
        </section>

        <section
          id="plans"
          className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-da-sm"
        >
          <Eyebrow>Plans</Eyebrow>
          <ul className="mt-3 grid gap-2">
            {PLANS.map((plan) => {
              const price = getPlanById(plan.id)?.monthlyPrice
              return (
                <li
                  key={plan.id}
                  className={
                    unlocked
                      ? 'flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[color-mix(in_srgb,var(--brand)_40%,var(--border))] bg-[color-mix(in_srgb,var(--brand)_8%,var(--surface))] px-4 py-3'
                      : 'flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--page-bg)] px-4 py-3'
                  }
                >
                  <div>
                    <p className="font-bold text-[color:var(--fg)]">
                      {plan.label}
                      {price != null ? (
                        <span className="ml-2 text-sm font-semibold text-[color:var(--muted)]">
                          {price} €/mois
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-[color:var(--muted)]">
                      {plan.blurb} · stockage {plan.storage}
                    </p>
                  </div>
                  {unlocked ? (
                    <span className="rounded-full bg-[var(--brand)] px-2.5 py-1 text-[11px] font-bold text-[var(--brand-fg)]">
                      Actif
                    </span>
                  ) : (
                    <Button href={`/settings/billing/checkout?plan=${plan.id}`} size="sm">
                      Utiliser mon code
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
          {!unlocked ? (
            <Muted className="mt-4 text-xs">
              Accès early coaches : entre ton code pour ouvrir Starter, Business et Scale.
            </Muted>
          ) : null}
        </section>
      </div>
  )
}
