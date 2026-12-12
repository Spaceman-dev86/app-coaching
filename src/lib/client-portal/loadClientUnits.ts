import type { SupabaseClient } from '@supabase/supabase-js'

/** Unité sélectionnable par le client en fin de série. */
export type ClientUnitOption = {
  id: string
  key: string
  label: string
  shortLabel: string | null
  valueMode: string | null
  coachId: string | null
}

/** Unités déjà couvertes par les champs dédiés du popup série. */
export const SET_LOG_CORE_UNIT_KEYS = new Set([
  'reps',
  'load_kg',
  'rpe',
  'sets',
  'rest_s',
  'rest_time',
])

/** Plateforme + unités du coach (même périmètre que le DIY client). */
export async function loadClientCoachUnits(
  supabase: SupabaseClient,
  coachId: string,
): Promise<ClientUnitOption[]> {
  const { data, error } = await supabase
    .from('units')
    .select('id, key, label, short_label, value_mode, coach_id')
    .is('deleted_at', null)
    .or(`coach_id.is.null,coach_id.eq.${coachId}`)
    .order('label', { ascending: true })
    .limit(200)

  if (error) throw error

  return ((data ?? []) as Array<{
    id: string
    key: string
    label: string
    short_label: string | null
    value_mode: string | null
    coach_id: string | null
  }>).map((u) => ({
    id: u.id,
    key: u.key,
    label: u.label,
    shortLabel: u.short_label?.trim() || null,
    valueMode: u.value_mode,
    coachId: u.coach_id,
  }))
}

/** Unités proposées en « autre » (hors champs série déjà affichés). */
export function filterExtraSetUnits(units: ClientUnitOption[]): ClientUnitOption[] {
  const byKey = new Map<string, ClientUnitOption>()
  for (const u of units) {
    if (SET_LOG_CORE_UNIT_KEYS.has(u.key)) continue
    const existing = byKey.get(u.key)
    // Préférer la copie coach si les deux existent.
    if (!existing || (existing.coachId == null && u.coachId != null)) {
      byKey.set(u.key, u)
    }
  }
  return Array.from(byKey.values()).sort((a, b) => a.label.localeCompare(b.label, 'fr'))
}
