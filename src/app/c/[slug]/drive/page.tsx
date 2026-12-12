import { Suspense } from 'react'

import { ClientPortalSoftEmpty } from '../../../../components/client-portal/ClientPortalSoftEmpty'
import { ClientPortalShell } from '../../../../components/client-portal/ClientPortalShell'
import { PortalDriveLink, PortalDrivePending } from '../../../../components/client-portal/PortalDrivePending'
import { SoftIconDrive, SoftIconFile } from '../../../../components/design/clientPortalSoftIcons'
import { contrastBrandFg } from '../../../../lib/coach/clientBrandTheme'
import {
  portalShellProps,
  requireClientPortal,
  requirePortalModule,
} from '../../../../lib/client-portal/context'
import {
  createSignedDownloadUrl,
  formatBytes,
  isPreviewableMime,
  loadClientDriveTree,
} from '../../../../lib/drive/drive'
import { createClient } from '../../../../lib/supabase/server'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }> | { slug: string }
  searchParams?: Promise<{ folder?: string }> | { folder?: string }
}

export default async function ClientDrivePage({ params, searchParams }: Props) {
  const { slug } = await Promise.resolve(params)
  const sp = await Promise.resolve(searchParams ?? {})
  const folderParam = (sp.folder ?? '').trim() || null

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const ctx = await requireClientPortal(supabase, slug, user?.id)
  requirePortalModule(ctx, 'drive')
  const brandFg = contrastBrandFg(ctx.primaryColor)

  let tree: Awaited<ReturnType<typeof loadClientDriveTree>> | null = null
  let loadError: string | null = null
  try {
    tree = await loadClientDriveTree(supabase, ctx.client.id, folderParam)
  } catch (e) {
    loadError = e instanceof Error ? e.message : 'Erreur'
  }

  const filesWithUrls = tree
    ? await Promise.all(
        tree.files.map(async (f) => ({
          ...f,
          url: await createSignedDownloadUrl(supabase, f.storage_path),
        })),
      )
    : []

  const base = `/c/${ctx.slug}/drive`

  return (
    <ClientPortalShell {...portalShellProps(ctx)}>
      <Suspense fallback={null}>
        <PortalDrivePending>
          <div className="grid gap-5">
            <div>
              <h1 className="text-2xl font-extrabold" style={{ color: ctx.primaryColor }}>
                Drive
              </h1>
              <p className="mt-1 text-sm text-[color:var(--muted)]">
                Fichiers partagés par ton coach · lecture seule
              </p>
            </div>

            {tree?.folderId ? (
              <nav className="flex flex-wrap items-center gap-1 text-xs font-semibold text-[color:var(--muted)]">
                {tree.breadcrumb.map((b, i) => (
                  <span key={`${b.id}-${i}`} className="flex items-center gap-1">
                    {i > 0 ? <span className="opacity-50">/</span> : null}
                    {b.id ? (
                      <PortalDriveLink
                        href={`${base}?folder=${b.id}`}
                        className="hover:underline"
                        style={{ color: ctx.primaryColor }}
                      >
                        {b.name}
                      </PortalDriveLink>
                    ) : (
                      <PortalDriveLink
                        href={base}
                        className="hover:underline"
                        style={{ color: ctx.primaryColor }}
                      >
                        {b.name === 'Docs' ? 'Drive' : b.name}
                      </PortalDriveLink>
                    )}
                  </span>
                ))}
                {tree.folderName ? (
                  <span className="flex items-center gap-1">
                    <span className="opacity-50">/</span>
                    <span className="text-[color:var(--fg)]">{tree.folderName}</span>
                  </span>
                ) : null}
              </nav>
            ) : null}

            {tree?.folderId ? (
              <PortalDriveLink
                href={tree.parentId ? `${base}?folder=${tree.parentId}` : base}
                className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-[color:var(--muted)] hover:underline"
              >
                <span aria-hidden>‹</span> Dossier parent
              </PortalDriveLink>
            ) : null}

            {loadError ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
                {loadError}
              </div>
            ) : null}

            {tree && !tree.folders.length && !filesWithUrls.length && !loadError ? (
              <ClientPortalSoftEmpty Icon={SoftIconDrive}>
                {tree.folderId
                  ? 'Ce dossier est vide.'
                  : 'Aucun document partagé pour l’instant.'}
              </ClientPortalSoftEmpty>
            ) : null}

            {tree?.folders.length ? (
              <section className="grid gap-2">
                <h2 className="text-xs font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                  Dossiers
                </h2>
                <ul className="grid gap-2">
                  {tree.folders.map((f) => (
                    <li key={f.id}>
                      <PortalDriveLink
                        href={`${base}?folder=${f.id}`}
                        className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-da-sm"
                      >
                        <SoftIconDrive size={28} />
                        <span className="min-w-0 flex-1 truncate font-semibold text-[color:var(--fg)]">
                          {f.name}
                        </span>
                        <span
                          className="text-xs font-bold"
                          style={{ color: ctx.primaryColor }}
                        >
                          ›
                        </span>
                      </PortalDriveLink>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {filesWithUrls.length ? (
              <section className="grid gap-2">
                <h2 className="text-xs font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                  Fichiers
                </h2>
                <ul className="grid gap-2">
                  {filesWithUrls.map((f) => {
                    const canPreview = isPreviewableMime(f.mime_type, f.name)
                    return (
                      <li
                        key={f.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-da-sm"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <SoftIconFile size={28} />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[color:var(--fg)]">{f.name}</p>
                            <p className="text-xs text-[color:var(--muted)]">
                              {formatBytes(f.size_bytes)}
                            </p>
                          </div>
                        </div>
                        {f.url ? (
                          <div className="flex flex-wrap items-center gap-2">
                            {canPreview ? (
                              <a
                                href={f.url}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-lg px-3 py-1.5 text-xs font-bold on-brand"
                                style={{ backgroundColor: ctx.primaryColor, color: brandFg }}
                              >
                                Ouvrir
                              </a>
                            ) : null}
                            <a
                              href={f.url}
                              download={f.name}
                              className="rounded-lg border border-[var(--border)] bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[color:var(--fg)]"
                            >
                              Télécharger
                            </a>
                          </div>
                        ) : (
                          <span className="text-xs text-[color:var(--muted)]">Indisponible</span>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </section>
            ) : null}
          </div>
        </PortalDrivePending>
      </Suspense>
    </ClientPortalShell>
  )
}
