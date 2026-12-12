'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { clientPortalLoginPath } from '../../../lib/client-portal/loginPath'
import { createClient } from '../../../lib/supabase/server'

function portalBase(slug: string) {
  return `/c/${slug}`
}

async function requireClientForPortal(slug: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect(clientPortalLoginPath(slug, portalBase(slug) + '/historique'))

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

  return { supabase, clientId: client.id, coachId: client.coach_id as string, slug }
}

export async function toggleFavoriteAction(formData: FormData) {
  const slug = String(formData.get('slug') ?? '').trim()
  const targetType = String(formData.get('target_type') ?? '').trim()
  const targetId = String(formData.get('target_id') ?? '').trim()
  const returnTo = String(formData.get('return_to') ?? '').trim()

  if (
    !slug ||
    !targetId ||
    (targetType !== 'exercise' && targetType !== 'block' && targetType !== 'session_run')
  ) {
    redirect(slug ? clientPortalLoginPath(slug) : '/login/client')
  }

  const { supabase, clientId, coachId } = await requireClientForPortal(slug)
  // Table not yet in generated Database types (slice 15).
  const db = supabase as unknown as {
    from: (t: string) => {
      select: (c: string) => {
        eq: (a: string, b: string) => {
          eq: (a: string, b: string) => {
            eq: (a: string, b: string) => {
              maybeSingle: () => Promise<{ data: { id: string } | null }>
            }
          }
        }
      }
      insert: (v: Record<string, unknown>) => Promise<unknown>
      delete: () => { eq: (a: string, b: string) => Promise<unknown> }
    }
  }

  const { data: existing } = await db
    .from('client_favorites')
    .select('id')
    .eq('client_id', clientId)
    .eq('target_type', targetType)
    .eq('target_id', targetId)
    .maybeSingle()

  if (existing?.id) {
    await db.from('client_favorites').delete().eq('id', existing.id)
  } else {
    await db.from('client_favorites').insert({
      client_id: clientId,
      coach_id: coachId,
      target_type: targetType,
      target_id: targetId,
    })
  }

  const hist = `${portalBase(slug)}/historique`
  revalidatePath(hist)
  revalidatePath(`${hist}/favoris`)
  if (returnTo.startsWith(hist)) {
    revalidatePath(returnTo)
    redirect(returnTo)
  }
  redirect(hist)
}

/** Refaire = nouvelle run `en_cours` depuis le snapshot figé de la run historique. */
export async function redoSessionRunAction(formData: FormData) {
  const slug = String(formData.get('slug') ?? '').trim()
  const runId = String(formData.get('run_id') ?? '').trim()
  if (!slug || !runId) redirect(slug ? clientPortalLoginPath(slug) : '/login/client')

  const { supabase, clientId, coachId } = await requireClientForPortal(slug)

  const { data: otherEnCours } = await supabase
    .from('session_runs')
    .select('id, source, source_session_id')
    .eq('client_id', clientId)
    .eq('style', 'en_cours')
    .is('deleted_at', null)
    .maybeSingle()

  if (otherEnCours?.id) {
    if (otherEnCours.source === 'libre') {
      redirect(`${portalBase(slug)}/seance/run/${otherEnCours.id}`)
    }
    if (otherEnCours.source_session_id) {
      redirect(
        `${portalBase(slug)}/programme/seance/${otherEnCours.source_session_id}?run=${otherEnCours.id}`,
      )
    }
    redirect(
      `${portalBase(slug)}/historique/seance/${runId}?error=${encodeURIComponent('Une séance est déjà en cours')}`,
    )
  }

  const { data: src } = await supabase
    .from('session_runs')
    .select('id, title, snapshot, source')
    .eq('id', runId)
    .eq('client_id', clientId)
    .is('deleted_at', null)
    .maybeSingle()

  if (!src?.snapshot) {
    redirect(
      `${portalBase(slug)}/historique?tab=seance&error=${encodeURIComponent('Séance introuvable')}`,
    )
  }

  const { diyEmptyRealized } = await import('../../../lib/client-portal/diySessions')
  const { localTodayIso } = await import('../../../lib/client-portal/planSessions')
  type Snap = import('../../../lib/client-portal/sessionRuns').SessionRunSnapshot
  const snapshot = structuredClone(src.snapshot) as Snap
  snapshot.title = (src.title || snapshot.title || 'Séance').trim() || 'Séance'
  const realized = diyEmptyRealized(snapshot)
  const today = localTodayIso()
  const now = new Date().toISOString()

  const { data: created, error } = await supabase
    .from('session_runs')
    .insert({
      client_id: clientId,
      coach_id: coachId,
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
      `${portalBase(slug)}/historique/seance/${runId}?error=${encodeURIComponent(error?.message ?? 'start_failed')}`,
    )
  }

  revalidatePath(`${portalBase(slug)}/seance`)
  revalidatePath(`${portalBase(slug)}/home`)
  revalidatePath(`${portalBase(slug)}/historique`)
  redirect(`${portalBase(slug)}/seance/run/${created.id}`)
}

/** Photocopie snapshot → template Mes séances (DIY). */
export async function copyRunToMesSeancesAction(formData: FormData) {
  const slug = String(formData.get('slug') ?? '').trim()
  const runId = String(formData.get('run_id') ?? '').trim()
  if (!slug || !runId) redirect(slug ? clientPortalLoginPath(slug) : '/login/client')

  const { supabase, clientId, coachId } = await requireClientForPortal(slug)

  const { data: src } = await supabase
    .from('session_runs')
    .select('id, title, snapshot')
    .eq('id', runId)
    .eq('client_id', clientId)
    .is('deleted_at', null)
    .maybeSingle()

  if (!src?.snapshot) {
    redirect(
      `${portalBase(slug)}/historique?tab=seance&error=${encodeURIComponent('Séance introuvable')}`,
    )
  }

  type Snap = import('../../../lib/client-portal/sessionRuns').SessionRunSnapshot
  const snapshot = structuredClone(src.snapshot) as Snap
  const title = (src.title || snapshot.title || 'Séance').trim() || 'Séance'
  snapshot.title = title
  const now = new Date().toISOString()

  const db = supabase as unknown as {
    from: (t: string) => {
      insert: (v: Record<string, unknown>) => {
        select: (c: string) => {
          maybeSingle: () => Promise<{ data: { id: string } | null; error: { message: string } | null }>
        }
      }
    }
  }

  const { data: created, error } = await db
    .from('client_diy_sessions')
    .insert({
      client_id: clientId,
      coach_id: coachId,
      title,
      snapshot,
      updated_at: now,
    })
    .select('id')
    .maybeSingle()

  if (error || !created?.id) {
    redirect(
      `${portalBase(slug)}/historique/seance/${runId}?error=${encodeURIComponent(error?.message ?? 'copy_failed')}`,
    )
  }

  revalidatePath(`${portalBase(slug)}/seance`)
  revalidatePath(`${portalBase(slug)}/historique`)
  redirect(`${portalBase(slug)}/seance/diy/${created.id}`)
}
