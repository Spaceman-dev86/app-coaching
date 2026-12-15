/**
 * Pack démo essai coach — léger, idempotent.
 * Clients is_demo + avatars + groupe + chats +
 * 3 templates Krid (Full body / Power / PPL) + drives homonymes +
 * 3 prestations liées + bilans (modèle « Bilan mensuel »).
 * Soft-delete auto à l’activation d’un abonnement payant.
 */
import {
  DEFAULT_BILAN_MENSUEL_SCHEMA,
  DEFAULT_BILAN_MENSUEL_TITLE,
  ensureDefaultBilanMensuel,
} from '@/src/lib/bilans/defaultBilanMensuel'
import {
  KRID_FITNESS_PRIMARY_BLUE,
  KRID_FITNESS_SECONDARY_BLUE,
  kridAvatarPublicUrl,
  kridLogoFitnessUrl,
  kridProgramImageUrl,
} from '@/src/lib/brand/kridAssets'
import { ensureDmThreadId, ensureGroupThreadId } from '@/src/lib/chat/chat'
import type { ShowroomTestimonial } from '@/src/lib/coach/showroomTestimonials'
import { deliverPrestationContentOnPaid } from '@/src/lib/prestations/deliverContent'
import {
  duplicateCoachProgram,
  loadProgramForDuplicate,
} from '@/src/lib/programs/duplicateCoachProgram'
import type { createClient } from '@/src/lib/supabase/server'
import { createServiceRoleClient } from '@/src/lib/supabase/serviceRole'
import type { CoachSubscriptionRow } from '@/src/lib/tenancy/ensureCoachTrial'

type Db = Awaited<ReturnType<typeof createClient>>
type Admin = NonNullable<ReturnType<typeof createServiceRoleClient>>

/** Avatars démo (bucket Avatar) — Remi_coach.jpg exclu (profil public coach plus tard). */
const DEMO_PEOPLE = [
  { key: 'anaelle', first: 'Anaelle', last: 'Martin', file: 'Anaelle.avif' },
  { key: 'hajar', first: 'Hajar', last: 'Benali', file: 'Hajar.avif' },
  { key: 'julie', first: 'Julie', last: 'Dupont', file: 'julie.png' },
  { key: 'pierre', first: 'Pierre', last: 'Leroy', file: 'Pierre.png' },
  { key: 'thomas', first: 'Thomas', last: 'Bernard', file: 'Thomas.avif' },
] as const

export const DEMO_GROUP_NAME = 'Groupe démo Krid'

/** Offres démo = programme catalogue Krid + dossier Drive + prestation. */
const DEMO_KRID_OFFERS = [
  {
    key: 'fullbody',
    programTitle: 'Full body à la maison',
    prestaName: 'Remise en forme à la maison',
    prestaDescription:
      'Programme débutant 8 semaines · 3 séances/sem (lun / mer / ven). Poids du corps, élastique, haltères légers.',
    showroomEyebrow: 'Maison · 3 jours',
    showroomNote:
      'Programme débutant 8 semaines · poids du corps. Une semaine type pour voir le rythme — le programme complet s’ouvre après accès.',
    showroomCta: 'Voir le programme',
    pricingType: 'unique' as const,
    priceCents: 7900,
    modules: ['fitness', 'drive', 'messaging'] as string[],
    /** Clients démo qui reçoivent cette presta. */
    clientKeys: ['anaelle', 'julie'] as const,
    photoFile: 'maison.jpg' as const,
  },
  {
    key: 'power',
    programTitle: 'Power',
    prestaName: 'Power — force 4 jours',
    prestaDescription:
      'Bloc force type compétition · 4 séances/semaine. Idéal pour progresser en charges avec un cadre clair.',
    showroomEyebrow: 'Progression power',
    showroomNote:
      'Bloc force type compétition · 4 séances/semaine. Une semaine type pour voir le rythme — le programme complet s’ouvre après accès.',
    showroomCta: 'Voir le programme',
    pricingType: 'renewable' as const,
    priceCents: 12900,
    modules: ['fitness', 'drive', 'messaging'] as string[],
    clientKeys: ['pierre', 'thomas'] as const,
    photoFile: 'power.jpg' as const,
  },
  {
    key: 'ppl',
    programTitle: 'PPL',
    prestaName: 'PPL Push · Pull · Legs',
    prestaDescription:
      'Split classique Push / Pull / Legs. Volume maîtrisé, parfait pour structurer une semaine musculation.',
    showroomEyebrow: 'Split 6 jours',
    showroomNote:
      'Volume maîtrisé Push / Pull / Legs. Une semaine type pour voir le rythme — le programme complet s’ouvre après accès.',
    showroomCta: 'Voir le programme',
    pricingType: 'unique' as const,
    priceCents: 9900,
    modules: ['fitness', 'drive'] as string[],
    clientKeys: ['hajar'] as const,
    photoFile: 'PPL.jpg' as const,
  },
] as const

const DEMO_APP_NAME = 'Studio KRID'

const DEMO_PROGRAM_TITLES = DEMO_KRID_OFFERS.map((o) => o.programTitle)
const DEMO_PRESTA_NAMES = DEMO_KRID_OFFERS.map((o) => o.prestaName)

/** Jours depuis le démarrage du plan (pour un « En cours » crédible). */
const DEMO_PLAN_STARTED_DAYS_AGO: Record<string, number> = {
  anaelle: 18,
  julie: 12,
  pierre: 21,
  thomas: 10,
  hajar: 14,
}

/** Nb de séances « faites » simulées (progress hub). */
const DEMO_SESSIONS_DONE: Record<string, number> = {
  anaelle: 6,
  julie: 4,
  pierre: 8,
  thomas: 3,
  hajar: 5,
}

/** Bilans soumis — même schéma, contenus différents. */
const DEMO_BILAN_PAYLOADS: Record<
  string,
  {
    measurements: Record<string, string>
    questions: Record<string, string>
  }
