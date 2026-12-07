'use server'

import { canAccessCoachApp } from '@/src/lib/auth/roles'
import { resolveProgramIds } from '@/src/lib/prestations/contentLinks'
import {
  loadShowroomWeekPreview,
  loadShowroomWeekPreviews,
} from '@/src/lib/prestations/loadShowroomWeekPreview'
import type { ShowroomWeekPreview } from '@/src/lib/prestations/loadShowroomWeekPreview'
import { createClient } from '@/src/lib/supabase/server'
import { createServiceRoleClient } from '@/src/lib/supabase/serviceRole'

async function coachPreviewDb() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()
  if (!canAccessCoachApp(profile?.role)) return null

  const admin = createServiceRoleClient()
  return { userId: user.id, db: admin ?? supabase }
}

/** Charge un aperçu semaine pour la preview téléphone (éditeur presta). */
export async function fetchShowroomWeekPreviewAction(
  weekId: string,
): Promise<ShowroomWeekPreview | null> {
  const id = String(weekId ?? '').trim()
  if (!id) return null

  const ctx = await coachPreviewDb()
  if (!ctx) return null

  const { data: weekRow } = await ctx.db
    .from('program_weeks')
    .select('id, program_id')
    .eq('id', id)
    .maybeSingle()
  if (!weekRow?.program_id) return null

  const { data: program } = await ctx.db
    .from('programs')
    .select('id')
    .eq('id', weekRow.program_id)
    .eq('coach_id', ctx.userId)
    .is('deleted_at', null)
    .maybeSingle()
  if (!program?.id) return null

  return loadShowroomWeekPreview(ctx.db, id)
}

/**
 * Persiste uniquement `showroom_week_id` (sans FormData complet).
 * Valide la semaine contre les programmes déjà liés en base — pas de wipe accidentel.
 */
export async function saveShowroomWeekAction(
  prestationId: string,
  weekId: string | null,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const prestaId = String(prestationId ?? '').trim()
  if (!prestaId) return { ok: false, error: 'Prestation introuvable' }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'Non connecté' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()
  if (!canAccessCoachApp(profile?.role)) return { ok: false, error: 'Accès refusé' }

  const nextWeek = String(weekId ?? '').trim() || null

  const { data: presta } = await supabase
    .from('prestations')
    .select('id, program_template_id, program_template_ids')
    .eq('id', prestaId)
    .eq('coach_id', user.id)
    .maybeSingle()
  if (!presta) return { ok: false, error: 'Prestation introuvable' }

  if (nextWeek) {
    const linked = resolveProgramIds(
      presta as { program_template_id?: string | null; program_template_ids?: unknown },
    )
    if (!linked.length) return { ok: false, error: 'Lie un programme d’abord' }

    const { data: weekRow } = await supabase
      .from('program_weeks')
      .select('id, program_id')
      .eq('id', nextWeek)
      .maybeSingle()
    if (!weekRow || !linked.includes(weekRow.program_id)) {
      return { ok: false, error: 'Semaine hors programme lié' }
    }
  }

  const { error } = await supabase
    .from('prestations')
    .update({
      showroom_week_id: nextWeek,
      updated_at: new Date().toISOString(),
    } as never)
    .eq('id', prestaId)
    .eq('coach_id', user.id)

  if (error) return { ok: false, error: error.message }
  return { ok: true }
}

/** Précharge plusieurs aperçus (select semaine éditeur). */
export async function fetchShowroomWeekPreviewsAction(
  weekIds: string[],
): Promise<Record<string, ShowroomWeekPreview>> {
  const ids = [...new Set(weekIds.map((id) => String(id ?? '').trim()).filter(Boolean))]
  if (!ids.length) return {}

  const ctx = await coachPreviewDb()
  if (!ctx) return {}

  const { data: weeks } = await ctx.db
    .from('program_weeks')
    .select('id, program_id')
    .in('id', ids)
  const weekRows = (weeks ?? []) as Array<{ id: string; program_id: string }>
  if (!weekRows.length) return {}

  const programIds = [...new Set(weekRows.map((w) => w.program_id))]
  const { data: programs } = await ctx.db
    .from('programs')
    .select('id')
    .in('id', programIds)
    .eq('coach_id', ctx.userId)
    .is('deleted_at', null)
  const allowed = new Set((programs ?? []).map((p) => p.id as string))
  const ownedWeekIds = weekRows.filter((w) => allowed.has(w.program_id)).map((w) => w.id)
  if (!ownedWeekIds.length) return {}

  return loadShowroomWeekPreviews(ctx.db, ownedWeekIds)
}
