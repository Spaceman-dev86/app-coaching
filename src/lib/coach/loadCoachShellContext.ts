import { after } from 'next/server'
import { cache } from 'react'

import {
  ensureCoachTrial,
  isTrialExpired,
  trialDaysRemaining,
  type CoachBrandingRow,
  type CoachSubscriptionRow,
} from '../tenancy/ensureCoachTrial'
import { markExpiredTrials } from '../tenancy/coachEntitlement'
import { ensureDefaultBilanMensuel } from '../bilans/defaultBilanMensuel'
import { ensureTrialDemoPack, shouldShowDemoClients } from './ensureTrialDemoPack'
import { countCoachUnreadSav } from '../admin/savUnread'
import { countCoachChatUnread } from '../chat/chat'
import { createClient } from '../supabase/server'
import { createServiceRoleClient } from '../supabase/serviceRole'

/**
 * Shell coach (branding + compteurs). `cache()` = 1 seul fetch par requête RSC
 * (layout + page qui appellent tous les deux).
 */
export const loadCoachShellContext = cache(async function loadCoachShellContext(
  userId: string,
  opts?: { light?: boolean }
): Promise<{
  branding: CoachBrandingRow | null
  subscription: CoachSubscriptionRow | null
  trialLabel: string | null
  trialError?: string
  trialCreated: boolean
  savUnread: number
  chatUnread: number
  notifUnread: number
  /**
   * Deep-link cloche — jamais /chat (badge Chat dédié).
   * Priorité : payload.href non-chat · types métier · fallback /home.
   */
  notifHref: string
}> {
  const supabase = await createClient()
  const light = Boolean(opts?.light)

  let subscription: CoachSubscriptionRow | null = null
  let created = false
  let error: string | undefined
  let branding: CoachBrandingRow | null = null
  let savUnread = 0
  let chatUnread = 0
  let notifUnread = 0
  let notifHref = '/home'

  try {
    const trial = await ensureCoachTrial(supabase, userId)
    subscription = trial.subscription
    created = trial.created
    error = trial.error

    if (subscription && isTrialExpired(subscription) && subscription.status === 'trial') {
      const admin = createServiceRoleClient()
      if (admin) {
        await markExpiredTrials(admin, userId)
        const { data: refreshed } = await supabase
          .from('coach_subscriptions')
          .select('*')
          .eq('coach_id', userId)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()
        if (refreshed) subscription = refreshed
        else subscription = { ...subscription, status: 'expired_trial' }
      }
    }

    // Pack démo essai — hors chemin critique (évite timeout / soft-delete des forks).
    if (shouldShowDemoClients(subscription)) {
      const subSnapshot = subscription
      after(() => {
        void ensureTrialDemoPack(supabase, userId, subSnapshot).then((r) => {
          if (r.error) console.error('[trial-demo-pack]', userId, r.error)
        })
      })
    }

    // Template bilan mensuel par défaut (tous les coachs).
    try {
      await ensureDefaultBilanMensuel(supabase, userId)
    } catch {
      // ignore
    }
  } catch {
    // ignore
  }

  try {
    const { data } = await supabase
      .from('coach_branding')
      .select('*')
      .eq('coach_id', userId)
      .maybeSingle()
    branding = (data as CoachBrandingRow | null) ?? null
  } catch {
    // ignore
  }

  // Compteurs : best-effort, jamais bloquant. Mode light = skip chat count (déjà dans inbox).
  try {
    const tasks: Promise<void>[] = [
      countCoachUnreadSav(supabase, userId)
        .then((n) => {
          savUnread = n
        })
        .catch(() => {}),
    ]
    if (!light) {
      tasks.push(
        countCoachChatUnread(supabase, userId, userId)
          .then((n) => {
            chatUnread = n
          })
          .catch(() => {})
      )
    }
    await Promise.all(tasks)
  } catch {
    // ignore
  }

  try {
    // Badge cloche = hors chat (le nav Chat a déjà son compteur unread).
    const { count } = await supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .is('read_at', null)
      .neq('type', 'chat_message')
    notifUnread = count ?? 0
  } catch {
    // ignore
  }

  try {
    const { data: latestNotif } = await supabase
      .from('notifications')
      .select('type, payload')
      .eq('user_id', userId)
      .is('read_at', null)
      .neq('type', 'chat_message')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (latestNotif) {
      const payload = (latestNotif.payload ?? {}) as { href?: string }
      const href =
        typeof payload.href === 'string' && payload.href.startsWith('/')
          ? payload.href
          : null
      // Jamais renvoyer vers le chat via la cloche
      if (href && !href.startsWith('/chat')) {
        notifHref = href
      } else if (latestNotif.type === 'showroom_interest') {
        notifHref = '/profile/liens'
      } else if (
        latestNotif.type === 'bilan_submitted' ||
        latestNotif.type === 'bilan'
      ) {
        notifHref = '/clients/bilans'
      } else if (
        latestNotif.type === 'rdv' ||
        latestNotif.type === 'calendar' ||
        latestNotif.type === 'appointment'
      ) {
        notifHref = '/calendar'
      } else {
        notifHref = '/home'
      }
    }
  } catch {
    // ignore
  }

  const days = trialDaysRemaining(subscription)
  const expired = isTrialExpired(subscription)
  const trialLabel =
    subscription?.status === 'active'
      ? 'Plan actif'
      : expired
        ? 'Essai expiré'
        : days != null
          ? `Essai · ${days} j restants`
          : subscription
            ? `Statut · ${subscription.status}`
            : null

  return {
    branding,
    subscription,
    trialLabel,
    trialError: error,
    trialCreated: created,
    savUnread,
    chatUnread,
    notifUnread,
    notifHref,
  }
})