> = {
  anaelle: {
    measurements: {
      weight_kg: '62.4',
      waist_cm: '68',
      thighs_cm: '52',
      arms_cm: '26',
    },
    questions: {
      q_1_feeling:
        'Motivée ! Les séances à la maison passent bien, j’ai surtout progressé sur les squats.',
      q_2_fatigue: 'Un peu plus fatiguée la 2ᵉ semaine, sinon OK. Le sommeil aide beaucoup.',
      q_3_mirror: 'Je me sens plus tonique, surtout les jambes. Contente du retour.',
      q_4_intensity: 'Oui, je peux monter un peu le volume la semaine prochaine.',
    },
  },
  hajar: {
    measurements: {
      weight_kg: '58.1',
      waist_cm: '66',
      thighs_cm: '50',
      arms_cm: '24',
    },
    questions: {
      q_1_feeling: 'Le PPL me plaît. Legs jeudi c’est mieux pour mon emploi du temps.',
      q_2_fatigue: 'Fatigue moyenne, surtout après Pull. Je m’hydrate mieux maintenant.',
      q_3_mirror: 'Épaules un peu plus dessinées. Hâte de voir dans 1 mois.',
      q_4_intensity: 'Pas tout de suite — je préfère stabiliser 2 semaines encore.',
    },
  },
  julie: {
    measurements: {
      weight_kg: '67.8',
      waist_cm: '74',
      thighs_cm: '56',
      arms_cm: '28',
    },
    questions: {
      q_1_feeling: 'Bien dans l’ensemble. Les DOMS après Full body mercredi étaient costauds.',
      q_2_fatigue: 'Comparable au mois dernier. RPE autour de 7, ça me va.',
      q_3_mirror: 'Posteure meilleure, ventre un peu plus plat le matin.',
      q_4_intensity: 'Oui si on garde des repos corrects entre les blocs.',
    },
  },
  pierre: {
    measurements: {
      weight_kg: '81.2',
      waist_cm: '86',
      thighs_cm: '58',
      arms_cm: '34',
    },
    questions: {
      q_1_feeling: 'Power avance bien sauf le genou gauche — on a adapté les fentes.',
      q_2_fatigue: 'Plus fatigué qu’avant, mais récupération ok si je dors 7h.',
      q_3_mirror: 'Épaules et dos plus larges. Poids stable.',
      q_4_intensity: 'Oui sur le haut du corps ; bas du corps on reste prudent.',
    },
  },
  thomas: {
    measurements: {
      weight_kg: '76.5',
      waist_cm: '82',
      thighs_cm: '55',
      arms_cm: '32',
    },
    questions: {
      q_1_feeling: 'Programme clair. J’aime le cadre des 4 jours Power.',
      q_2_fatigue: 'Légèrement plus fatigué, normal avec la reprise.',
      q_3_mirror: 'Bonne énergie, silhouette un peu plus droite.',
      q_4_intensity: 'Je suis prêt — surtout si on garde le bilan mensuel.',
    },
  },
}

function isoDateDaysAgo(days: number): string {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() - Math.max(0, days))
  return d.toISOString().slice(0, 10)
}

function demoEmail(key: string, coachId: string) {
  const short = coachId.replace(/-/g, '').slice(0, 12)
  return `demo+${key}.${short}@krid.app`
}

export function shouldShowDemoClients(subscription: CoachSubscriptionRow | null | undefined) {
  const status = subscription?.status
  return status === 'trial' || status === 'expired_trial'
}

async function countProgramWeeks(admin: Admin, programId: string): Promise<number> {
  const { count } = await admin
    .from('program_weeks')
    .select('id', { count: 'exact', head: true })
    .eq('program_id', programId)
  return count ?? 0
}

/** Fork catalogue Krid → template coach (idempotent ; refuse les copies incomplètes). */
async function ensureDemoProgramTemplate(
  admin: Admin,
  coachId: string,
  catalogTitle: string,
): Promise<{ id: string; created: boolean } | null> {
  const { data: kridProg } = await admin
    .from('programs')
    .select('id')
    .eq('is_trainly_catalog', true)
    .eq('catalog_status', 'published')
    .is('deleted_at', null)
    .eq('title', catalogTitle)
    .maybeSingle()
  if (!kridProg?.id) {
    console.error('[trial-demo-pack] catalogue manquant', catalogTitle)
    return null
  }
  const sourceWeeks = await countProgramWeeks(admin, kridProg.id)

  const { data: existing } = await admin
    .from('programs')
    .select('id')
    .eq('coach_id', coachId)
    .eq('title', catalogTitle)
    .eq('is_template', true)
    .is('deleted_at', null)
    .maybeSingle()

  if (existing?.id) {
    const weeks = await countProgramWeeks(admin, existing.id)
    if (sourceWeeks > 0 && weeks >= sourceWeeks) {
      return { id: existing.id, created: false }
    }
    // Copie tronquée (timeout / course) → on archive et on recommence
    const now = new Date().toISOString()
    await admin
      .from('programs')
      .update({ deleted_at: now, updated_at: now } as never)
      .eq('id', existing.id)
  }

  const source = await loadProgramForDuplicate(admin as unknown as Db, kridProg.id)
  if (!source || !source.is_trainly_catalog || source.catalog_status !== 'published') {
    return null
  }

  const forked = await duplicateCoachProgram(admin as unknown as Db, {
    source,
    coachId,
    asTemplate: true,
    title: catalogTitle,
    sourceKind: 'krid',
  })
  if (!forked.ok) {
    console.error('[trial-demo-pack] fork failed', catalogTitle, forked.error)
    return null
  }

  const weeks = await countProgramWeeks(admin, forked.id)
  if (sourceWeeks > 0 && weeks < sourceWeeks) {
    console.error('[trial-demo-pack] fork incomplet', catalogTitle, weeks, '/', sourceWeeks)
    const now = new Date().toISOString()
    await admin
      .from('programs')
      .update({ deleted_at: now, updated_at: now } as never)
      .eq('id', forked.id)
    return null
  }

  await admin
    .from('programs')
    .update({
      is_template: true,
      is_published: true,
      status: 'draft',
      updated_at: new Date().toISOString(),
    } as never)
    .eq('id', forked.id)

  return { id: forked.id, created: true }
}

/** Dossier Drive racine homonyme (vide pour l’instant). */
async function ensureDemoDriveFolder(
  admin: Admin,
  coachId: string,
  name: string,
): Promise<{ id: string; created: boolean } | null> {
  const { data: existingRows } = await admin
    .from('drive_folders')
    .select('id')
    .eq('coach_id', coachId)
    .eq('name', name)
    .is('parent_id', null)
    .is('deleted_at', null)
    .order('created_at', { ascending: true })
    .limit(20)
  const existing = existingRows?.[0]
  if (existingRows && existingRows.length > 1) {
    const now = new Date().toISOString()
    const dupIds = existingRows.slice(1).map((r) => r.id)
    await admin
      .from('drive_folders')
      .update({ deleted_at: now, updated_at: now } as never)
      .in('id', dupIds)
  }
  if (existing?.id) return { id: existing.id, created: false }

  const { data: row, error } = await admin
    .from('drive_folders')
    .insert({
      coach_id: coachId,
      parent_id: null,
      name,
    } as never)
    .select('id')
    .maybeSingle()
  if (error || !row?.id) return null
  return { id: row.id, created: true }
}

