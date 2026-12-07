import type { SupabaseClient } from '@supabase/supabase-js'

import { isPromoSubscription } from '../tenancy/coachEntitlement'
import { isTrialExpired } from '../tenancy/ensureCoachTrial'
import type { Database } from '../supabase/database.types'
import { createServiceRoleClient } from '../supabase/serviceRole'

type Client = SupabaseClient<Database>

export type AdminOfferSlice = {
  id: string
  name: string
  count: number
}

export type AdminOpsStats = {
  coachesTotal: number
  coachesActive7d: number
  coachesActive24h: number
  clientsTotal: number
  kridExercises: number
  kridBlocks: number
  kridSessions: number
  kridPrograms: number
  offerSlices: AdminOfferSlice[]
  trialCount: number
  promoKrid86: number
  activePaid: number
  expiredTrial: number
}

type SubRow = {
  coach_id: string
  plan_tier: string
  status: string
  trial_ends_at: string | null
  stripe_subscription_id: string | null
  created_at: string
}

export async function loadAdminOpsStats(supabase: Client): Promise<AdminOpsStats> {
  const now = Date.now()
  const ago7Ms = now - 7 * 24 * 60 * 60 * 1000
  const ago24Ms = now - 24 * 60 * 60 * 1000

  const [
    coachesRes,
    clientsRes,
    exosRes,
    blocksRes,
    sessionsRes,
    programsRes,
    subsRes,
  ] = await Promise.all([
    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'coach')
      .is('deleted_at', null),
    supabase.from('clients').select('id', { count: 'exact', head: true }).is('deleted_at', null),
    supabase
      .from('exercise_library')
      .select('id', { count: 'exact', head: true })
      .is('coach_id', null)
      .eq('status', 'published'),
    supabase
      .from('block_library')
      .select('id', { count: 'exact', head: true })
      .is('coach_id', null)
      .eq('status', 'published'),
    supabase
      .from('session_library')
      .select('id', { count: 'exact', head: true })
      .is('coach_id', null)
      .eq('status', 'published'),
    supabase
      .from('programs')
      .select('id', { count: 'exact', head: true })
      .eq('is_trainly_catalog', true)
      .eq('catalog_status', 'published'),
    supabase
      .from('coach_subscriptions')
      .select('coach_id, plan_tier, status, trial_ends_at, stripe_subscription_id, created_at')
      .order('created_at', { ascending: false }),
  ])

  let kridPrograms = programsRes.count ?? 0
  if (programsRes.error) {
    const fallback = await supabase
      .from('programs')
      .select('id', { count: 'exact', head: true })
      .eq('is_trainly_catalog', true)
    kridPrograms = fallback.count ?? 0
  }

  const latestByCoach = new Map<string, SubRow>()
  for (const row of (subsRes.data ?? []) as SubRow[]) {
    if (!latestByCoach.has(row.coach_id)) latestByCoach.set(row.coach_id, row)
  }

  const buckets: Record<string, number> = {
    trial: 0,
    krid86: 0,
    starter: 0,
    business: 0,
    scale: 0,
    expired_trial: 0,
  }

  let trialCount = 0
  let promoKrid86 = 0
  let activePaid = 0
  let expiredTrial = 0

  for (const sub of latestByCoach.values()) {
    const status = (sub.status || '').toLowerCase()
    const tier = (sub.plan_tier || '').toLowerCase()
    const promo = isPromoSubscription(sub as never)
    const expired = isTrialExpired(sub as never)

    if (promo) {
      buckets.krid86 += 1
      promoKrid86 += 1
      if (status === 'active') activePaid += 1
      continue
    }
    if (status === 'trial' && !expired) {
      buckets.trial += 1
      trialCount += 1
      continue
    }
    if (status === 'expired_trial' || (status === 'trial' && expired)) {
      buckets.expired_trial += 1
      expiredTrial += 1
      continue
    }
    if (status === 'active' || status === 'past_due') {
      activePaid += 1
      if (tier === 'starter' || tier === 'business' || tier === 'scale') buckets[tier] += 1
    }
  }

  const offerSlices: AdminOfferSlice[] = [
    { id: 'trial', name: 'Essai', count: buckets.trial },
    { id: 'krid86', name: 'KRID86', count: buckets.krid86 },
    { id: 'starter', name: 'Starter', count: buckets.starter },
    { id: 'business', name: 'Business', count: buckets.business },
    { id: 'scale', name: 'Scale', count: buckets.scale },
    { id: 'expired_trial', name: 'Essai expiré', count: buckets.expired_trial },
  ].filter((s) => s.count > 0)

  let coachesActive7d = 0
  let coachesActive24h = 0
  const admin = createServiceRoleClient()
  if (admin) {
    try {
      const { data: coaches } = await supabase
        .from('profiles')
        .select('id')
        .eq('role', 'coach')
        .is('deleted_at', null)
      const coachSet = new Set((coaches ?? []).map((c) => c.id))
      let page = 1
      const perPage = 200
      while (page <= 10) {
        const { data, error } = await admin.auth.admin.listUsers({ page, perPage })
        if (error || !data?.users?.length) break
        for (const u of data.users) {
          if (!coachSet.has(u.id) || !u.last_sign_in_at) continue
          const t = new Date(u.last_sign_in_at).getTime()
          if (t >= ago7Ms) coachesActive7d += 1
          if (t >= ago24Ms) coachesActive24h += 1
        }
        if (data.users.length < perPage) break
        page += 1
      }
    } catch {
      // KPI connexions best-effort
    }
  }

  return {
    coachesTotal: coachesRes.count ?? 0,
    coachesActive7d,
    coachesActive24h,
    clientsTotal: clientsRes.count ?? 0,
    kridExercises: exosRes.count ?? 0,
    kridBlocks: blocksRes.count ?? 0,
    kridSessions: sessionsRes.count ?? 0,
    kridPrograms,
    offerSlices,
    trialCount,
    promoKrid86,
    activePaid,
    expiredTrial,
  }
}
