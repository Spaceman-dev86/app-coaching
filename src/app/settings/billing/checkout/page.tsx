import Link from 'next/link'
import { redirect } from 'next/navigation'

import { PageTitle, Muted, Eyebrow, DaBanner, Input, PendingFormButton } from '@/src/components/ui'
import { getPlanById } from '../../../../lib/appPricing'
import { requireCoachAppUser } from '../../../../lib/auth/requireCoachAppUser'
import { applyCoachPromoAction } from '../actions'

export const dynamic = 'force-dynamic'

const PAID_PLANS = new Set(['starter', 'business', 'scale'])

const KRID_ADVANTAGES = [
  { title: 'Création de programmes', body: 'Semaines & séances en quelques clics.' },
  { title: 'Bibliothèque d’exercices', body: 'Catalogue réutilisable, prêt à scaler.' },
  { title: 'Chat client', body: 'Messagerie intégrée, simple et réactive.' },
  { title: 'Gestion RDV', body: 'Créneaux, confirmations, planning.' },
] as const

const STORAGE: Record<string, string> = {
  starter: '5 Go',
  business: '25 Go',
  scale: '100 Go',
}

type Props = {
  searchParams?:
    | Promise<{ plan?: string; error?: string }>
    | { plan?: string; error?: string }
}

export default async function BillingCheckoutPage({ searchParams }: Props) {
  const q = await Promise.resolve(searchParams ?? {})
  const planId = String(q.plan ?? 'business').toLowerCase()
  if (!PAID_PLANS.has(planId)) {
    redirect('/settings/billing')
  }

  const pricing = getPlanById(planId)
  if (!pricing?.monthlyPrice) redirect('/settings/billing')

  await requireCoachAppUser()
  const storage = STORAGE[planId] ?? '—'

  return (
    <div className="mx-auto grid max-w-5xl gap-5">
        <div>
          <Link
            href="/settings/billing"
            className="text-sm font-semibold text-[color:var(--muted)] underline-offset-2 hover:text-[color:var(--fg)] hover:underline"
          >
            ← Retour aux plans
          </Link>
          <Eyebrow className="mt-3">Accès early</Eyebrow>
          <PageTitle className="mt-2 text-2xl">Activer ton accès Krid</PageTitle>
          <Muted className="mt-1">Entre ton code pour ouvrir Starter, Business et Scale</Muted>
        </div>

        {q.error ? <DaBanner tone="danger">{q.error}</DaBanner> : null}

        <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-da-sm sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[color:var(--muted)]">
                  Plan sélectionné
                </p>
                <h2 className="mt-1 text-xl font-extrabold text-[color:var(--fg)]">{pricing.name}</h2>
                <p className="mt-1 text-sm text-[color:var(--muted)]">
                  {pricing.clientRange} · stockage {storage}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-extrabold tabular-nums text-[var(--brand)]">
                  {pricing.monthlyPrice} €
                </p>
                <p className="text-xs font-semibold text-[color:var(--muted)]">/ mois</p>
              </div>
            </div>

            <ul className="mt-4 grid gap-1.5">
              {pricing.features.slice(0, 5).map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[var(--brand)] text-[9px] font-extrabold text-[var(--brand-fg)]">
                    ✓
                  </span>
                  <span className="text-[color:var(--muted)]">{f}</span>
                </li>
              ))}
            </ul>

            <form action={applyCoachPromoAction} className="mt-6 grid gap-3">
              <input type="hidden" name="planTier" value={planId} />
              <label className="grid gap-1.5">
                <span className="text-xs font-semibold text-[color:var(--muted)]">Code d’accès</span>
                <Input
                  name="code"
                  required
                  autoComplete="off"
                  className="h-12 uppercase tracking-wide"
                  placeholder="Saisir le code"
                />
              </label>
              <PendingFormButton
                className="h-12 w-full rounded-xl text-[15px] font-extrabold"
                pendingLabel="Activation…"
              >
                Utiliser mon code
              </PendingFormButton>
            </form>
            <Muted className="mt-3 text-center text-xs">
              Un code valide active les 3 plans (Starter, Business, Scale).
            </Muted>
          </section>

          <aside className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[#0e0e10] p-5 text-white shadow-da-md sm:p-6">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_50%_20%,color-mix(in_srgb,var(--brand)_26%,transparent),transparent_62%)]"
            />
            <div className="relative z-10 grid gap-5">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/80 ring-1 ring-white/10">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand)]" />
                  Une app à ton image
                </div>
                <h2 className="mt-4 text-[1.45rem] font-extrabold leading-snug tracking-tight text-white sm:text-[1.65rem]">
                  Crée ton application de coaching.
                  <br />
                  <span className="mt-2 inline-block rounded-md bg-[var(--brand)] px-2.5 py-1 text-[var(--brand-fg)]">
                    Vends tes programmes en ligne.
                  </span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-white/55">
                  Un dashboard complet pour coachs : crée, personnalise et monétise tes programmes.
                </p>
              </div>

              <div className="rounded-[1.15rem] bg-[#141416] p-4 ring-1 ring-white/10">
                <ul className="grid gap-1.5">
                  {KRID_ADVANTAGES.map((item) => (
                    <li
                      key={item.title}
                      className="flex items-center gap-2.5 rounded-lg bg-white/[0.04] px-2.5 py-2 ring-1 ring-white/10"
                    >
                      <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[var(--brand)] text-[9px] font-extrabold text-[var(--brand-fg)]">
                        ✓
                      </span>
                      <div className="min-w-0 leading-tight">
                        <span className="text-[13px] font-extrabold text-white">{item.title}</span>
                        <span className="text-[12px] text-white/45"> — {item.body}</span>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 rounded-xl bg-gradient-to-r from-[var(--brand-soft)] to-[var(--brand-mid)] px-3 py-2.5 text-[var(--brand-fg)]">
                  <div className="text-[10px] font-extrabold uppercase tracking-wide opacity-70">
                    Avantages Krid
                  </div>
                  <div className="mt-0.5 text-[13px] font-extrabold leading-snug">
                    Tes clients accèdent à leurs programmes avec une expérience pro.
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[var(--brand)]">
                  Premiers coachs
                </p>
                <p className="mt-2 text-sm font-semibold leading-relaxed text-white/85">
                  Tu fais partie des premiers coachs sur Krid. Ton retour nous aide à finir
                  l’app : on construit avec toi, pour que l’outil colle vraiment à ton métier.
                </p>
                <p className="mt-2 text-xs leading-relaxed text-white/45">
                  Merci de tester, signaler les angles morts, et pousser ce qui compte pour toi
                  au quotidien.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
  )
}