async function ensureDemoPrestation(
  admin: Admin,
  coachId: string,
  offer: (typeof DEMO_KRID_OFFERS)[number],
  folderId: string,
  templateId: string | null,
): Promise<{ id: string; created: boolean } | null> {
  const programIds = templateId ? [templateId] : []
  let showroomWeekId: string | null = null
  if (templateId) {
    const { data: week1 } = await admin
      .from('program_weeks')
      .select('id')
      .eq('program_id', templateId)
      .order('week_order', { ascending: true })
      .limit(1)
      .maybeSingle()
    showroomWeekId = week1?.id ?? null
  }
  const patch = {
    description: offer.prestaDescription,
    pricing_type: offer.pricingType,
    price_cents: offer.priceCents,
    modules: offer.modules,
    program_template_id: templateId,
    program_template_ids: programIds,
    drive_folder_id: folderId,
    drive_folder_ids: [folderId],
    status: 'active',
    showroom_visible: true,
    showroom_eyebrow: offer.showroomEyebrow,
    showroom_description: offer.showroomNote,
    showroom_cta_label: offer.showroomCta,
    ...(showroomWeekId ? { showroom_week_id: showroomWeekId } : {}),
    updated_at: new Date().toISOString(),
  }

  const { data: existingRows } = await admin
    .from('prestations')
    .select('id')
    .eq('coach_id', coachId)
    .eq('name', offer.prestaName)
    .is('deleted_at', null)
    .order('created_at', { ascending: true })
    .limit(20)
  const existing = existingRows?.[0]
  if (existingRows && existingRows.length > 1) {
    const now = new Date().toISOString()
    const dupIds = existingRows.slice(1).map((r) => r.id)
    await admin
      .from('prestations')
      .update({ deleted_at: now, updated_at: now } as never)
      .in('id', dupIds)
  }

  if (existing?.id) {
    await admin.from('prestations').update(patch as never).eq('id', existing.id)
    return { id: existing.id, created: false }
  }

  const { data: row, error } = await admin
    .from('prestations')
    .insert({
      coach_id: coachId,
      name: offer.prestaName,
      ...patch,
    } as never)
    .select('id')
    .maybeSingle()
  if (error || !row?.id) {
    console.error('[trial-demo-pack] presta insert', offer.prestaName, error?.message)
    return null
  }
  return { id: row.id, created: true }
}

function demoStudioSlug(coachId: string) {
  return `studio-krid-${coachId.replace(/-/g, '').slice(0, 8)}`
}

function demoShowroomTestimonials(): ShowroomTestimonial[] {
  return [
    {
      id: 'demo-t-anaelle',
      name: 'Anaelle Martin',
      quote:
        'Studio KRID m’a remise en forme à la maison sans prise de tête. Les séances sont claires et motivantes.',
      photo_url: kridAvatarPublicUrl('Anaelle.avif'),
    },
    {
      id: 'demo-t-pierre',
      name: 'Pierre Leroy',
      quote:
        'Le programme Power est costaud mais bien cadencé. Coach réactif dès que j’ai eu mal au genou.',
      photo_url: kridAvatarPublicUrl('Pierre.png'),
    },
    {
      id: 'demo-t-julie',
      name: 'Julie Dupont',
      quote:
        'J’adore le suivi et les bilans. On voit vraiment la progression mois après mois.',
      photo_url: kridAvatarPublicUrl('julie.png'),
    },
    {
      id: 'demo-t-hajar',
      name: 'Hajar Benali',
      quote:
        'Le PPL s’adapte à mon emploi du temps. Simple, efficace, et l’app est très agréable.',
      photo_url: kridAvatarPublicUrl('Hajar.avif'),
    },
    {
      id: 'demo-t-thomas',
      name: 'Thomas Bernard',
      quote:
        'Cadre pro, messages clairs, résultats visibles. Je recommande Studio KRID les yeux fermés.',
      photo_url: kridAvatarPublicUrl('Thomas.avif'),
    },
  ]
}

/**
 * Mon app + profil public + images presta + témoignages.
 * Idempotent : ne réécrit pas si le coach a déjà personnalisé (autre app_name / nom public).
 */
