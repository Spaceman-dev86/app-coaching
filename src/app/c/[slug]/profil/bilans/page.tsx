import Link from 'next/link'

import { ClientPortalSoftEmpty } from '../../../../../components/client-portal/ClientPortalSoftEmpty'
import { ClientPortalShell } from '../../../../../components/client-portal/ClientPortalShell'
import { SoftIconBell } from '../../../../../components/design/clientPortalSoftIcons'
import {
  isClientEditable,
  listInstancesForClient,
  statusLabel,
} from '../../../../../lib/bilans/bilans'
import { portalShellProps, requireClientPortal } from '../../../../../lib/client-portal/context'
import { createClient } from '../../../../../lib/supabase/server'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }> | { slug: string }
  searchParams?: Promise<{ error?: string }> | { error?: string }
}

export default async function ClientBilansPage({ params, searchParams }: Props) {
  const { slug } = await Promise.resolve(params)
  const q = await Promise.resolve(searchParams ?? {})
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const ctx = await requireClientPortal(supabase, slug, user?.id)

  let instances: Awaited<ReturnType<typeof listInstancesForClient>> = []
  let loadError: string | null = null
  try {
    instances = await listInstancesForClient(supabase, ctx.client.id)
  } catch (e) {
    loadError = e instanceof Error ? e.message : 'Erreur'
  }

  const todo = instances.filter((inst) => isClientEditable(inst.status, inst.due_at))
  const done = instances.filter((inst) => !isClientEditable(inst.status, inst.due_at))
  const unopened = todo.filter((inst) => !inst.client_opened_at).length

  return (
    <ClientPortalShell {...portalShellProps(ctx)} profilBadgeCount={unopened}>
      <div className="grid gap-5">
        <div>
          <h1 className="text-2xl font-extrabold" style={{ color: ctx.primaryColor }}>
            Bilans
          </h1>
          <p className="mt-1 text-sm text-[color:var(--muted)]">À remplir · historique</p>
        </div>

        {q.error || loadError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
            {q.error || loadError}
          </div>
        ) : null}

        {!instances.length && !loadError ? (
          <ClientPortalSoftEmpty Icon={SoftIconBell}>
            Aucun bilan pour l’instant.
          </ClientPortalSoftEmpty>
        ) : (
          <>
            <section className="grid gap-3">
              <h2 className="text-xs font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                À faire
              </h2>
              {!todo.length ? (
                <p className="text-sm text-[color:var(--muted)]">Rien à remplir pour le moment.</p>
              ) : (
                <ul className="grid gap-2">
                  {todo.map((inst) => (
                    <li key={inst.id}>
                      <Link
                        href={`/c/${ctx.slug}/profil/bilans/${inst.id}`}
                        className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-da-sm"
                      >
                        <SoftIconBell size={28} />
                        <div className="min-w-0 flex-1">
                          <p className="flex items-center gap-2 truncate font-semibold text-[color:var(--fg)]">
                            {!inst.client_opened_at ? (
                              <span className="h-2 w-2 shrink-0 rounded-full bg-red-500" aria-hidden />
                            ) : null}
                            {inst.title}
                          </p>
                          <p className="text-xs text-[color:var(--muted)]">
                            Avant le {new Date(inst.due_at).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-[var(--accent)] px-2 py-1 text-[10px] font-bold text-[color:var(--fg)] ring-1 ring-[var(--border)]">
                          {statusLabel(inst.status)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {done.length ? (
              <section className="grid gap-3">
                <h2 className="text-xs font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                  Historique
                </h2>
                <ul className="grid gap-2">
                  {done.map((inst) => (
                    <li key={inst.id}>
                      <Link
                        href={`/c/${ctx.slug}/profil/bilans/${inst.id}`}
                        className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 opacity-90 shadow-da-sm"
                      >
                        <SoftIconBell size={28} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-[color:var(--fg)]">{inst.title}</p>
                          <p className="text-xs text-[color:var(--muted)]">
                            {inst.submitted_at
                              ? `Soumis le ${new Date(inst.submitted_at).toLocaleDateString('fr-FR')}`
                              : `Échéance ${new Date(inst.due_at).toLocaleDateString('fr-FR')}`}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-[var(--accent)] px-2 py-1 text-[10px] font-bold text-[color:var(--muted)] ring-1 ring-[var(--border)]">
                          {statusLabel(inst.status)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </>
        )}
      </div>
    </ClientPortalShell>
  )
}
