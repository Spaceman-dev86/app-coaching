'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { requireCoachAppUser } from '@/src/lib/auth/requireCoachAppUser'
import { deleteTrialDemoPack } from '@/src/lib/coach/ensureTrialDemoPack'
import {
  isAllowedCoachPromoCode,
  isCoachBillingSimulation,
  PROMO_SUBSCRIPTION_PREFIX,
} from '@/src/lib/tenancy/coachEntitlement'
import { createServiceRoleClient } from '@/src/lib/supabase/serviceRole'

type PaidTier = 'starter' | 'business' | 'scale'
const PAID_TIERS: PaidTier[] = ['starter', 'business', 'scale']

function addDays(from: Date, days: number) {
  const d = new Date(from)
  d.setUTCDate(d.getUTCDate() + days)
  return d
}

function checkoutPath(planTier: string, error?: string) {
  const params = new URLSearchParams()
  params.set('plan', planTier)
  if (error) params.set('error', error)
  return `/settings/billing/checkout?${params.toString()}`
}

async function upsertActiveSubscription(input: {
  coachId: string
  planTier: PaidTier
  stripeSubscriptionId: string
  periodDays: number
}) {
  const admin = createServiceRoleClient()
  if (!admin) {
    return { ok: false as const, error: 'Service indisponible. Réessaie dans un instant.' }
  }

  const now = new Date()
  const periodEnd = addDays(now, input.periodDays).toISOString()

  const { data: existing } = await admin
    .from('coach_subscriptions')
    .select('id')
    .eq('coach_id', input.coachId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  const payload = {
    coach_id: input.coachId,
    plan_tier: input.planTier,
    status: 'active' as const,
    current_period_end: periodEnd,
    stripe_subscription_id: input.stripeSubscriptionId,
    updated_at: now.toISOString(),
  }

  if (existing?.id) {
    const { error } = await admin.from('coach_subscriptions').update(payload).eq('id', existing.id)
    if (error) return { ok: false as const, error: error.message }
  } else {
    const { error } = await admin.from('coach_subscriptions').insert({
      ...payload,
      trial_started_at: null,
      trial_ends_at: null,
    })
    if (error) return { ok: false as const, error: error.message }
  }

  // Pack démo essai : suppression auto dès l’abo actif
  try {
    await deleteTrialDemoPack(admin as never, input.coachId)
  } catch {
    // non-bloquant
  }

  return { ok: true as const }
}

/** Early access : un code valide ouvre les 3 plans (status active). */
export async function applyCoachPromoAction(formData: FormData) {
  const tierRaw = String(formData.get('planTier') ?? 'business').trim().toLowerCase()
  const planHint = PAID_TIERS.includes(tierRaw as PaidTier) ? tierRaw : 'business'

  if (!isCoachBillingSimulation()) {
    redirect(checkoutPath(planHint, 'Activation indisponible pour le moment.'))
  }

  const { userId } = await requireCoachAppUser()
  const code = String(formData.get('code') ?? '').trim()
  if (!isAllowedCoachPromoCode(code)) {
    redirect(checkoutPath(planHint, 'Code invalide.'))
  }

  const normalized = code.trim().toUpperCase()
  const result = await upsertActiveSubscription({
    coachId: userId,
    planTier: 'business',
    stripeSubscriptionId: `${PROMO_SUBSCRIPTION_PREFIX}${normalized}`,
    periodDays: 3650,
  })

  if (!result.ok) {
    redirect(checkoutPath(planHint, result.error))
  }

  revalidatePath('/settings/billing')
  revalidatePath('/home')
  redirect('/settings/billing?ok=promo')
}