async function ensureDemoStudioPublicSurface(
  admin: Admin,
  coachId: string,
): Promise<boolean> {
  let touched = false
  const logoUrl = kridLogoFitnessUrl()
  const coachPhoto = kridAvatarPublicUrl('Remi_coach.jpg')
  const coachBanner = kridProgramImageUrl('baniere.jpg')
  const now = new Date().toISOString()

  const { data: branding } = await admin
    .from('coach_branding')
    .select('coach_id, slug, app_name, logo_url, primary_color')
    .eq('coach_id', coachId)
    .maybeSingle()

  const existingAppName = String(
    (branding as { app_name?: string | null } | null)?.app_name ?? '',
  ).trim()
  const canTouchDemoIdentity =
    !branding || !existingAppName || existingAppName === DEMO_APP_NAME

  if (!branding) {
    // 1ʳᵉ création seulement : seed DA démo. Ne jamais réécrire couleurs ensuite
    // (sinon mon-app → soft-nav presta écrase la DA coach via after(ensureTrialDemoPack)).
    const slug = demoStudioSlug(coachId)
    const { error } = await admin.from('coach_branding').insert({
      coach_id: coachId,
      slug,
      app_name: DEMO_APP_NAME,
      logo_url: logoUrl,
      pwa_icon_url: logoUrl,
      primary_color: KRID_FITNESS_PRIMARY_BLUE,
      secondary_color: KRID_FITNESS_SECONDARY_BLUE,
      theme_mode: 'dark',
      bg_style: 'carbon',
      updated_at: now,
    } as never)
    if (error) console.error('[trial-demo-pack] branding insert', error.message)
    else touched = true
  } else if (canTouchDemoIdentity) {
    // Identité démo (nom/logo) si manquante — jamais toucher couleurs, ni bump updated_at inutile.
    const slug =
      String((branding as { slug?: string | null }).slug ?? '').trim() ||
      demoStudioSlug(coachId)
    const currentLogo = String(
      (branding as { logo_url?: string | null }).logo_url ?? '',
    ).trim()
    const patch: Record<string, string> = {}
    if (!String((branding as { slug?: string | null }).slug ?? '').trim()) {
      patch.slug = slug
    }
    if (!existingAppName) patch.app_name = DEMO_APP_NAME
    if (!currentLogo) {
      patch.logo_url = logoUrl
      patch.pwa_icon_url = logoUrl
    }
    if (Object.keys(patch).length) {
      patch.updated_at = now
      const { error } = await admin
        .from('coach_branding')
        .update(patch as never)
        .eq('coach_id', coachId)
      if (error) console.error('[trial-demo-pack] branding identity', error.message)
      else touched = true
    }
  }

  const { data: pub } = await admin
    .from('coach_public_profile')
    .select('coach_id, public_name, photo_url, showroom_testimonials')
    .eq('coach_id', coachId)
    .maybeSingle()

  const publicName = String((pub as { public_name?: string | null } | null)?.public_name ?? '').trim()
  const canWritePublic =
    !pub ||
    !publicName ||
    publicName === 'Rémi Coach' ||
    publicName === 'Remi Coach' ||
    publicName === DEMO_APP_NAME

  if (canWritePublic) {
    const { error } = await admin.from('coach_public_profile').upsert(
      {
        coach_id: coachId,
        public_name: 'Coach KRID',
        tagline: 'Coach sportif · force & remise en forme',
        bio: 'Bienvenue sur Studio KRID — coaching structuré, programmes clairs et suivi humain. Profil démo pour découvrir l’expérience coach.',
        photo_url: coachPhoto,
        cover_url: coachBanner,
        share_message:
          'Découvre Studio KRID : programmes, bilans et coaching dans une app à mon image.',
        showroom_header_tags: ['Force', 'Remise en forme', 'Maison', 'Suivi'],
        showroom_tags: ['Débutant welcome', 'En ligne', 'Bilans mensuels'],
        showroom_testimonials: demoShowroomTestimonials(),
        updated_at: now,
      } as never,
      { onConflict: 'coach_id' },
    )
    if (error) console.error('[trial-demo-pack] public profile', error.message)
    else touched = true
  } else if (pub) {
    // Au moins les témoignages démo si absents
    const existing = (pub as { showroom_testimonials?: unknown }).showroom_testimonials
    const hasTesti = Array.isArray(existing) && existing.length > 0
    if (!hasTesti) {
      const { error } = await admin
        .from('coach_public_profile')
        .update({
          showroom_testimonials: demoShowroomTestimonials(),
          updated_at: now,
        } as never)
        .eq('coach_id', coachId)
      if (!error) touched = true
    }
  }

  // Photos + textes showroom prestations (3-programs)
  for (const offer of DEMO_KRID_OFFERS) {
    const photoUrl = kridProgramImageUrl(offer.photoFile)
    const { data: prestaRow } = await admin
      .from('prestations')
      .select('id, program_template_id, program_template_ids')
      .eq('coach_id', coachId)
      .eq('name', offer.prestaName)
      .is('deleted_at', null)
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle()
    if (!prestaRow?.id) continue

    const programId =
      (Array.isArray(prestaRow.program_template_ids) &&
        String(prestaRow.program_template_ids[0] ?? '').trim()) ||
      String(prestaRow.program_template_id ?? '').trim() ||
      null
    let showroomWeekId: string | null = null
    if (programId) {
      const { data: week1 } = await admin
        .from('program_weeks')
        .select('id')
        .eq('program_id', programId)
        .order('week_order', { ascending: true })
        .limit(1)
        .maybeSingle()
      showroomWeekId = week1?.id ?? null
    }

    const { error } = await admin
      .from('prestations')
      .update({
        ...(photoUrl ? { photo_url: photoUrl } : {}),
        showroom_photo_is_cover: true,
        showroom_visible: true,
        showroom_eyebrow: offer.showroomEyebrow,
        showroom_description: offer.showroomNote,
        showroom_cta_label: offer.showroomCta,
        ...(showroomWeekId ? { showroom_week_id: showroomWeekId } : {}),
        updated_at: now,
      } as never)
      .eq('id', prestaRow.id)
    if (error) console.error('[trial-demo-pack] presta showroom', offer.prestaName, error.message)
    else touched = true
  }

  // Nom + photo du profil déjà enregistré. Ne remplace pas un avatar perso.
  if (coachPhoto) {
    const { data: coachProfile } = await admin
      .from('profiles')
      .select('full_name, avatar_url')
      .eq('id', coachId)
      .maybeSingle()
    const currentName = String(
      (coachProfile as { full_name?: string | null } | null)?.full_name ?? '',
    ).trim()
    const currentAvatar = String(
      (coachProfile as { avatar_url?: string | null } | null)?.avatar_url ?? '',
    ).trim()
    const demoName =
      !currentName ||
      currentName === 'Rémi Coach' ||
      currentName === 'Remi Coach' ||
      currentName === DEMO_APP_NAME
    const patch: Record<string, string> = {}
    if (demoName) patch.full_name = 'Coach KRID'
    if (!currentAvatar) patch.avatar_url = coachPhoto
    if (Object.keys(patch).length) {
      await admin.from('profiles').update(patch as never).eq('id', coachId)
    }
  }

  return touched
}

/** Évite N forks parallèles (layout + navigations) qui soft-delete les copies. */
const seedingDemoPack = new Set<string>()

/** Démarre 1 plan / client + quelques séances faites (progress). */
async function ensureDemoPlanInProgress(
  admin: Admin,
  opts: { coachId: string; clientId: string; personKey: string },
): Promise<boolean> {
  const { data: plans } = await admin
    .from('client_fitness_plans')
    .select('id, status, source_program_id, start_date')
    .eq('coach_id', opts.coachId)
    .eq('client_id', opts.clientId)
    .in('status', ['waiting', 'started', 'paused'])
    .order('created_at', { ascending: true })

  if (!plans?.length) return false

  type PlanRow = {
    id: string
    status: string
    source_program_id: string | null
    start_date: string | null
  }
  const list = plans as PlanRow[]
  const primary = list.find((p) => p.status === 'started') ?? list[0]!
  const startDate =
    primary.start_date ?? isoDateDaysAgo(DEMO_PLAN_STARTED_DAYS_AGO[opts.personKey] ?? 14)

  const { error: upErr } = await admin
    .from('client_fitness_plans')
    .update({
      status: 'started',
      start_date: startDate,
      updated_at: new Date().toISOString(),
    } as never)
    .eq('id', primary.id)
  if (upErr) {
    console.error('[trial-demo-pack] start plan', opts.personKey, upErr.message)
    return false
  }

  // Doublons waiting → done (un seul « en cours » par avatar)
  const extras = list.filter((p) => p.id !== primary.id)
  if (extras.length) {
    await admin
      .from('client_fitness_plans')
      .update({ status: 'done', updated_at: new Date().toISOString() } as never)
      .in(
        'id',
        extras.map((p) => p.id),
      )
  }

  const sourceProgramId = primary.source_program_id
  if (sourceProgramId) {
    await ensureDemoSessionRuns(admin, {
      coachId: opts.coachId,
      clientId: opts.clientId,
      planId: primary.id,
      programId: sourceProgramId,
      personKey: opts.personKey,
      startDate,
    })
  }
  return true
}

