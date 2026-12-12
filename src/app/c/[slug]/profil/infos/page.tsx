import Link from 'next/link'

import { ClientPortalAvatarPicker } from '../../../../../components/client-portal/ClientPortalAvatarPicker'
import { ClientPortalBrandSubmit } from '../../../../../components/client-portal/ClientPortalBrandSubmit'
import { ClientPortalShell } from '../../../../../components/client-portal/ClientPortalShell'
import {
  ClientProfilInfosTabs,
  type ProfilInfosTabId,
} from '../../../../../components/client-portal/ClientProfilInfosTabs'
import { SoftIconScale } from '../../../../../components/design/clientPortalSoftIcons'
import { contrastBrandFg } from '../../../../../lib/coach/clientBrandTheme'
import { portalShellProps, requireClientPortal } from '../../../../../lib/client-portal/context'
import { formatPriceCents } from '../../../../../lib/prestations/modules'
import { selectFieldClass, selectFieldStyle } from '../../../../../lib/ui/selectField'
import { createClient } from '../../../../../lib/supabase/server'
import { updateClientProfilAction } from '../actions'
import { requestInvoiceAction } from '../prestations/actions'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }> | { slug: string }
  searchParams?:
    | Promise<{
        tab?: string
        saved?: string
        error?: string
        invoice_requested?: string
      }>
    | {
        tab?: string
        saved?: string
        error?: string
        invoice_requested?: string
      }
}

function parseTab(raw: string | undefined): ProfilInfosTabId {
  if (raw === 'paiement' || raw === 'paiements') return 'paiement'
  return 'info'
}

function paymentStatusLabel(status: string) {
  switch (status) {
    case 'paid':
      return 'Payé'
    case 'pending':
      return 'En attente'
    case 'failed':
      return 'Échoué'
    case 'refunded':
      return 'Remboursé'
    default:
      return status
  }
}

function paymentSourceLabel(source: string) {
  switch (source) {
    case 'manual':
      return 'Manuel'
    case 'link':
      return 'Lien'
    case 'stripe':
      return 'Stripe'
    case 'showroom':
      return 'Showroom'
    default:
      return source
  }
}

