import Link from 'next/link'
import { notFound } from 'next/navigation'

import { ClientDiyDraftActions } from '../../../../../../components/client-portal/ClientDiyDraftActions'
import { ClientPortalShell } from '../../../../../../components/client-portal/ClientPortalShell'
import { ClientSnapshotPreview } from '../../../../../../components/client-portal/ClientSnapshotPreview'
import { portalShellProps, requireClientPortal } from '../../../../../../lib/client-portal/context'
import { countDiySnapshotParts } from '../../../../../../lib/client-portal/diySessions'
import type { SessionRunSnapshot } from '../../../../../../lib/client-portal/sessionRuns'
import { chatDb } from '../../../../../../lib/chat/chat'
import { createClient } from '../../../../../../lib/supabase/server'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string; draftId: string }> | { slug: string; draftId: string }
  searchParams?: Promise<{ error?: string }> | { error?: string }
}

export default async function ClientDiyDraftPage({ params, searchParams }: Props) {
  const { slug, draftId } = await Promise.resolve(params)
  const q = await Promise.resolve(searchParams ?? {})
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const ctx = await requireClientPortal(supabase, slug, user?.id)

  const db = chatDb(supabase)
  const { data: draft } = await db
    .from('client_diy_sessions')
    .select('id, title, snapshot, updated_at')
    .eq('id', draftId)
    .eq('client_id', ctx.client.id)
    .is('deleted_at', null)
    .maybeSingle()

  if (!draft) notFound()

  const snapshot = draft.snapshot as SessionRunSnapshot
  const parts = countDiySnapshotParts(snapshot)
  const bits: string[] = []
  if (parts.blocks) bits.push(`${parts.blocks} bloc${parts.blocks !== 1 ? 's' : ''}`)
  if (parts.exercises) bits.push(`${parts.exercises} exo${parts.exercises !== 1 ? 's' : ''}`)
  const subtitle = bits.length ? bits.join(' · ') : 'À refaire ou modifier'

  return (
    <ClientPortalShell {...portalShellProps(ctx)}>
      <div className="grid gap-5">
        <header className="grid gap-1">
          <Link
            href={`/c/${ctx.slug}/seance?tab=mes`}
            className="w-fit text-xs font-bold text-[color:var(--muted)] hover:text-[color:var(--fg)]"
          >
            ← Mes séances
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[color:var(--fg)]">
            {draft.title?.trim() || 'Séance libre'}
          </h1>
          <p className="text-sm text-[color:var(--muted)]">{subtitle}</p>
        </header>

        {q.error ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
            {q.error}
          </div>
        ) : null}

        <ClientDiyDraftActions
          slug={ctx.slug}
          draftId={draft.id}
          primaryColor={ctx.primaryColor}
        />

        <ClientSnapshotPreview snapshot={snapshot} primaryColor={ctx.primaryColor} />
      </div>
    </ClientPortalShell>
  )
}