async function ensureDemoSessionRuns(
  admin: Admin,
  opts: {
    coachId: string
    clientId: string
    planId: string
    programId: string
    personKey: string
    startDate: string
  },
): Promise<void> {
  const want = DEMO_SESSIONS_DONE[opts.personKey] ?? 4
  const { count: existing } = await admin
    .from('session_runs')
    .select('id', { count: 'exact', head: true })
    .eq('plan_id', opts.planId)
    .eq('style', 'fait')
    .is('deleted_at', null)
  if ((existing ?? 0) >= want) return

  const { data: weeks } = await admin
    .from('program_weeks')
    .select('id, week_order')
    .eq('program_id', opts.programId)
    .order('week_order', { ascending: true })

  const sessionIds: { id: string; title: string | null }[] = []
  for (const w of weeks ?? []) {
    const { data: sessions } = await admin
      .from('sessions')
      .select('id, title, session_order')
      .eq('week_id', (w as { id: string }).id)
      .order('session_order', { ascending: true })
    for (const s of sessions ?? []) {
      sessionIds.push({
        id: (s as { id: string }).id,
        title: (s as { title: string | null }).title,
      })
    }
  }

  const toCreate = sessionIds.slice(0, want)
  const start = new Date(`${opts.startDate}T12:00:00.000Z`)
  for (let i = 0; i < toCreate.length; i += 1) {
    const sess = toCreate[i]!
    const { data: already } = await admin
      .from('session_runs')
      .select('id')
      .eq('plan_id', opts.planId)
      .eq('source_session_id', sess.id)
      .is('deleted_at', null)
      .limit(1)
      .maybeSingle()
    if (already?.id) continue

    const day = new Date(start)
    day.setUTCDate(day.getUTCDate() + i * 2)
    const dayStr = day.toISOString().slice(0, 10)
    const { error } = await admin.from('session_runs').insert({
      client_id: opts.clientId,
      coach_id: opts.coachId,
      plan_id: opts.planId,
      source_session_id: sess.id,
      source: 'plan',
      title: sess.title,
      scheduled_date: dayStr,
      actual_date: dayStr,
      style: 'fait',
      finished_at: day.toISOString(),
      feedback_ressenti: i % 2 === 0 ? 'bien' : 'moyen',
      feedback_difficulty: 2 + (i % 3),
      coach_comments: [],
    } as never)
    if (error) {
      console.error('[trial-demo-pack] session_run', opts.personKey, error.message)
      break
    }
  }
}

async function ensureDemoSubmittedBilans(
  admin: Admin,
  opts: {
    coachId: string
    clientByKey: Map<string, string>
  },
): Promise<boolean> {
  await ensureDefaultBilanMensuel(admin as unknown as Db, opts.coachId)
  const { data: bilanTpl } = await admin
    .from('bilan_templates')
    .select('id, title, schema')
    .eq('coach_id', opts.coachId)
    .eq('title', DEFAULT_BILAN_MENSUEL_TITLE)
    .is('deleted_at', null)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle()
  if (!bilanTpl?.id) return false

  const schema = (bilanTpl.schema ?? DEFAULT_BILAN_MENSUEL_SCHEMA) as never
  let touched = false

  for (const person of DEMO_PEOPLE) {
    const clientId = opts.clientByKey.get(person.key)
    const payloadBase = DEMO_BILAN_PAYLOADS[person.key]
    if (!clientId || !payloadBase) continue

    const payload = {
      measurements: payloadBase.measurements,
      questions: payloadBase.questions,
      photos: [] as { path: string; label?: string }[],
    }

    const appearsAt = new Date(Date.now() - 10 * 24 * 3600_000).toISOString()
    const dueAt = new Date(Date.now() - 2 * 24 * 3600_000).toISOString()
    const submittedAt = new Date(Date.now() - 3 * 24 * 3600_000).toISOString()

    const { data: existingRows } = await admin
      .from('bilan_instances')
      .select('id, status')
      .eq('coach_id', opts.coachId)
      .eq('client_id', clientId)
      .eq('template_id', bilanTpl.id)
      .order('created_at', { ascending: true })
      .limit(20)

    const rows = existingRows ?? []
    const keep = rows[0] as { id: string } | undefined
    if (rows.length > 1) {
      const dupIds = rows.slice(1).map((r) => (r as { id: string }).id)
      await admin.from('bilan_instances').delete().in('id', dupIds)
    }

    if (keep?.id) {
      const { error } = await admin
        .from('bilan_instances')
        .update({
          title: bilanTpl.title ?? DEFAULT_BILAN_MENSUEL_TITLE,
          schema_snapshot: schema,
          payload,
          status: 'submitted',
          appears_at: appearsAt,
          due_at: dueAt,
          submitted_at: submittedAt,
          client_opened_at: new Date(Date.now() - 4 * 24 * 3600_000).toISOString(),
          coach_read_at: null,
          updated_at: new Date().toISOString(),
        } as never)
        .eq('id', keep.id)
      if (!error) touched = true
      else console.error('[trial-demo-pack] bilan update', person.key, error.message)
      continue
    }

    const { error: insErr } = await admin.from('bilan_instances').insert({
      coach_id: opts.coachId,
      client_id: clientId,
      template_id: bilanTpl.id,
      title: bilanTpl.title ?? DEFAULT_BILAN_MENSUEL_TITLE,
      schema_snapshot: schema,
      payload,
      status: 'submitted',
      appears_at: appearsAt,
      due_at: dueAt,
      submitted_at: submittedAt,
      client_opened_at: new Date(Date.now() - 4 * 24 * 3600_000).toISOString(),
    } as never)
    if (!insErr) touched = true
    else console.error('[trial-demo-pack] bilan insert', person.key, insErr.message)
  }

  return touched
}

type DemoLine = { from: 'coach' | 'client'; body: string; hoursAgo: number }

const DM_SCRIPTS: Record<string, DemoLine[]> = {
  anaelle: [
    { from: 'coach', body: 'Salut Anaelle ! Tu as bien reçu Full body à la maison ?', hoursAgo: 52 },
    { from: 'client', body: 'Oui merci ! Je commence demain soir après le boulot.', hoursAgo: 50 },
    { from: 'coach', body: 'Parfait. Adapte les élastiques à ton niveau sur la 1ʳᵉ séance.', hoursAgo: 49 },
    { from: 'client', body: 'Ok. Tu préfères que je te fasse un retour après chaque séance ?', hoursAgo: 48 },
    { from: 'coach', body: 'Un message le soir suffit — RPE + ce qui a coincé.', hoursAgo: 47 },
    { from: 'client', body: 'Super, merci coach 💪', hoursAgo: 46 },
  ],
  hajar: [
    { from: 'client', body: 'Coucou ! Sur le PPL je peux décaler Legs à jeudi ?', hoursAgo: 30 },
    { from: 'coach', body: 'Oui aucun souci. Garde le même volume, juste le jour change.', hoursAgo: 29 },
    { from: 'client', body: 'Top. Et pour les étirements, 10 min après c’est ok ?', hoursAgo: 28 },
    { from: 'coach', body: 'Oui — focus hanches / ischios, sans forcer.', hoursAgo: 27 },
  ],
  julie: [
    { from: 'coach', body: 'Julie, comment s’est passé le Full body mercredi ?', hoursAgo: 20 },
    { from: 'client', body: 'Bien ! Un peu de DOMS partout, RPE 7 environ.', hoursAgo: 18 },
    { from: 'coach', body: 'Nickel. On reste sur cette intensité cette semaine.', hoursAgo: 17 },
    { from: 'client', body: 'Le rowing élastique — je sens surtout les trapèzes, c’est normal ?', hoursAgo: 10 },
    {
      from: 'coach',
      body: 'Oui au début. Tire les coudes près du corps et serre les omoplates. On en reparle après.',
      hoursAgo: 9,
    },
  ],
  pierre: [
    { from: 'client', body: 'Salut coach, sur Power j’ai mal au genou gauche après les fentes.', hoursAgo: 15 },
    {
      from: 'coach',
      body: 'Ok on retire les fentes cette semaine. Remplace par un squat confortable, charge légère.',
      hoursAgo: 14,
    },
    { from: 'client', body: 'Merci. Je peux garder le reste de la séance ?', hoursAgo: 13 },
    { from: 'coach', body: 'Oui si zéro douleur. Stop dès que ça tire côté genou.', hoursAgo: 12 },
    { from: 'client', body: 'Compris, je te dis après la séance de jeudi.', hoursAgo: 4 },
  ],
  thomas: [
    { from: 'coach', body: 'Thomas — ton bilan mensuel est ouvert, tu peux le remplir quand tu veux.', hoursAgo: 40 },
    { from: 'client', body: 'Oui nickel. Je prépare les photos avant/après.', hoursAgo: 38 },
    { from: 'coach', body: 'Parfait. Sur Power, dis-moi aussi si les charges te semblent justes.', hoursAgo: 37 },
    { from: 'client', body: 'Ok ! Sinon le programme est clair, merci.', hoursAgo: 6 },
  ],
}

