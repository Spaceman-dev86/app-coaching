import Link from 'next/link'
import { notFound } from 'next/navigation'

import { ClientPortalModulePills } from '../../../../../../components/client-portal/ClientPortalPrestaCard'
import { ClientPortalProgressArc } from '../../../../../../components/client-portal/ClientPortalProgressArc'
import { ClientPortalShell } from '../../../../../../components/client-portal/ClientPortalShell'
import { SoftIconDumbbell } from '../../../../../../components/design/clientPortalSoftIcons'
import { contrastBrandFg } from '../../../../../../lib/coach/clientBrandTheme'
import { portalShellProps, requireClientPortal } from '../../../../../../lib/client-portal/context'
import { loadGrantFitnessProgress } from '../../../../../../lib/client-portal/grantProgress'
import { formatPriceCents, parseModules } from '../../../../../../lib/prestations/modules'
import { createClient } from '../../../../../../lib/supabase/server'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string; grantId: string }> | { slug: string; grantId: string }
}

function sourceLabel(s: string) {
  switch (s) {
    case 'manual':
      return 'Manuel'
    case 'link':
      return 'Lien'
    case 'stripe':
      return 'Stripe'
    case 'showroom':
      return 'Showroom'
    default:
      return s
  }
}

export default async function ClientGrantDetailPage({ params }: Props) {
  const { slug, grantId } = await Promise.resolve(params)
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const ctx = await requireClientPortal(supabase, slug, user?.id)
  const brandFg = contrastBrandFg(ctx.primaryColor)

  const { data: grant } = await supabase
    .from('client_grants')
    .select(
      'id, status, modules, starts_at, ends_at, prestation_id, prestations(id, name, description, pricing_type, photo_url, program_template_id, program_template_ids)'
    )
    .eq('id', grantId)
    .eq('client_id', ctx.client.id)
    .eq('coach_id', ctx.coachId)
    .maybeSingle()

  if (!grant) notFound()

  const prestaRaw = grant.prestations as
    | {
        id?: string
        name?: string
        description?: string | null
        pricing_type?: string
        photo_url?: string | null
        program_template_id?: string | null
        program_template_ids?: unknown
      }
    | {
        id?: string
        name?: string
        description?: string | null
        pricing_type?: string
        photo_url?: string | null
        program_template_id?: string | null
        program_template_ids?: unknown
      }[]
    | null
  const presta = Array.isArray(prestaRaw) ? prestaRaw[0] : prestaRaw
  const mods = parseModules(grant.modules)
  const active = grant.status === 'active'

  const progress = await loadGrantFitnessProgress(supabase, {
    clientId: ctx.client.id,
    grantId: grant.id,
    prestation: presta,
    fallbackActivePlans: mods.includes('fitness'),
  })

  const { data: payments } = presta?.id
    ? await supabase
        .from('payment_ledger')
        .select('id, amount_cents, status, source, paid_at, created_at, period_ym')
        .eq('client_id', ctx.client.id)
        .eq('prestation_id', presta.id)
        .eq('status', 'paid')
        .order('created_at', { ascending: false })
    : { data: [] }

  const FALLBACK =
    'linear-gradient(145deg, #1e1b4b 0%, #4c1d95 40%, #0ea5e9 100%)'

  return (
    <ClientPortalShell {...portalShellProps(ctx)}>
      <div className="grid gap-5">
        <div
          className="relative h-36 overflow-hidden rounded-[var(--radius-lg)] shadow-da-md ring-1 ring-[var(--border)]"
          style={presta?.photo_url ? undefined : { background: FALLBACK }}
        >
          {presta?.photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={presta.photo_url}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-3 left-3 right-3">
            <p className="text-lg font-extrabold text-white drop-shadow">
              {presta?.name ?? 'Prestation'}
            </p>
            <p className="text-xs text-white/80">
              {active ? 'Accès actif' : 'Terminé'}
              {presta?.pricing_type === 'renewable' ? ' · mensuel' : ' · unique'}
            </p>
          </div>
        </div>

        <ClientPortalModulePills modules={mods} />

        {presta?.description ? (
          <p className="text-sm text-[color:var(--muted)]">{presta.description}</p>
        ) : null}

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
          <div className="mb-2 flex items-center gap-2">
            <SoftIconDumbbell size={26} />
            <h2 className="text-sm font-extrabold" style={{ color: ctx.primaryColor }}>
              Avancement
            </h2>
          </div>
          {progress.sessionsTotal > 0 ? (
            <>
              <ClientPortalProgressArc
                percent={progress.percent}
                primaryColor={ctx.primaryColor}
                done={progress.sessionsDone}
                total={progress.sessionsTotal}
              />
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-[var(--accent)] px-2 py-2 ring-1 ring-[var(--border)]">
                  <p className="text-lg font-extrabold tabular-nums text-[color:var(--fg)]">
                    {progress.sessionsDone}
                  </p>
                  <p className="text-[10px] font-bold uppercase text-[color:var(--muted)]">
                    Faites
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--accent)] px-2 py-2 ring-1 ring-[var(--border)]">
                  <p className="text-lg font-extrabold tabular-nums text-[color:var(--fg)]">
                    {progress.sessionsLeft}
                  </p>
                  <p className="text-[10px] font-bold uppercase text-[color:var(--muted)]">
                    Restantes
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--accent)] px-2 py-2 ring-1 ring-[var(--border)]">
                  <p className="text-lg font-extrabold tabular-nums text-[color:var(--fg)]">
                    {progress.sessionsTotal}
                  </p>
                  <p className="text-[10px] font-bold uppercase text-[color:var(--muted)]">
                    Total
                  </p>
                </div>
              </div>
              {progress.planTitles.length ? (
                <p className="mt-3 text-xs text-[color:var(--muted)]">
                  Programme{progress.planTitles.length > 1 ? 's' : ''} :{' '}
                  {progress.planTitles.join(' · ')}
                </p>
              ) : null}
              <Link
                href={`/c/${ctx.slug}/seance`}
                className="mt-3 inline-flex text-sm font-bold"
                style={{ color: ctx.primaryColor }}
              >
                Voir mes séances →
              </Link>
            </>
          ) : (
            <p className="text-sm text-[color:var(--muted)]">
              Pas encore de programme fitness lié à cet accès.
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm shadow-da-sm">
          <h2 className="text-xs font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
            Période
          </h2>
          <p className="mt-1 text-[color:var(--fg)]">
            {grant.starts_at
              ? `Depuis ${new Date(grant.starts_at).toLocaleDateString('fr-FR')}`
              : 'Début non renseigné'}
            {grant.ends_at
              ? ` · fin ${new Date(grant.ends_at).toLocaleDateString('fr-FR')}`
              : ''}
          </p>
          <span
            className="mt-2 inline-block rounded-full px-2.5 py-1 text-[10px] font-extrabold"
            style={
              active
                ? { background: ctx.primaryColor, color: brandFg }
                : { background: 'rgba(244,63,94,0.12)', color: '#e11d48' }
            }
          >
            {active ? 'Actif' : 'Passé'}
          </span>
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
          <h2 className="text-xs font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
            Paiements
          </h2>
          {!payments?.length ? (
            <p className="mt-2 text-sm text-[color:var(--muted)]">Aucun paiement Payé enregistré.</p>
          ) : (
            <ul className="mt-2 divide-y divide-[var(--border)]">
              {payments.map((pay) => (
                <li
                  key={pay.id}
                  className="flex flex-wrap justify-between gap-2 py-2 text-sm text-[color:var(--fg)]"
                >
                  <span className="text-[color:var(--muted)]">
                    {new Date(pay.paid_at || pay.created_at).toLocaleDateString('fr-FR')}
                    {' · '}
                    {sourceLabel(pay.source)}
                  </span>
                  <span className="font-semibold">{formatPriceCents(pay.amount_cents)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </ClientPortalShell>
  )
}
