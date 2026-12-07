import type { BilanSchema } from '@/src/lib/bilans/bilans'
import type { createClient } from '@/src/lib/supabase/server'

type Db = Awaited<ReturnType<typeof createClient>>

export const DEFAULT_BILAN_MENSUEL_TITLE = 'Bilan mensuel'

/** Template prêt à l’emploi — fourni à chaque coach (inscription / 1ʳᵉ visite). */
export const DEFAULT_BILAN_MENSUEL_SCHEMA: BilanSchema = {
  photos: true,
  measurements: [
    { id: 'weight_kg', unit: 'kg', label: 'Poids' },
    { id: 'waist_cm', unit: 'cm', label: 'Tour de taille' },
    { id: 'thighs_cm', unit: 'cm', label: 'Tour de cuisse' },
    { id: 'arms_cm', unit: 'cm', label: 'Tour de bras' },
  ],
  questions: [
    {
      id: 'q_1_feeling',
      type: 'textarea',
      label: "Comment t'es-tu senti(e) pendant le programme de ce mois ?",
    },
    {
      id: 'q_2_fatigue',
      type: 'textarea',
      label: 'Quel est ton niveau de fatigue par rapport au mois dernier ?',
    },
    {
      id: 'q_3_mirror',
      type: 'textarea',
      label: 'Quel est ton ressenti dans le miroir ?',
    },
    {
      id: 'q_4_intensity',
      type: 'textarea',
      label: "Es-tu prêt(e) à augmenter l'intensité le mois prochain ?",
    },
  ],
}

/**
 * Idempotent : crée « Bilan mensuel » ready si le coach n’en a pas encore
 * (titre exact, non archivé). Met à jour le schéma si l’existant est le seed
 * (détecté via ids questions historiques ou titre seul sans questions perso).
 */
export async function ensureDefaultBilanMensuel(
  supabase: Db,
  coachId: string,
): Promise<{ ok: true; created: boolean; updated: boolean } | { ok: false; error: string }> {
  const { data: existing, error } = await supabase
    .from('bilan_templates')
    .select('id, schema, status')
    .eq('coach_id', coachId)
    .eq('title', DEFAULT_BILAN_MENSUEL_TITLE)
    .is('deleted_at', null)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle()

  if (error) return { ok: false, error: error.message }

  if (!existing?.id) {
    const { error: insErr } = await supabase.from('bilan_templates').insert({
      coach_id: coachId,
      title: DEFAULT_BILAN_MENSUEL_TITLE,
      instructions: null,
      schema: DEFAULT_BILAN_MENSUEL_SCHEMA as never,
      status: 'ready',
    })
    if (insErr) return { ok: false, error: insErr.message }
    return { ok: true, created: true, updated: false }
  }

  // Corrige orthographe si c’est encore l’ancienne version (ids seed connus / fautes).
  const raw = (existing.schema ?? {}) as { questions?: Array<{ id?: string; label?: string }> }
  const labels = (raw.questions ?? []).map((q) => String(q.label ?? ''))
  const looksLegacy =
    labels.some((l) =>
      /miroire|intenssité|derniere|sentie pendant|ressentie/i.test(l),
    ) ||
    (raw.questions ?? []).some((q) =>
      ['q_1_d2da04ca', 'q_2_0e5a03a9', 'q_3_132440fc', 'q_4_fba872b9'].includes(
        String(q.id ?? ''),
      ),
    )

  if (looksLegacy) {
    const { error: upErr } = await supabase
      .from('bilan_templates')
      .update({
        schema: DEFAULT_BILAN_MENSUEL_SCHEMA as never,
        status: 'ready',
        updated_at: new Date().toISOString(),
      })
      .eq('id', existing.id)
      .eq('coach_id', coachId)
    if (upErr) return { ok: false, error: upErr.message }
    return { ok: true, created: false, updated: true }
  }

  return { ok: true, created: false, updated: false }
}