const GROUP_SCRIPT: Array<{ who: 'coach' | 'anaelle' | 'pierre' | 'julie' | 'thomas' | 'hajar'; body: string; hoursAgo: number }> = [
  { who: 'coach', body: 'Salut à tous 👋 Petit check-in de la semaine : comment vous vous sentez ?', hoursAgo: 26 },
  { who: 'anaelle', body: 'Moi ça va, un peu fatiguée mais motivée !', hoursAgo: 25 },
  { who: 'pierre', body: 'Genou un peu sensible, le coach m’a déjà adapté 👍', hoursAgo: 24 },
  { who: 'julie', body: 'Pull hier = 🔥 DOMS au rendez-vous haha', hoursAgo: 23 },
  { who: 'coach', body: 'Super retours. Hydratez-vous et dormez bien — on monte un cran la semaine prochaine.', hoursAgo: 22 },
  { who: 'thomas', body: 'Hâte du bilan vendredi !', hoursAgo: 21 },
  { who: 'hajar', body: 'Moi je décale jambes à jeudi, comme prévu.', hoursAgo: 8 },
  { who: 'coach', body: 'Parfait. Si besoin d’un échange en privé, DM-moi.', hoursAgo: 7 },
]

async function ensureDemoAuthUser(
  admin: NonNullable<ReturnType<typeof createServiceRoleClient>>,
  opts: { email: string; fullName: string; avatarUrl: string | null; clientId: string; coachId: string },
): Promise<string | null> {
  const { data: existingClient } = await admin
    .from('clients')
    .select('user_id')
    .eq('id', opts.clientId)
    .maybeSingle()
  if (existingClient?.user_id) {
    await admin
      .from('profiles')
      .update({
        full_name: opts.fullName,
        avatar_url: opts.avatarUrl,
        role: 'client',
      } as never)
      .eq('id', existingClient.user_id)
    return existingClient.user_id
  }

  const password = `Demo!${crypto.randomUUID().replace(/-/g, '').slice(0, 20)}`
  const { data: created, error } = await admin.auth.admin.createUser({
    email: opts.email,
    password,
    email_confirm: true,
    user_metadata: { full_name: opts.fullName, is_demo: true },
  })
  if (error || !created.user) {
    const { data: profile } = await admin
      .from('profiles')
      .select('id')
      .eq('email', opts.email)
      .maybeSingle()
    if (!profile?.id) return null
    await admin
      .from('clients')
      .update({ user_id: profile.id, updated_at: new Date().toISOString() } as never)
      .eq('id', opts.clientId)
      .eq('coach_id', opts.coachId)
    await admin
      .from('profiles')
      .update({
        full_name: opts.fullName,
        avatar_url: opts.avatarUrl,
        role: 'client',
      } as never)
      .eq('id', profile.id)
    return profile.id
  }

  const userId = created.user.id
  await admin.from('profiles').upsert({
    id: userId,
    email: opts.email,
    full_name: opts.fullName,
    avatar_url: opts.avatarUrl,
    role: 'client',
  } as never)
  await admin
    .from('clients')
    .update({ user_id: userId, updated_at: new Date().toISOString() } as never)
    .eq('id', opts.clientId)
    .eq('coach_id', opts.coachId)
  return userId
}

/** Évite double-seed concurrent (plusieurs RSC / refresh en parallèle). */
const seedingThreads = new Set<string>()

async function seedThreadMessages(
  admin: NonNullable<ReturnType<typeof createServiceRoleClient>>,
  opts: {
    threadId: string
    coachId: string
    lines: Array<{ senderId: string; body: string; hoursAgo: number }>
  },
) {
  if (!opts.lines.length) return
  if (seedingThreads.has(opts.threadId)) return
  seedingThreads.add(opts.threadId)

  try {
    const { data: existing } = await admin
      .from('chat_messages')
      .select('body')
      .eq('thread_id', opts.threadId)
      .is('deleted_at', null)

    const rows = existing ?? []
    const distinct = new Set(rows.map((r) => String((r as { body: string }).body ?? '')))
    const scriptBodies = opts.lines.map((l) => l.body)
    const complete =
      rows.length === opts.lines.length &&
      scriptBodies.every((b) => distinct.has(b)) &&
      distinct.size === opts.lines.length

    // Déjà exactement le script — ne rien toucher
    if (complete) return

    // Partiel / doublons (ex. 170× les mêmes 5 bodies) → wipe puis 1 seule écriture
    await admin.from('chat_messages').delete().eq('thread_id', opts.threadId)

    const sorted = [...opts.lines].sort((a, b) => b.hoursAgo - a.hoursAgo)
    const payload = sorted.map((line) => ({
      thread_id: opts.threadId,
      sender_id: line.senderId,
      body: line.body,
      created_at: new Date(Date.now() - line.hoursAgo * 3600_000).toISOString(),
    }))
    const { error } = await admin.from('chat_messages').insert(payload as never)
    if (error) throw new Error(error.message)
  } finally {
    seedingThreads.delete(opts.threadId)
  }
}

