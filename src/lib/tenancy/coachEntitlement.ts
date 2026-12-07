import type { SupabaseClient } from '@supabase/supabase-js'

import { isPlatformAdmin } from '../auth/roles'
import type { Database } from '../supabase/database.types'
import type { CoachSubscriptionRow } from './ensureCoachTrial'
import { isTrialExpired } from './ensureCoachTrial'

type Client = SupabaseClient<Database>

export const COACH_PROMO_CODE_DEFAULT = 'KRID86'
export const PROMO_SUBSCRIPTION_PREFIX = 'promo_'

/** Mode billing : simulation par défaut (local / sans Stripe). */
export function isCoachBillingSimulation(): boolean {
  const mode = (process.env.COACH_BILLING_MODE || 'simulation').trim().toLowerCase()
  return mode === 'simulation' || mode === 'sim' || mode === ''
}

export function normalizedCoachPromoCodes(): string[] {
  const raw = process.env.COACH_PROMO_CODES || COACH_PROMO_CODE_DEFAULT
  return raw
    .split(/[,;\s]+/)
    .map((c) => c.trim().toUpperCase())
    .filter(Boolean)
}

export function isAllowedCoachPromoCode(code: string): boolean {
  const normalized = code.trim().toUpperCase()
  if (!normalized) return false
  return normalizedCoachPromoCodes().includes(normalized)
}

export function isPromoSubscription(sub: CoachSubscriptionRow | null | undefined): boolean {
  const id = sub?.stripe_subscription_id ?? ''
  return id.startsWith(PROMO_SUBSCRIPTION_PREFIX)
}

export function promoCodeFromSubscription(sub: CoachSubscriptionRow | null | undefined): string | null {
  const id = sub?.stripe_subscription_id ?? ''
  if (!id.startsWith(PROMO_SUBSCRIPTION_PREFIX)) return null
  return id.slice(PROMO_SUBSCRIPTION_PREFIX.length).toUpperCase() || null
}

/**
 * Accès métier complet.
 * Pas de ligne = OK (1ʳᵉ entrée : ensureCoachTrial créera l’essai).
 */
export function hasCoachFullAccess(sub: CoachSubscriptionRow | null | undefined): boolean {
  if (!sub) return true
  const status = (sub.status || '').toLowerCase()
  if (status === 'active' || status === 'past_due') return true
  if (status === 'trial' && !isTrialExpired(sub)) return true
  return false
}

export function shouldBypassCoachPaywall(role: string | null | undefined): boolean {
  return isPlatformAdmin(role)
}

/** Chemins coach accessibles sans abo (paywall). */
export function isCoachPaywallExemptPath(pathname: string): boolean {
  if (pathname === '/settings') return true
  if (pathname === '/settings/billing' || pathname.startsWith('/settings/billing/')) return true
  if (pathname === '/settings/support' || pathname.startsWith('/settings/support/')) return true
  return false
}

/** Best-effort : status trial + date passée → expired_trial (service role recommandé). */
export async function markExpiredTrials(
  supabase: Client,
  coachId?: string,
): Promise<{ updated: number; error?: string }> {
  const nowIso = new Date().toISOString()
  let q = supabase
    .from('coach_subscriptions')
    .update({ status: 'expired_trial', updated_at: nowIso })
    .eq('status', 'trial')
    .lt('trial_ends_at', nowIso)

  if (coachId) q = q.eq('coach_id', coachId)

  const { data, error } = await q.select('id')
  if (error) return { updated: 0, error: error.message }
  return { updated: data?.length ?? 0 }
}

export async function loadCoachSubscription(
  supabase: Client,
  coachId: string,
): Promise<CoachSubscriptionRow | null> {
  const { data } = await supabase
    .from('coach_subscriptions')
    .select('*')
    .eq('coach_id', coachId)
    .in('status', ['trial', 'active', 'past_due', 'expired_trial', 'canceled'])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  return data ?? null
}
