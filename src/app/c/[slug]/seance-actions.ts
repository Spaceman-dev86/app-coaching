'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { chatDb } from '../../../lib/chat/chat'
import {
  buildDiySnapshotFromComposer,
  diyEmptyRealized,
  type DiyComposerItem,
} from '../../../lib/client-portal/diySessions'
import { clientPortalLoginPath } from '../../../lib/client-portal/loginPath'
import { localTodayIso } from '../../../lib/client-portal/planSessions'
import type { SessionRunSnapshot } from '../../../lib/client-portal/sessionRuns'
import { createClient } from '../../../lib/supabase/server'

function portalBase(slug: string) {
  return `/c/${slug}`
}

async function requirePortalClient(slug: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect(clientPortalLoginPath(slug, portalBase(slug) + '/seance'))
  }

  const { data: branding } = await supabase
    .from('coach_branding')
    .select('coach_id')
    .eq('slug', slug)
    .maybeSingle()

  if (!branding) redirect('/')

  const { data: client } = await supabase
    .from('clients')
    .select('id, coach_id')
    .eq('coach_id', branding.coach_id)
    .eq('user_id', user.id)
    .is('deleted_at', null)
    .maybeSingle()

  if (!client) redirect(`${portalBase(slug)}?error=not_your_coach`)

  return {
    supabase,
    userId: user.id,
    clientId: client.id,
    coachId: client.coach_id as string,
    slug,
  }
}

function isValidComposerItem(raw: unknown): raw is DiyComposerItem {
  if (!raw || typeof raw !== 'object') return false
  const o = raw as Record<string, unknown>
  if (o.kind === 'exercise') {
    return Boolean(String(o.name ?? '').trim())
  }
  if (o.kind === 'block') {
    const exos = Array.isArray(o.exercises) ? o.exercises : []
    return exos.some((e) => e && String((e as { name?: string }).name ?? '').trim())
  }
  return false
}

function parseCompositionFromForm(formData: FormData): DiyComposerItem[] {
  const raw =
    String(formData.get('composition_json') ?? '').trim() ||
    String(formData.get('exercises_json') ?? '').trim()
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    // Compat V1 : tableau d’exos plats sans kind
    return parsed
      .map((row) => {
        if (!row || typeof row !== 'object') return null
        const o = row as Record<string, unknown>
        if (o.kind === 'block' || o.kind === 'exercise') {
          return isValidComposerItem(row) ? (row as DiyComposerItem) : null
        }
        const name = String(o.name ?? '').trim()
        if (!name) return null
        return {
          key: String(o.key ?? ''),
          kind: 'exercise' as const,
          exerciseId: (o.exerciseId as string | null) ?? null,
          name,
          sets: (o.sets as string | null) ?? null,
          reps: (o.reps as string | null) ?? null,
          restTime: (o.restTime as string | null) ?? null,
          load: (o.load as string | null) ?? null,
          rpe: (o.rpe as string | null) ?? null,
          notes: (o.notes as string | null) ?? null,
          demoMediaUrl: (o.demoMediaUrl as string | null) ?? null,
          demoMediaPath: (o.demoMediaPath as string | null) ?? null,
        } satisfies DiyComposerItem
      })
      .filter((x): x is DiyComposerItem => Boolean(x))
  } catch {
    return []
  }
}

function compositionHasContent(items: DiyComposerItem[]): boolean {
  return items.some((it) => {
    if (it.kind === 'exercise') return Boolean(it.name.trim())
    return it.exercises.some((e) => Boolean(e.name.trim()))
  })
}

export async function saveDiyDraftAction(formData: FormData) {
  const slug = String(formData.get('slug') ?? '').trim()
  const title = String(formData.get('title') ?? '').trim() || 'Séance libre'
  const draftId = String(formData.get('draft_id') ?? '').trim()
  if (!slug) redirect(slug ? clientPortalLoginPath(slug) : '/login/client')

  const ctx = await requirePortalClient(slug)
  const items = parseCompositionFromForm(formData)
  if (!compositionHasContent(items)) {
    redirect(
      `${portalBase(slug)}/seance/new?error=${encodeURIComponent('Ajoute au moins un exercice ou un bloc')}`,
    )
  }

  const snapshot = buildDiySnapshotFromComposer(title, items, draftId || undefined)
  const db = chatDb(ctx.supabase)
  const now = new Date().toISOString()

  if (draftId) {
    const { error } = await db
      .from('client_diy_sessions')
      .update({ title, snapshot, updated_at: now })
      .eq('id', draftId)
      .eq('client_id', ctx.clientId)
    if (error) {
      redirect(`${portalBase(slug)}/seance/new?error=${encodeURIComponent(error.message)}`)
    }
  } else {
    const { data, error } = await db
      .from('client_diy_sessions')
      .insert({
        client_id: ctx.clientId,
        coach_id: ctx.coachId,
        title,
        snapshot,
      })
      .select('id')
      .maybeSingle()
    if (error || !data?.id) {
      redirect(
        `${portalBase(slug)}/seance/new?error=${encodeURIComponent(error?.message ?? 'save_failed')}`,
      )
    }
  }

  revalidatePath(`${portalBase(slug)}/seance`)
  redirect(`${portalBase(slug)}/seance?tab=mes`)
}