/** Seed si essai et pack pas encore (ou incomplet). */
export async function ensureTrialDemoPack(
  supabase: Db,
  coachId: string,
  subscription: CoachSubscriptionRow | null,
): Promise<{ seeded: boolean; error?: string }> {
  if (!shouldShowDemoClients(subscription)) {
    return { seeded: false }
  }

  if (seedingDemoPack.has(coachId)) {
    return { seeded: false }
  }
  seedingDemoPack.add(coachId)

  const admin = createServiceRoleClient()
  if (!admin) {
    seedingDemoPack.delete(coachId)
    return { seeded: false, error: 'Service role indisponible' }
  }

  try {
    // Si le coach a déjà eu un pack soft-deleted (paiement / purge), ne pas recréer.
    const { count: dismissed } = await admin
      .from('clients')
      .select('id', { count: 'exact', head: true })
      .eq('coach_id', coachId)
      .eq('is_demo', true)
      .not('deleted_at', 'is', null)
    if ((dismissed ?? 0) > 0) {
      const { count: live } = await admin
        .from('clients')
        .select('id', { count: 'exact', head: true })
        .eq('coach_id', coachId)
        .eq('is_demo', true)
        .is('deleted_at', null)
      if ((live ?? 0) === 0) return { seeded: false }
    }

    const clientByKey = new Map<string, string>()
    let createdAny = false

    const { data: liveDemos } = await admin
      .from('clients')
      .select('id, email, first_name')
      .eq('coach_id', coachId)
      .eq('is_demo', true)
      .is('deleted_at', null)

    for (const person of DEMO_PEOPLE) {
      const email = demoEmail(person.key, coachId)
      const avatar = kridAvatarPublicUrl(person.file)
      const existing = (liveDemos ?? []).find((c) => {
        const em = String((c as { email: string }).email || '').toLowerCase()
        const fn = String((c as { first_name: string | null }).first_name || '').toLowerCase()
        return (
          em === email.toLowerCase() ||
          fn === person.first.toLowerCase() ||
          em.includes(`+${person.key}`)
        )
      }) as { id: string } | undefined

      if (existing?.id) {
        clientByKey.set(person.key, existing.id)
        // Corrige avatar (ex. Pierre.jpg → Pierre.png) + email coach-scopé
        await admin
          .from('clients')
          .update({
            avatar_url: avatar,
            email,
            first_name: person.first,
            last_name: person.last,
            updated_at: new Date().toISOString(),
          } as never)
          .eq('id', existing.id)
        continue
      }

      const { data: row, error } = await admin
        .from('clients')
        .insert({
          coach_id: coachId,
          email,
          first_name: person.first,
          last_name: person.last,
          status: 'active',
          is_demo: true,
          avatar_url: avatar,
          onboarding_completed_at: new Date().toISOString(),
        } as never)
        .select('id')
        .maybeSingle()
      if (error) {
        if (/duplicate|unique/i.test(error.message)) {
          const { data: again } = await admin
            .from('clients')
            .select('id')
            .eq('coach_id', coachId)
            .eq('email', email)
            .is('deleted_at', null)
            .maybeSingle()
          if (again?.id) clientByKey.set(person.key, again.id)
          continue
        }
        return { seeded: false, error: error.message }
      }
      if (row?.id) {
        clientByKey.set(person.key, row.id)
        createdAny = true
      }
    }

    if (!clientByKey.size) return { seeded: false, error: 'Aucun client démo créé' }

    const clientIds = [...clientByKey.values()]
    const userIdByKey = new Map<string, string>()

    for (const person of DEMO_PEOPLE) {
      const clientId = clientByKey.get(person.key)
      if (!clientId) continue
      const uid = await ensureDemoAuthUser(admin, {
        email: demoEmail(person.key, coachId),
        fullName: `${person.first} ${person.last}`,
        avatarUrl: kridAvatarPublicUrl(person.file),
        clientId,
        coachId,
      })
      if (uid) userIdByKey.set(person.key, uid)
    }

    // Groupe manuel
    let groupId: string | null = null
    const { data: existingGroup } = await admin
      .from('client_groups')
      .select('id')
      .eq('coach_id', coachId)
      .eq('name', DEMO_GROUP_NAME)
      .maybeSingle()
    if (existingGroup?.id) {
      groupId = existingGroup.id
    } else {
      const { data: group, error: gErr } = await admin
        .from('client_groups')
        .insert({
          coach_id: coachId,
          name: DEMO_GROUP_NAME,
          type: 'manual',
          description: 'Groupe d’exemple pendant l’essai.',
          chat_enabled: true,
          drive_enabled: false,
        } as never)
        .select('id')
        .maybeSingle()
      if (gErr) return { seeded: false, error: gErr.message }
      groupId = group?.id ?? null
      createdAny = true
    }

    if (groupId) {
      for (const clientId of clientIds) {
        const { error: memErr } = await admin.from('client_group_members').insert({
          group_id: groupId,
          client_id: clientId,
        } as never)
        if (memErr && !/duplicate|unique/i.test(memErr.message)) {
          // ignore
        }
      }
    }

    // 1) Drives + presta (rapide, visible tout de suite) · 2) forks programmes (lourd) · 3) grants
    const nowIso = new Date().toISOString()
    const folderByKey = new Map<string, string>()
    const prestaByKey = new Map<string, string>()

    for (const offer of DEMO_KRID_OFFERS) {
      const folder = await ensureDemoDriveFolder(admin, coachId, offer.programTitle)
      if (!folder) {
        console.error('[trial-demo-pack] drive failed', offer.programTitle)
        continue
      }
      if (folder.created) createdAny = true
      folderByKey.set(offer.key, folder.id)

      const presta = await ensureDemoPrestation(admin, coachId, offer, folder.id, null)
      if (!presta) continue
      if (presta.created) createdAny = true
      prestaByKey.set(offer.key, presta.id)
    }

    for (const offer of DEMO_KRID_OFFERS) {
      const folderId = folderByKey.get(offer.key)
      const prestaId = prestaByKey.get(offer.key)
      if (!folderId || !prestaId) continue

      const tpl = await ensureDemoProgramTemplate(admin, coachId, offer.programTitle)
      if (!tpl) continue
      if (tpl.created) createdAny = true

      await ensureDemoPrestation(admin, coachId, offer, folderId, tpl.id)

      for (const personKey of offer.clientKeys) {
        const clientId = clientByKey.get(personKey)
        if (!clientId) continue

        const { data: existingGrant } = await admin
          .from('client_grants')
          .select('id')
          .eq('coach_id', coachId)
          .eq('client_id', clientId)
          .eq('prestation_id', prestaId)
          .eq('status', 'active')
          .maybeSingle()

        if (!existingGrant?.id) {
          const { error: gErr } = await admin.from('client_grants').insert({
            coach_id: coachId,
            client_id: clientId,
            prestation_id: prestaId,
            modules: offer.modules,
            status: 'active',
            starts_at: nowIso,
          } as never)
          if (gErr && !/duplicate|unique/i.test(gErr.message)) {
            console.error('[trial-demo-pack] grant', personKey, gErr.message)
          } else {
            createdAny = true
          }
        }

        try {
          await deliverPrestationContentOnPaid(admin as never, {
            coachId,
            clientId,
            prestationId: prestaId,
          })
        } catch (e) {
          console.error(
            '[trial-demo-pack] deliver',
            personKey,
            e instanceof Error ? e.message : e,
          )
        }

        // Vrai « En cours » : plan démarré + séances faites
        try {
          const started = await ensureDemoPlanInProgress(admin, {
            coachId,
            clientId,
            personKey,
          })
          if (started) createdAny = true
        } catch (e) {
          console.error(
            '[trial-demo-pack] plan progress',
            personKey,
            e instanceof Error ? e.message : e,
          )
        }
      }
    }

    // Ancien template Pec/Dos (démo) — archive si encore présent
    await admin
      .from('programs')
      .update({ deleted_at: nowIso, updated_at: nowIso } as never)
      .eq('coach_id', coachId)
      .eq('source_kind', 'krid')
      .ilike('title', '%(démo)%')
      .is('deleted_at', null)

    // Bilans soumis (même modèle, contenus différents)
    try {
      const ok = await ensureDemoSubmittedBilans(admin, { coachId, clientByKey })
      if (ok) createdAny = true
    } catch (e) {
      console.error('[trial-demo-pack] bilans', e instanceof Error ? e.message : e)
    }

    // Mon app + profil public + images presta + témoignages
    try {
      const ok = await ensureDemoStudioPublicSurface(admin, coachId)
      if (ok) createdAny = true
    } catch (e) {
      console.error('[trial-demo-pack] studio public', e instanceof Error ? e.message : e)
    }

    // Conversations DM (coach session pour ensure_dm_thread RPC)
    for (const person of DEMO_PEOPLE) {
      const clientId = clientByKey.get(person.key)
      const clientUserId = userIdByKey.get(person.key)
      const script = DM_SCRIPTS[person.key]
      if (!clientId || !clientUserId || !script) continue
      try {
        const threadId = await ensureDmThreadId(supabase, clientId)
        await seedThreadMessages(admin, {
          threadId,
          coachId,
          lines: script.map((l) => ({
            senderId: l.from === 'coach' ? coachId : clientUserId,
            body: l.body,
            hoursAgo: l.hoursAgo,
          })),
        })
        createdAny = true
      } catch {
        /* non-bloquant */
      }
    }

    // Chat de groupe
    if (groupId) {
      try {
        await admin
          .from('client_groups')
          .update({
            description: 'Groupe d’exemple pendant l’essai.',
            chat_enabled: true,
          } as never)
          .eq('id', groupId)
        const groupThreadId = await ensureGroupThreadId(supabase, groupId)
        const lines = GROUP_SCRIPT.map((l) => {
          const senderId =
            l.who === 'coach' ? coachId : userIdByKey.get(l.who) ?? coachId
          return { senderId, body: l.body, hoursAgo: l.hoursAgo }
        })
        await seedThreadMessages(admin, { threadId: groupThreadId, coachId, lines })
        createdAny = true
      } catch {
        /* non-bloquant */
      }
    }

    // Seed messages → trigger notifs chat : on les marque lues (cloche ≠ Chat).
    await admin
      .from('notifications')
      .update({ read_at: new Date().toISOString() } as never)
      .eq('user_id', coachId)
      .eq('type', 'chat_message')
      .is('read_at', null)

    return { seeded: createdAny }
  } catch (e) {
    console.error('[trial-demo-pack]', coachId, e)
    return { seeded: false, error: e instanceof Error ? e.message : 'Seed démo impossible' }
  } finally {
    seedingDemoPack.delete(coachId)
  }
}

