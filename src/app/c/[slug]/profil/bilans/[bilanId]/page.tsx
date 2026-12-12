import { redirect } from 'next/navigation'

import { ClientPortalBrandSubmit } from '../../../../../../components/client-portal/ClientPortalBrandSubmit'
import { ClientPortalShell } from '../../../../../../components/client-portal/ClientPortalShell'
import { SoftIconBell } from '../../../../../../components/design/clientPortalSoftIcons'
import {
  getInstance,
  isClientEditable,
  statusLabel,
} from '../../../../../../lib/bilans/bilans'
import { chatDb } from '../../../../../../lib/chat/chat'
import { contrastBrandFg } from '../../../../../../lib/coach/clientBrandTheme'
import { portalShellProps, requireClientPortal } from '../../../../../../lib/client-portal/context'
import { createClient } from '../../../../../../lib/supabase/server'
import { createServiceRoleClient } from '../../../../../../lib/supabase/serviceRole'
import { submitBilanAction } from '../actions'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string; bilanId: string }> | { slug: string; bilanId: string }
  searchParams?: Promise<{ error?: string; saved?: string }> | { error?: string; saved?: string }
}

export default async function ClientBilanDetailPage({ params, searchParams }: Props) {
  const { slug, bilanId } = await Promise.resolve(params)
  const q = await Promise.resolve(searchParams ?? {})
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const ctx = await requireClientPortal(supabase, slug, user?.id)
  const instance = await getInstance(supabase, bilanId)

  if (!instance || instance.client_id !== ctx.client.id) {
    redirect(`/c/${slug}/profil/bilans?error=` + encodeURIComponent('Bilan introuvable'))
  }

  // Marque ouvert
  if (!instance.client_opened_at) {
    const db = chatDb(supabase)
    await db
      .from('bilan_instances')
      .update({ client_opened_at: new Date().toISOString() })
      .eq('id', bilanId)
      .is('client_opened_at', null)
  }

  // Lock lazy
  if (
    (instance.status === 'waiting' || instance.status === 'in_progress') &&
    new Date(instance.due_at).getTime() < Date.now()
  ) {
    const db = chatDb(supabase)
    await db
      .from('bilan_instances')
      .update({ status: 'no_response', updated_at: new Date().toISOString() })
      .eq('id', bilanId)
      .in('status', ['waiting', 'in_progress'])
  }

  const editable = isClientEditable(instance.status, instance.due_at)
  const schema = instance.schema_snapshot
  const payload = instance.payload
  const brandFg = contrastBrandFg(ctx.primaryColor)

  const photoUrls = await Promise.all(
    (payload.photos ?? []).map(async (p) => {
      const admin = createServiceRoleClient()
      if (!admin) return { ...p, url: null as string | null }
      const { data } = await admin.storage.from('bilans').createSignedUrl(p.path, 3600)
      return { ...p, url: data?.signedUrl ?? null }
    })
  )

  return (
    <ClientPortalShell {...portalShellProps(ctx)}>
      <div className="grid gap-5">
        <div className="flex items-start gap-3">
          <SoftIconBell size={32} />
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-extrabold" style={{ color: ctx.primaryColor }}>
              {instance.title}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[color:var(--muted)]">
              <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold ring-1 ring-[var(--border)]">
                {statusLabel(instance.status)}
              </span>
              <span>avant le {new Date(instance.due_at).toLocaleDateString('fr-FR')}</span>
            </p>
          </div>
        </div>

        {q.saved ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            Bilan envoyé.
          </div>
        ) : null}
        {q.error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
            {q.error}
          </div>
        ) : null}

        {editable ? (
          <form action={submitBilanAction} className="grid gap-5">
            <input type="hidden" name="slug" value={ctx.slug} />
            <input type="hidden" name="instance_id" value={instance.id} />

            {schema.measurements.length ? (
              <section className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                  Mensurations
                </h2>
                {schema.measurements.map((m) => (
                  <label key={m.id} className="grid gap-1 text-sm">
                    <span className="font-semibold text-[color:var(--fg)]">
                      {m.label} ({m.unit})
                    </span>
                    <input
                      name={`m_${m.id}`}
                      defaultValue={payload.measurements?.[m.id] ?? ''}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[color:var(--fg)]"
                    />
                  </label>
                ))}
              </section>
            ) : null}

            {schema.questions.length ? (
              <section className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                  Questions
                </h2>
                {schema.questions.map((qq) => (
                  <label key={qq.id} className="grid gap-1 text-sm">
                    <span className="font-semibold text-[color:var(--fg)]">{qq.label}</span>
                    <textarea
                      name={`q_${qq.id}`}
                      rows={3}
                      defaultValue={payload.questions?.[qq.id] ?? ''}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[color:var(--fg)]"
                    />
                  </label>
                ))}
              </section>
            ) : null}

            {schema.photos ? (
              <section className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                  Photos
                </h2>
                {photoUrls.length ? (
                  <ul className="grid grid-cols-2 gap-2">
                    {photoUrls.map((p, i) =>
                      p.url ? (
                        <li key={i}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.url}
                            alt=""
                            className="aspect-square w-full rounded-lg object-cover"
                          />
                        </li>
                      ) : null
                    )}
                  </ul>
                ) : null}
                <input
                  name="photo"
                  type="file"
                  accept="image/*"
                  multiple
                  className="text-xs text-[color:var(--muted)]"
                />
                <input
                  name="photo_label"
                  placeholder="Libellé optionnel"
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[color:var(--fg)]"
                />
              </section>
            ) : null}

            <ClientPortalBrandSubmit
              primaryColor={ctx.primaryColor}
              brandFg={brandFg}
              pendingLabel="Envoi…"
              className="w-full py-3"
            >
              Envoyer le bilan
            </ClientPortalBrandSubmit>
          </form>
        ) : (
          <div className="grid gap-4">
            {schema.measurements.length ? (
              <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                  Mensurations
                </h2>
                <ul className="mt-2 grid gap-1 text-sm text-[color:var(--fg)]">
                  {schema.measurements.map((m) => (
                    <li key={m.id}>
                      <strong>{m.label}</strong> : {payload.measurements?.[m.id] || '—'} {m.unit}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            {schema.questions.length ? (
              <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                  Questions
                </h2>
                <ul className="mt-2 grid gap-3 text-sm">
                  {schema.questions.map((qq) => (
                    <li key={qq.id}>
                      <p className="font-semibold text-[color:var(--muted)]">{qq.label}</p>
                      <p className="text-[color:var(--fg)]">{payload.questions?.[qq.id] || '—'}</p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            {schema.photos && photoUrls.length ? (
              <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                  Photos
                </h2>
                <ul className="mt-2 grid grid-cols-2 gap-2">
                  {photoUrls.map((p, i) =>
                    p.url ? (
                      <li key={i}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.url}
                          alt=""
                          className="aspect-square w-full rounded-lg object-cover"
                        />
                      </li>
                    ) : null
                  )}
                </ul>
              </section>
            ) : null}
            {instance.status === 'no_response' ? (
              <p className="text-sm text-red-700">Délai dépassé — formulaire verrouillé.</p>
            ) : null}
          </div>
        )}
      </div>
    </ClientPortalShell>
  )
}
