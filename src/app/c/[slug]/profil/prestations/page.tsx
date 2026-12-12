import Link from 'next/link'

import { ClientPortalPrestaCard } from '../../../../../components/client-portal/ClientPortalPrestaCard'
import { ClientPortalSoftEmpty } from '../../../../../components/client-portal/ClientPortalSoftEmpty'
import { ClientPortalShell } from '../../../../../components/client-portal/ClientPortalShell'
import { contrastBrandFg } from '../../../../../lib/coach/clientBrandTheme'
import { portalShellProps, requireClientPortal } from '../../../../../lib/client-portal/context'
import { parseModules } from '../../../../../lib/prestations/modules'
import { createClient } from '../../../../../lib/supabase/server'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }> | { slug: string }
  searchParams?:
    | Promise<{ error?: string; invoice_requested?: string }>
    | { error?: string; invoice_requested?: string }
}

export default async function ClientPrestationsPage({ params, searchParams }: Props) {
  const { slug } = await Promise.resolve(params)
  const q = await Promise.resolve(searchParams ?? {})
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const ctx = await requireClientPortal(supabase, slug, user?.id)
  const brandFg = contrastBrandFg(ctx.primaryColor)

  const { data: grants } = await supabase
    .from('client_grants')
    .select(
      'id, status, modules, starts_at, ends_at, prestation_id, prestations(id, name, pricing_type, photo_url)'
    )
    .eq('client_id', ctx.client.id)
    .eq('coach_id', ctx.coachId)
    .order('created_at', { ascending: false })

  const { data: payments } = await supabase
    .from('payment_ledger')
    .select('id, amount_cents, status, source, paid_at, created_at, period_ym, prestation_id')
    .eq('client_id', ctx.client.id)
    .eq('coach_id', ctx.coachId)
    .order('created_at', { ascending: false })

  const active = (grants ?? []).filter((g) => g.status === 'active')
  const ended = (grants ?? []).filter((g) => g.status !== 'active')

  function paymentsFor(prestationId: string) {
    return (payments ?? []).filter((p) => p.prestation_id === prestationId)
  }

  function renderGrant(g: NonNullable<typeof grants>[number]) {
    const p = g.prestations as
      | { id?: string; name?: string; pricing_type?: string; photo_url?: string | null }
      | { id?: string; name?: string; pricing_type?: string; photo_url?: string | null }[]
      | null
    const presta = Array.isArray(p) ? p[0] : p
    const mods = parseModules(g.modules)
    const rows = presta?.id ? paymentsFor(presta.id) : []
    const paid = rows.filter((r) => r.status === 'paid')
    const active = g.status === 'active'

    return (
      <li key={g.id}>
        <ClientPortalPrestaCard
          name={presta?.name ?? 'Prestation'}
          photoUrl={presta?.photo_url}
          modules={mods}
          locked={!active}
          href={`/c/${ctx.slug}/profil/prestations/${g.id}`}
          primaryColor={ctx.primaryColor}
          brandFg={brandFg}
          ctaLabel="Voir"
          priceLabel={
            paid.length
              ? `${paid.length} paiement${paid.length > 1 ? 's' : ''}`
              : active
                ? 'Accès actif'
                : 'Passé'
          }
          meta={
            <>
              {presta?.pricing_type === 'renewable' ? 'Mensuel' : 'Unique'}
              {g.starts_at
                ? ` · depuis ${new Date(g.starts_at).toLocaleDateString('fr-FR')}`
                : ''}
            </>
          }
        />
      </li>
    )
  }

  return (
    <ClientPortalShell {...portalShellProps(ctx)}>
      <div className="grid gap-5">
        <div>
          <h1 className="text-2xl font-extrabold" style={{ color: ctx.primaryColor }}>
            Mes prestations
          </h1>
          <p className="mt-1 text-sm text-[color:var(--muted)]">Accès &amp; historique des paiements</p>
        </div>

        {q.invoice_requested ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            Demande de facture envoyée à ton coach.
          </div>
        ) : null}
        {q.error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{q.error}</div>
        ) : null}

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
          <h2 className="text-sm font-extrabold" style={{ color: ctx.primaryColor }}>
            Facture
          </h2>
          <p className="mt-2 text-sm text-[color:var(--muted)]">
            Une facture se demande sur un paiement précis.
          </p>
          <Link
            href={`/c/${ctx.slug}/profil/infos?tab=paiement`}
            className="mt-3 inline-flex rounded-lg px-4 py-2 text-sm font-bold on-brand"
            style={{ background: ctx.primaryColor, color: brandFg }}
          >
            Voir mes paiements →
          </Link>
        </section>

        <section className="grid gap-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
            Actives
          </h2>
          {!active.length ? (
            <ClientPortalSoftEmpty>
              Aucun accès actif.{' '}
              <Link href={`/c/${ctx.slug}/showroom`} className="font-semibold underline">
                Voir le showroom
              </Link>
            </ClientPortalSoftEmpty>
          ) : (
            <ul className="grid gap-3">{active.map(renderGrant)}</ul>
          )}
        </section>

        {ended.length ? (
          <section className="grid gap-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
              Passées
            </h2>
            <ul className="grid gap-3">{ended.map(renderGrant)}</ul>
          </section>
        ) : null}
      </div>
    </ClientPortalShell>
  )
}