/** Soft-delete pack démo (appelé à l’activation abo). */
export async function deleteTrialDemoPack(
  supabase: Db,
  coachId: string,
): Promise<{ ok: true; deleted: number } | { ok: false; error: string }> {
  const admin = createServiceRoleClient() ?? supabase
  const now = new Date().toISOString()
  const { data: demos, error } = await admin
    .from('clients')
    .select('id, user_id')
    .eq('coach_id', coachId)
    .eq('is_demo', true)
    .is('deleted_at', null)
  if (error) return { ok: false, error: error.message }
  const ids = (demos ?? []).map((d) => (d as { id: string }).id)
  if (!ids.length) return { ok: true, deleted: 0 }

  const { error: upErr } = await admin
    .from('clients')
    .update({ deleted_at: now, updated_at: now } as never)
    .eq('coach_id', coachId)
    .eq('is_demo', true)
    .is('deleted_at', null)
  if (upErr) return { ok: false, error: upErr.message }

  const { data: plans } = await admin
    .from('client_fitness_plans')
    .select('id, source_program_id')
    .eq('coach_id', coachId)
    .in('client_id', ids)
  for (const p of plans ?? []) {
    const plan = p as { id: string; source_program_id: string | null }
    await admin
      .from('client_fitness_plans')
      .update({ status: 'done', updated_at: now } as never)
      .eq('id', plan.id)
    if (plan.source_program_id) {
      await admin
        .from('programs')
        .update({ deleted_at: now, updated_at: now } as never)
        .eq('id', plan.source_program_id)
        .eq('coach_id', coachId)
    }
  }

  const { data: groups } = await admin
    .from('client_groups')
    .select('id')
    .eq('coach_id', coachId)
    .eq('name', DEMO_GROUP_NAME)
  for (const g of groups ?? []) {
    const gid = (g as { id: string }).id
    await admin.from('client_group_members').delete().eq('group_id', gid)
    await admin.from('client_groups').delete().eq('id', gid)
  }

  // Templates Krid démo (titres exacts + ancien suffixe (démo))
  await admin
    .from('programs')
    .update({ deleted_at: now, updated_at: now } as never)
    .eq('coach_id', coachId)
    .eq('source_kind', 'krid')
    .ilike('title', '%(démo)%')
    .is('deleted_at', null)

  await admin
    .from('programs')
    .update({ deleted_at: now, updated_at: now } as never)
    .eq('coach_id', coachId)
    .eq('source_kind', 'krid')
    .eq('is_template', true)
    .in('title', DEMO_PROGRAM_TITLES)
    .is('deleted_at', null)

  // Prestations démo
  const { data: demoPrestas } = await admin
    .from('prestations')
    .select('id')
    .eq('coach_id', coachId)
    .in('name', DEMO_PRESTA_NAMES)
    .is('deleted_at', null)
  const prestaIds = (demoPrestas ?? []).map((p) => (p as { id: string }).id)
  if (prestaIds.length) {
    await admin
      .from('client_grants')
      .update({ status: 'ended' } as never)
      .eq('coach_id', coachId)
      .in('prestation_id', prestaIds)
    await admin
      .from('prestations')
      .update({ deleted_at: now, updated_at: now } as never)
      .eq('coach_id', coachId)
      .in('id', prestaIds)
  }

  // Drives homonymes
  await admin
    .from('drive_folders')
    .update({ deleted_at: now, updated_at: now } as never)
    .eq('coach_id', coachId)
    .in('name', DEMO_PROGRAM_TITLES)
    .is('parent_id', null)
    .is('deleted_at', null)

  // Bilans des clients démo
  await admin
    .from('bilan_instances')
    .delete()
    .eq('coach_id', coachId)
    .in('client_id', ids)

  return { ok: true, deleted: ids.length }
}