export default async function ClientProfilInfosPage({ params, searchParams }: Props) {
  const { slug } = await Promise.resolve(params)
  const q = await Promise.resolve(searchParams ?? {})
  const tab = parseTab(typeof q.tab === 'string' ? q.tab : undefined)

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const ctx = await requireClientPortal(supabase, slug, user?.id)
  const brandFg = contrastBrandFg(ctx.primaryColor)
  const avatar = ctx.client.avatar_url?.trim() || null
  const returnTo =
    tab === 'paiement'
      ? `/c/${ctx.slug}/profil/infos?tab=paiement`
      : `/c/${ctx.slug}/profil/infos`

  const name =
    [ctx.client.first_name, ctx.client.last_name].filter(Boolean).join(' ').trim() ||
    ctx.client.email

  const [{ data: clientExtra }, { data: paymentsRaw }, { data: invoiceReqsRaw }] = await Promise.all([
    supabase
      .from('clients')
      .select('sex, birth_date, weight_kg, height_cm')
      .eq('id', ctx.client.id)
      .maybeSingle(),
    supabase
      .from('payment_ledger')
      .select(
        'id, amount_cents, status, source, paid_at, created_at, period_ym, prestation_id, prestations(id, name)',
      )
      .eq('client_id', ctx.client.id)
      .eq('coach_id', ctx.coachId)
      .order('created_at', { ascending: false })
      .limit(50),
    supabase
      .from('invoice_requests')
      .select('id, payment_ledger_id, status')
      .eq('client_id', ctx.client.id)
      .in('status', ['pending', 'done']),
  ])

  const payments = (paymentsRaw ?? []) as Array<{
    id: string
    amount_cents: number
    status: string
    source: string
    paid_at: string | null
    created_at: string
    period_ym: string | null
    prestation_id: string | null
    prestations: { id?: string; name?: string } | { id?: string; name?: string }[] | null
  }>

  const pendingByPayment = new Set(
    (invoiceReqsRaw ?? [])
      .filter((r) => r.status === 'pending' && r.payment_ledger_id)
      .map((r) => r.payment_ledger_id as string),
  )
  const doneByPayment = new Set(
    (invoiceReqsRaw ?? [])
      .filter((r) => r.status === 'done' && r.payment_ledger_id)
      .map((r) => r.payment_ledger_id as string),
  )

  return (
    <ClientPortalShell {...portalShellProps(ctx)}>
      <div className="grid gap-5">
        <div>
          <Link
            href={`/c/${ctx.slug}/profil`}
            className="text-xs font-bold text-[color:var(--muted)] hover:text-[color:var(--fg)]"
          >
            ← Profil
          </Link>
        </div>

        {q.invoice_requested ? (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-100">
            Demande de facture envoyée à ton coach.
          </div>
        ) : null}
        {q.error ? (
          <div className="rounded-xl border border-red-500/30 bg-red-950/40 px-4 py-3 text-sm text-red-100">
            {q.error}
          </div>
        ) : null}
        {q.saved ? (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-100">
            Infos enregistrées.
          </div>
        ) : null}

        <div className="flex items-center gap-4">
          <ClientPortalAvatarPicker
            slug={ctx.slug}
            clientId={ctx.client.id}
            returnTo={returnTo}
            primaryColor={ctx.primaryColor}
            brandFg={brandFg}
            hasAvatar={Boolean(avatar)}
            compact
          >
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatar}
                alt=""
                className="h-20 w-20 rounded-full object-cover shadow-da-md ring-2 ring-[var(--border)]"
              />
            ) : (
              <div
                className="flex h-20 w-20 items-center justify-center rounded-full text-2xl font-extrabold on-brand shadow-da-md"
                style={{ background: ctx.primaryColor, color: brandFg }}
              >
                {name.slice(0, 1).toUpperCase()}
              </div>
            )}
          </ClientPortalAvatarPicker>

          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-extrabold leading-tight" style={{ color: ctx.primaryColor }}>
              {name}
            </h1>
            <p className="mt-0.5 truncate text-sm text-[color:var(--muted)]">{ctx.client.email}</p>
            <p className="mt-1 text-sm text-[color:var(--muted)]">
              {tab === 'info' ? 'Compte · physique' : 'Historique · factures'}
            </p>
          </div>
        </div>

        <ClientProfilInfosTabs
          slug={ctx.slug}
          primaryColor={ctx.primaryColor}
          brandFg={brandFg}
          active={tab}
        />

        {tab === 'info' ? (
          <>
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
              <h2 className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                Compte
              </h2>
              <form action={updateClientProfilAction} className="mt-3 grid gap-3">
                <input type="hidden" name="slug" value={ctx.slug} />
                <input type="hidden" name="client_id" value={ctx.client.id} />
                <input type="hidden" name="return_to" value={`/c/${ctx.slug}/profil/infos`} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1 text-sm">
                    <span className="font-semibold text-[color:var(--fg)]">Prénom</span>
                    <input
                      name="first_name"
                      defaultValue={ctx.client.first_name ?? ''}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[color:var(--fg)]"
                    />
                  </label>
                  <label className="grid gap-1 text-sm">
                    <span className="font-semibold text-[color:var(--fg)]">Nom</span>
                    <input
                      name="last_name"
                      defaultValue={ctx.client.last_name ?? ''}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[color:var(--fg)]"
                    />
                  </label>
                </div>
                <label className="grid gap-1 text-sm">
                  <span className="font-semibold text-[color:var(--fg)]">Email</span>
                  <input
                    value={ctx.client.email}
                    disabled
                    className="rounded-lg border border-[var(--border)] bg-[var(--accent)] px-3 py-2 text-[color:var(--muted)]"
                  />
                </label>
                <label className="grid gap-1 text-sm">
                  <span className="font-semibold text-[color:var(--fg)]">Téléphone</span>
                  <input
                    name="phone"
                    defaultValue={ctx.client.phone ?? ''}
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[color:var(--fg)]"
                  />
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1 text-sm">
                    <span className="font-semibold text-[color:var(--fg)]">Sexe</span>
                    <select
                      name="sex"
                      defaultValue={clientExtra?.sex ?? ''}
                      className={selectFieldClass}
                      style={selectFieldStyle}
                    >
                      <option value="">—</option>
                      <option value="F">Femme</option>
                      <option value="M">Homme</option>
                      <option value="X">Autre</option>
                    </select>
                  </label>
                  <label className="grid gap-1 text-sm">
                    <span className="font-semibold text-[color:var(--fg)]">Date de naissance</span>
                    <input
                      type="date"
                      name="birth_date"
                      defaultValue={clientExtra?.birth_date ?? ''}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[color:var(--fg)]"
                    />
                  </label>
                </div>
                <ClientPortalBrandSubmit
                  primaryColor={ctx.primaryColor}
                  brandFg={brandFg}
                  className="w-full sm:w-auto"
                >
                  Enregistrer
                </ClientPortalBrandSubmit>
              </form>
            </section>

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
              <div className="flex items-center gap-2">
                <SoftIconScale size={28} />
                <div>
                  <h2 className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                    Physique
                  </h2>
                  <p className="text-xs text-[color:var(--muted)]">Via bilans</p>
                </div>
              </div>
              {clientExtra?.weight_kg != null || clientExtra?.height_cm != null ? (
                <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  {clientExtra?.weight_kg != null ? (
                    <li className="rounded-xl bg-[var(--accent)] px-3 py-2 ring-1 ring-[var(--border)]">
                      <span className="font-semibold text-[color:var(--fg)]">Poids</span>
                      <span className="ml-2 text-[color:var(--muted)]">
                        {clientExtra.weight_kg} kg
                      </span>
                    </li>
                  ) : null}
                  {clientExtra?.height_cm != null ? (
                    <li className="rounded-xl bg-[var(--accent)] px-3 py-2 ring-1 ring-[var(--border)]">
                      <span className="font-semibold text-[color:var(--fg)]">Taille</span>
                      <span className="ml-2 text-[color:var(--muted)]">
                        {clientExtra.height_cm} cm
                      </span>
                    </li>
                  ) : null}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-[color:var(--muted)]">Pas encore renseigné.</p>
              )}
            </section>
          </>
        ) : null}

        {tab === 'paiement' ? (
          <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-da-sm">
            {!payments.length ? (
              <p className="px-4 py-6 text-sm text-[color:var(--muted)]">
                Aucun paiement pour l’instant.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--border)]">
                {payments.map((pay) => {
                  const prestaRaw = pay.prestations
                  const presta = Array.isArray(prestaRaw) ? prestaRaw[0] : prestaRaw
                  const when = pay.paid_at || pay.created_at
                  const pending = pendingByPayment.has(pay.id)
                  const done = doneByPayment.has(pay.id)
                  const canRequest = pay.status === 'paid' && !pending && !done

                  return (
                    <li key={pay.id} className="px-4 py-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[color:var(--fg)]">
                            {presta?.name?.trim() || 'Paiement'}
                          </p>
                          <p className="mt-0.5 text-xs text-[color:var(--muted)]">
                            {when ? new Date(when).toLocaleDateString('fr-FR') : ''}
                            {pay.period_ym ? ` · ${pay.period_ym}` : ''}
                            {` · ${paymentSourceLabel(pay.source)}`}
                            {` · ${paymentStatusLabel(pay.status)}`}
                          </p>
                        </div>
                        <p
                          className="shrink-0 text-sm font-extrabold tabular-nums"
                          style={{ color: ctx.primaryColor }}
                        >
                          {formatPriceCents(pay.amount_cents)}
                        </p>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {done ? (
                          <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-200 ring-1 ring-emerald-500/25">
                            Facture émise
                          </span>
                        ) : null}
                        {pending ? (
                          <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-100 ring-1 ring-amber-500/25">
                            Facture demandée
                          </span>
                        ) : null}
                        {canRequest ? (
                          <form action={requestInvoiceAction}>
                            <input type="hidden" name="slug" value={ctx.slug} />
                            <input type="hidden" name="return_to" value={returnTo} />
                            <input type="hidden" name="payment_ledger_id" value={pay.id} />
                            <button
                              type="submit"
                              className="rounded-lg px-3 py-1.5 text-xs font-bold on-brand"
                              style={{ backgroundColor: ctx.primaryColor, color: brandFg }}
                            >
                              Demander une facture
                            </button>
                          </form>
                        ) : null}
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        ) : null}
      </div>
    </ClientPortalShell>
  )
}
