'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { resolvePlannedDateForSession } from '../../../lib/client-portal/calendarPlanTiming'
import { clientPortalLoginPath } from '../../../lib/client-portal/loginPath'
import { isActivePlanStatus } from '../../../lib/client-portal/fitnessPlans'
import { localTodayIso } from '../../../lib/client-portal/planSessions'
import {
  buildSessionSnapshot,
  emptyRealized,
  markPendingAsNonFait,
  resolveFinishStyle,
  type SessionRunRealized,
} from '../../../lib/client-portal/sessionRuns'
import { resolveLibreFinishStyle } from '../../../lib/client-portal/diySessions'
import { fetchProgramPreviewStructure } from '../../../lib/fetchProgramPreviewStructure'
import { createClient } from '../../../lib/supabase/server'
import { chatDb } from '../../../lib/chat/chat'

function portalBase(slug: string) {
  return `/c/${slug}`
}

function sessionPath(slug: string, sessionId: string) {
  return `${portalBase(slug)}/programme/seance/${sessionId}`
}

async function requireClientForPortal(slug: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect(clientPortalLoginPath(slug, portalBase(slug) + '/home'))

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

  return { supabase, clientId: client.id, coachId: client.coach_id, slug }
}

export async function startSessionRunAction(formData: FormData) {
  const slug = String(formData.get('slug') ?? '').trim()
  const sessionId = String(formData.get('session_id') ?? '').trim()
  const planId = String(formData.get('plan_id') ?? '').trim()

  if (!slug || !sessionId || !planId) redirect(slug ? clientPortalLoginPath(slug) : '/login/client')

  const { supabase, clientId, coachId } = await requireClientForPortal(slug)
  const returnTo = sessionPath(slug, sessionId)

  const { data: plan } = await supabase
    .from('client_fitness_plans')
    .select('id, status, source_program_id, is_calendar, start_date')
    .eq('id', planId)
    .eq('client_id', clientId)
    .maybeSingle()

  if (!plan || !isActivePlanStatus(plan.status) || !plan.source_program_id) {
    redirect(`${returnTo}?run_error=plan`)
  }

  const { data: existingForSession } = await supabase
    .from('session_runs')
    .select('id, style, scheduled_date')
    .eq('client_id', clientId)
    .eq('plan_id', planId)
    .eq('source_session_id', sessionId)
    .is('deleted_at', null)
    .maybeSingle()

  if (existingForSession && existingForSession.style === 'en_cours') {
    redirect(`${returnTo}?run=${existingForSession.id}`)
  }

  if (
    existingForSession &&
    existingForSession.style !== 'pas_fait'
  ) {
    redirect(`${returnTo}?run_error=already_done`)
  }

  const { data: otherEnCours } = await supabase
    .from('session_runs')
    .select('id, source_session_id')
    .eq('client_id', clientId)
    .eq('style', 'en_cours')
    .is('deleted_at', null)
    .maybeSingle()

  if (otherEnCours?.id && otherEnCours.source_session_id) {
    redirect(
      `${sessionPath(slug, otherEnCours.source_session_id)}?run=${otherEnCours.id}&run_error=other_en_cours`
    )
  }

  const structure = await fetchProgramPreviewStructure(supabase, plan.source_program_id)
  const session = structure.sessions.find((s) => s.id === sessionId)
  if (!session) redirect(`${returnTo}?run_error=session`)

  const snapshot = buildSessionSnapshot(session, structure)
  const realized = emptyRealized(snapshot)
  const today = localTodayIso()
  const now = new Date().toISOString()
  const planned =
    resolvePlannedDateForSession({
      isCalendar: Boolean(plan.is_calendar),
      startDate: plan.start_date,
      weeks: structure.weeks,
      sessions: structure.sessions,
      sessionId,
    }) ?? today
  const scheduledDate =
    (existingForSession?.scheduled_date &&
    /^\d{4}-\d{2}-\d{2}$/.test(existingForSession.scheduled_date)
      ? existingForSession.scheduled_date
      : null) ?? planned

  // pas_fait → le client peut quand même la faire (même run, réouvert)
  if (existingForSession?.style === 'pas_fait') {
    const { error } = await supabase
      .from('session_runs')
      .update({
        title: snapshot.title,
        snapshot,
        realized,
        style: 'en_cours',
        scheduled_date: scheduledDate,
        actual_date: today,
        started_at: now,
        finished_at: null,
        updated_at: now,
      })
      .eq('id', existingForSession.id)
      .eq('client_id', clientId)

    if (error) {
      redirect(`${returnTo}?run_error=${encodeURIComponent(error.message)}`)
    }

    revalidatePath(returnTo)
    revalidatePath(`${portalBase(slug)}/home`)
    revalidatePath(`${portalBase(slug)}/seance`)
    revalidatePath(`${portalBase(slug)}/historique`)
    redirect(`${returnTo}?run=${existingForSession.id}`)
  }

  const { data: created, error } = await supabase
    .from('session_runs')
    .insert({
      client_id: clientId,
      coach_id: coachId,
      plan_id: planId,
      source_session_id: sessionId,
      source: 'plan',
      title: snapshot.title,
      scheduled_date: scheduledDate,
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
    redirect(`${returnTo}?run_error=${encodeURIComponent(error?.message ?? 'insert_failed')}`)
  }

  revalidatePath(returnTo)
  revalidatePath(`${portalBase(slug)}/home`)
  revalidatePath(`${portalBase(slug)}/seance`)
  revalidatePath(`${portalBase(slug)}/historique`)
  redirect(`${returnTo}?run=${created.id}`)
}

/**
 * Marque une séance programme en `pas_fait` sans ouvrir le run.
 * Refaisable plus tard via startSessionRunAction (« Faire la séance quand même »).
 */
export async function markProgramSessionPasFaitAction(formData: FormData) {
  const slug = String(formData.get('slug') ?? '').trim()
  const sessionId = String(formData.get('session_id') ?? '').trim()
  const planId = String(formData.get('plan_id') ?? '').trim()

  if (!slug || !sessionId || !planId) redirect(slug ? clientPortalLoginPath(slug) : '/login/client')

  const { supabase, clientId, coachId } = await requireClientForPortal(slug)
  const sessionReturn = sessionPath(slug, sessionId)
  const homeReturn = `${portalBase(slug)}/home`

  const { data: plan } = await supabase
    .from('client_fitness_plans')
    .select('id, status, source_program_id, is_calendar, start_date')
    .eq('id', planId)
    .eq('client_id', clientId)
    .maybeSingle()

  if (!plan || !isActivePlanStatus(plan.status) || !plan.source_program_id) {
    redirect(`${sessionReturn}?run_error=plan`)
  }

  const { data: existingForSession } = await supabase
    .from('session_runs')
    .select('id, style, scheduled_date')
    .eq('client_id', clientId)
    .eq('plan_id', planId)
    .eq('source_session_id', sessionId)
    .is('deleted_at', null)
    .maybeSingle()

  if (existingForSession?.style === 'en_cours') {
    redirect(`${sessionReturn}?run=${existingForSession.id}`)
  }

  if (
    existingForSession &&
    existingForSession.style !== 'pas_fait'
  ) {
    redirect(`${sessionReturn}?run_error=already_done`)
  }

  if (existingForSession?.style === 'pas_fait') {
    revalidatePath(sessionReturn)
    revalidatePath(homeReturn)
    redirect(homeReturn)
  }

  const structure = await fetchProgramPreviewStructure(supabase, plan.source_program_id)
  const session = structure.sessions.find((s) => s.id === sessionId)
  if (!session) redirect(`${sessionReturn}?run_error=session`)

  const snapshot = buildSessionSnapshot(session, structure)
  const realized = markPendingAsNonFait(emptyRealized(snapshot))
  const today = localTodayIso()
  const now = new Date().toISOString()
  const planned =
    resolvePlannedDateForSession({
      isCalendar: Boolean(plan.is_calendar),
      startDate: plan.start_date,
      weeks: structure.weeks,
      sessions: structure.sessions,
      sessionId,
    }) ?? today
  const scheduledDate =
    (existingForSession?.scheduled_date &&
    /^\d{4}-\d{2}-\d{2}$/.test(existingForSession.scheduled_date)
      ? existingForSession.scheduled_date
      : null) ?? planned

  const { error } = await supabase.from('session_runs').insert({
    client_id: clientId,
    coach_id: coachId,
    plan_id: planId,
    source_session_id: sessionId,
    source: 'plan',
    title: snapshot.title,
    scheduled_date: scheduledDate,
    // null → calendrier Accueil reste sur le jour programmé
    actual_date: null,
    style: 'pas_fait',
    snapshot,
    realized,
    started_at: now,
    finished_at: now,
    updated_at: now,
  })

  if (error) {
    redirect(`${sessionReturn}?run_error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath(sessionReturn)
  revalidatePath(homeReturn)
  revalidatePath(`${portalBase(slug)}/seance`)
  revalidatePath(`${portalBase(slug)}/historique`)
  redirect(homeReturn)
}

export async function saveSessionRunProgressAction(formData: FormData) {
  const slug = String(formData.get('slug') ?? '').trim()
  const sessionId = String(formData.get('session_id') ?? '').trim()
  const runId = String(formData.get('run_id') ?? '').trim()
  const realizedRaw = String(formData.get('realized') ?? '').trim()
  const stay = String(formData.get('stay') ?? '').trim() === '1'
  const returnPath = String(formData.get('return_to') ?? '').trim()

  if (!slug || !runId) redirect(slug ? clientPortalLoginPath(slug) : '/login/client')

  const { supabase, clientId } = await requireClientForPortal(slug)
  const returnTo =
    returnPath ||
    (sessionId ? `${sessionPath(slug, sessionId)}?run=${runId}` : `${portalBase(slug)}/seance/run/${runId}`)

  let realized: SessionRunRealized
  try {
    realized = JSON.parse(realizedRaw) as SessionRunRealized
  } catch {
    if (stay) return { ok: false as const, error: 'bad_realized' }
    redirect(`${returnTo}${returnTo.includes('?') ? '&' : '?'}run_error=bad_realized`)
  }

  const { error } = await supabase
    .from('session_runs')
    .update({
      realized,
      updated_at: new Date().toISOString(),
    })
    .eq('id', runId)
    .eq('client_id', clientId)
    .eq('style', 'en_cours')

  if (error) {
    if (stay) return { ok: false as const, error: error.message }
    redirect(`${returnTo}${returnTo.includes('?') ? '&' : '?'}run_error=${encodeURIComponent(error.message)}`)
  }

  // stay = autosave silencieux : pas de revalidate (évite refresh RSC / jump UI).
  if (stay) return { ok: true as const }
  revalidatePath(returnTo.split('?')[0])
  redirect(returnTo)
}

export async function finishSessionRunAction(formData: FormData) {
  const slug = String(formData.get('slug') ?? '').trim()
  const sessionId = String(formData.get('session_id') ?? '').trim()
  const runId = String(formData.get('run_id') ?? '').trim()
  const realizedRaw = String(formData.get('realized') ?? '').trim()
  const returnPath = String(formData.get('return_to') ?? '').trim()
  const feedbackRessenti = String(formData.get('feedback_ressenti') ?? '').trim() || null
  const feedbackNote = String(formData.get('feedback_note') ?? '').trim() || null
  const feedbackDifficultyRaw = String(formData.get('feedback_difficulty') ?? '').trim()
  const feedbackDifficultyNum = feedbackDifficultyRaw ? Number(feedbackDifficultyRaw) : null
  const feedbackDifficulty =
    feedbackDifficultyNum != null &&
    Number.isFinite(feedbackDifficultyNum) &&
    feedbackDifficultyNum >= 1 &&
    feedbackDifficultyNum <= 5
      ? Math.round(feedbackDifficultyNum)
      : null

  if (!slug || !runId) redirect(slug ? clientPortalLoginPath(slug) : '/login/client')

  const { supabase, clientId } = await requireClientForPortal(slug)
  const returnTo =
    returnPath ||
    (sessionId ? sessionPath(slug, sessionId) : `${portalBase(slug)}/seance`)

  let realized: SessionRunRealized
  try {
    realized = JSON.parse(realizedRaw) as SessionRunRealized
  } catch {
    redirect(`${returnTo}${returnTo.includes('?') ? '&' : '?'}run=${runId}&run_error=bad_realized`)
  }

  realized = markPendingAsNonFait(realized)
  const baseStyle = resolveFinishStyle(realized)

  const db = chatDb(supabase)
  const { data: runRow } = await db
    .from('session_runs')
    .select('source')
    .eq('id', runId)
    .eq('client_id', clientId)
    .maybeSingle()

  const style =
    runRow?.source === 'libre'
      ? resolveLibreFinishStyle(
          baseStyle as 'fait' | 'fait_edite' | 'pas_fait'
        )
      : baseStyle

  const today = localTodayIso()
  const now = new Date().toISOString()
  // pas_fait : garder le jour programmé (pas actual_date = aujourd’hui)
  const actualDate = style === 'pas_fait' ? null : today

  const { error } = await supabase
    .from('session_runs')
    .update({
      realized,
      style,
      actual_date: actualDate,
      finished_at: now,
      updated_at: now,
      feedback_ressenti: feedbackRessenti,
      feedback_note: feedbackNote,
      feedback_difficulty: feedbackDifficulty,
    })
    .eq('id', runId)
    .eq('client_id', clientId)
    .eq('style', 'en_cours')

  if (error) {
    redirect(
      `${returnTo}${returnTo.includes('?') ? '&' : '?'}run=${runId}&run_error=${encodeURIComponent(error.message)}`
    )
  }

  revalidatePath(returnTo.split('?')[0])
  revalidatePath(`${portalBase(slug)}/home`)
  revalidatePath(`${portalBase(slug)}/seance`)
  revalidatePath(`${portalBase(slug)}/historique`)
  revalidatePath(`${portalBase(slug)}/historique/seance/${runId}`)
  // Reçu éphémère en overlay Accueil (pas de navigation Historique).
  redirect(`${portalBase(slug)}/home?recu=${encodeURIComponent(runId)}`)
}

/** Annule un run `en_cours` (soft-delete) → pastille « à faire » sur l’Accueil. */
export async function cancelSessionRunAction(formData: FormData) {
  const slug = String(formData.get('slug') ?? '')
  const runId = String(formData.get('run_id') ?? '')
  const returnTo = String(formData.get('return_to') ?? `${portalBase(slug)}/home`)
  if (!slug || !runId) redirect(returnTo)

  const { supabase, clientId } = await requireClientForPortal(slug)
  const now = new Date().toISOString()

  const { data: run } = await supabase
    .from('session_runs')
    .select('id, style, source_session_id')
    .eq('id', runId)
    .eq('client_id', clientId)
    .is('deleted_at', null)
    .maybeSingle()

  if (!run || run.style !== 'en_cours') {
    redirect(`${returnTo}${returnTo.includes('?') ? '&' : '?'}run_error=not_en_cours`)
  }

  const { error } = await supabase
    .from('session_runs')
    .update({ deleted_at: now, updated_at: now })
    .eq('id', runId)
    .eq('client_id', clientId)
    .eq('style', 'en_cours')
    .is('deleted_at', null)

  if (error) {
    redirect(
      `${returnTo}${returnTo.includes('?') ? '&' : '?'}run_error=${encodeURIComponent(error.message)}`
    )
  }

  revalidatePath(returnTo.split('?')[0])
  revalidatePath(`${portalBase(slug)}/home`)
  revalidatePath(`${portalBase(slug)}/seance`)
  revalidatePath(`${portalBase(slug)}/historique`)
  if (run.source_session_id) {
    revalidatePath(sessionPath(slug, run.source_session_id))
  }
  redirect(returnTo.split('?')[0] || `${portalBase(slug)}/home`)
}

/**
 * Abandon explicite → `pas_fait` (mini-Terminer).
 * Fige realized (pending → non_fait) ; libère le slot `en_cours`.
 */
export async function abandonSessionRunAsPasFaitAction(formData: FormData) {
  const slug = String(formData.get('slug') ?? '').trim()
  const sessionId = String(formData.get('session_id') ?? '').trim()
  const runId = String(formData.get('run_id') ?? '').trim()
  const realizedRaw = String(formData.get('realized') ?? '').trim()
  const returnPath = String(formData.get('return_to') ?? '').trim()

  if (!slug || !runId) redirect(slug ? clientPortalLoginPath(slug) : '/login/client')

  const { supabase, clientId } = await requireClientForPortal(slug)
  const returnTo = returnPath || `${portalBase(slug)}/home`

  let realized: SessionRunRealized
  try {
    realized = JSON.parse(realizedRaw) as SessionRunRealized
  } catch {
    redirect(`${returnTo}${returnTo.includes('?') ? '&' : '?'}run=${runId}&run_error=bad_realized`)
  }

  realized = markPendingAsNonFait(realized)
  const now = new Date().toISOString()

  const { data: run } = await supabase
    .from('session_runs')
    .select('id, style, source_session_id')
    .eq('id', runId)
    .eq('client_id', clientId)
    .is('deleted_at', null)
    .maybeSingle()

  if (!run || run.style !== 'en_cours') {
    redirect(`${returnTo}${returnTo.includes('?') ? '&' : '?'}run_error=not_en_cours`)
  }

  const { error } = await supabase
    .from('session_runs')
    .update({
      realized,
      style: 'pas_fait',
      // null → pastille calendrier sur scheduled_date (jour programmé)
      actual_date: null,
      finished_at: now,
      updated_at: now,
    })
    .eq('id', runId)
    .eq('client_id', clientId)
    .eq('style', 'en_cours')
    .is('deleted_at', null)

  if (error) {
    redirect(
      `${returnTo}${returnTo.includes('?') ? '&' : '?'}run=${runId}&run_error=${encodeURIComponent(error.message)}`
    )
  }

  const cleanReturn = returnTo.split('?')[0] || `${portalBase(slug)}/home`
  revalidatePath(cleanReturn)
  revalidatePath(`${portalBase(slug)}/home`)
  revalidatePath(`${portalBase(slug)}/seance`)
  revalidatePath(`${portalBase(slug)}/historique`)
  if (run.source_session_id) {
    revalidatePath(sessionPath(slug, run.source_session_id))
  } else if (sessionId) {
    revalidatePath(sessionPath(slug, sessionId))
  }
  redirect(cleanReturn)
}