export async function startDiySessionAction(formData: FormData) {
  const slug = String(formData.get('slug') ?? '').trim()
  const title = String(formData.get('title') ?? '').trim() || 'Séance libre'
  const draftId = String(formData.get('draft_id') ?? '').trim()
  if (!slug) redirect(slug ? clientPortalLoginPath(slug) : '/login/client')

  const ctx = await requirePortalClient(slug)
  const db = chatDb(ctx.supabase)

  let snapshot: SessionRunSnapshot
  const hasComposition =
    Boolean(String(formData.get('composition_json') ?? '').trim()) ||
    Boolean(String(formData.get('exercises_json') ?? '').trim())

  if (draftId && !hasComposition) {
    const { data: draft } = await db
      .from('client_diy_sessions')
      .select('id, title, snapshot')
      .eq('id', draftId)
      .eq('client_id', ctx.clientId)
      .is('deleted_at', null)
      .maybeSingle()
    if (!draft?.snapshot) {
      redirect(
        `${portalBase(slug)}/seance?tab=mes&error=${encodeURIComponent('Séance introuvable')}`,
      )
    }
    snapshot = draft.snapshot as SessionRunSnapshot
    snapshot = { ...snapshot, title: draft.title || title }
  } else {
    const items = parseCompositionFromForm(formData)
    if (!compositionHasContent(items)) {
      redirect(
        `${portalBase(slug)}/seance/new?error=${encodeURIComponent('Ajoute au moins un exercice ou un bloc')}`,
      )
    }
    snapshot = buildDiySnapshotFromComposer(title, items)
  }

  if (!snapshot.items?.length) {
    redirect(`${portalBase(slug)}/seance/new?error=${encodeURIComponent('Séance vide')}`)
  }

  const { data: otherEnCours } = await ctx.supabase
    .from('session_runs')
    .select('id, source, source_session_id')
    .eq('client_id', ctx.clientId)
    .eq('style', 'en_cours')
    .is('deleted_at', null)
    .maybeSingle()

  if (otherEnCours?.id) {
    if (otherEnCours.source === 'libre') {
      redirect(`${portalBase(slug)}/seance/run/${otherEnCours.id}`)
    }
    if (otherEnCours.source_session_id) {
      redirect(
        `${portalBase(slug)}/programme/seance/${otherEnCours.source_session_id}?run=${otherEnCours.id}&run_error=other_en_cours`,
      )
    }
    redirect(
      `${portalBase(slug)}/seance?tab=mes&error=${encodeURIComponent('Une séance est déjà en cours')}`,
    )
  }

  const realized = diyEmptyRealized(snapshot)
  const today = localTodayIso()
  const now = new Date().toISOString()

  // Photocopie figée du template — le modèle `client_diy_sessions` reste pour refaire / rééditer.
  const { data: created, error } = await ctx.supabase
    .from('session_runs')
    .insert({
      client_id: ctx.clientId,
      coach_id: ctx.coachId,
      plan_id: null,
      source_session_id: null,
      source: 'libre',
      title: snapshot.title,
      scheduled_date: today,
      actual_date: today,
      style: 'en_cours',
      snapshot,
      realized,
      started_at: now,
      updated_at: now,
    })
    .select('id')
    .maybeSingle()

  if (error || !created?.id) {
    redirect(
      `${portalBase(slug)}/seance/new?error=${encodeURIComponent(error?.message ?? 'start_failed')}`,
    )
  }

  revalidatePath(`${portalBase(slug)}/seance`)
  revalidatePath(`${portalBase(slug)}/home`)
  redirect(`${portalBase(slug)}/seance/run/${created.id}`)
}

export async function deleteDiyDraftAction(formData: FormData) {
  const slug = String(formData.get('slug') ?? '').trim()
  const draftId = String(formData.get('draft_id') ?? '').trim()
  if (!slug || !draftId) redirect(slug ? clientPortalLoginPath(slug) : '/login/client')

  const ctx = await requirePortalClient(slug)
  const db = chatDb(ctx.supabase)
  // Soft-delete via RPC (SECURITY DEFINER) : UPDATE direct échoue RLS
  // (« new row violates ») malgré WITH CHECK (true) — cf. tranche 17c.
  const { error } = await db.rpc('soft_delete_client_diy_session', {
    p_draft_id: draftId,
  })

  if (error) {
    redirect(
      `${portalBase(slug)}/seance?tab=mes&error=${encodeURIComponent(
        error.message || 'Suppression impossible',
      )}`,
    )
  }

  revalidatePath(`${portalBase(slug)}/seance`)
  revalidatePath(`${portalBase(slug)}/seance/diy/${draftId}`)
  redirect(`${portalBase(slug)}/seance?tab=mes`)
}
