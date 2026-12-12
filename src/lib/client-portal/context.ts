import { redirect } from 'next/navigation'
import type { User } from '@supabase/supabase-js'

import { hasPasswordSet, userMetadataPasswordSet } from '../auth/password'
import type { createClient } from '../supabase/server'
import { createServiceRoleClient } from '../supabase/serviceRole'
import { tryClaimClientForCoach, tryClaimClientRowsByEmail } from './claimClient'
import { clientNeedsOnboarding } from './onboarding'
import { clientPortalLoginPath } from './loginPath'
import { pickClientCoachIdForAuthUser, pickClientForAuthUser } from './pickClientForAuth'
import {
  normalizeBgStyle,
  normalizeThemeMode,
  resolveClientBrandColors,
  type ClientBgStyle,
  type ClientThemeMode,
} from '../coach/clientBrandTheme'
import { parseModules, type PrestationModuleId } from '../prestations/modules'

type Supabase = Awaited<ReturnType<typeof createClient>>

export type ClientPortalContext = {
  slug: string
  appName: string
  primaryColor: string
  secondaryColor: string
  themeMode: ClientThemeMode
  bgStyle: ClientBgStyle
  logoUrl: string | null
  /** Photo visage coach (`coach_public_profile.photo_url`) — nav + messages. */
  coachPhotoUrl: string | null
  /** Pour sync live (poll / refresh si le coach change mon-app). */
  brandingUpdatedAt: string | null
  coachId: string
  /** Modules unionnés des grants actifs. */
  modules: string[]
  client: {
    id: string
    email: string
    first_name: string | null
    last_name: string | null
    phone: string | null
    status: string
    onboarding_completed_at: string | null
    avatar_url: string | null
  }
}

/** Props shell portail (branding white-label). */
export function portalShellProps(ctx: ClientPortalContext) {
  return {
    slug: ctx.slug,
    appName: ctx.appName,
    primaryColor: ctx.primaryColor,
    secondaryColor: ctx.secondaryColor,
    themeMode: ctx.themeMode,
    bgStyle: ctx.bgStyle,
    logoUrl: ctx.logoUrl,
    brandingUpdatedAt: ctx.brandingUpdatedAt,
    clientAvatarUrl: ctx.client.avatar_url,
    coachAvatarUrl: ctx.coachPhotoUrl,
  }
}

export function hasPortalModule(ctx: ClientPortalContext, moduleId: PrestationModuleId | string) {
  return ctx.modules.includes(moduleId)
}

/** Redirige vers Accueil si le module n’est pas dans un grant actif. */
export function requirePortalModule(ctx: ClientPortalContext, moduleId: PrestationModuleId | string) {
  if (!hasPortalModule(ctx, moduleId)) {
    redirect(`/c/${ctx.slug}/home?module=locked`)
  }
}

/** Résout /c/[slug]/home pour un user client lié. */
export async function resolveClientPortalHome(
  supabase: Supabase,
  userId: string
): Promise<string | null> {
  let client = await pickClientCoachIdForAuthUser(supabase, userId)

  if (!client) {
    await tryClaimClientRowsByEmail(supabase)
    client = await pickClientCoachIdForAuthUser(supabase, userId)
  }

  if (!client) return null

  const { data: branding } = await supabase
    .from('coach_branding')
    .select('slug')
    .eq('coach_id', client.coach_id)
    .maybeSingle()

  if (!branding?.slug) {
    const admin = createServiceRoleClient()
    if (admin) {
      const { data } = await admin
        .from('coach_branding')
        .select('slug')
        .eq('coach_id', client.coach_id)
        .maybeSingle()
      return data?.slug ? `/c/${data.slug}/home` : null
    }
    return null
  }

  return `/c/${branding.slug}/home`
}

/** Session déjà résolue : les taps suivants évitent de relire marque + fiche. */
const PORTAL_CACHE_TTL_MS = 20_000
const portalCache = new Map<string, { at: number; ctx: ClientPortalContext }>()

function readPortalCache(userId: string, slug: string): ClientPortalContext | null {
  const hit = portalCache.get(`${userId}:${slug}`)
  if (!hit) return null
  if (Date.now() - hit.at > PORTAL_CACHE_TTL_MS) {
    portalCache.delete(`${userId}:${slug}`)
    return null
  }
  return hit.ctx
}

function writePortalCache(userId: string, ctx: ClientPortalContext) {
  portalCache.set(`${userId}:${ctx.slug}`, { at: Date.now(), ctx })
}

/** true si le compte client n’a pas encore choisi de mot de passe. */
async function clientPasswordMissing(
  supabase: Supabase,
  user: User | null | undefined,
): Promise<boolean> {
  let resolved = user
  if (resolved === undefined) {
    const { data } = await supabase.auth.getUser()
    resolved = data.user
  }
  if (!resolved) return false
  if (userMetadataPasswordSet(resolved)) return false
  return !(await hasPasswordSet(supabase, resolved))
}

export async function requireClientPortal(
  supabase: Supabase,
  slug: string,
  userId: string | undefined,
  opts?: { skipOnboardingGate?: boolean; skipPasswordGate?: boolean; user?: User | null }
): Promise<ClientPortalContext> {
  if (!userId) {
    redirect(clientPortalLoginPath(slug, `/c/${slug}/home`))
  }

  const cached = readPortalCache(userId, slug)
  if (cached) return cached

  const [{ data: branding }, { data: profile }] = await Promise.all([
    supabase
      .from('coach_branding')
      .select(
        'coach_id, slug, app_name, primary_color, secondary_color, theme_mode, bg_style, logo_url, updated_at'
      )
      .eq('slug', slug)
      .maybeSingle(),
    supabase.from('profiles').select('role, email').eq('id', userId).maybeSingle(),
  ])

  if (!branding) {
    redirect('/')
  }

  if (profile?.role === 'coach' || profile?.role === 'admin' || profile?.role === 'platform_admin') {
    redirect(clientPortalLoginPath(slug, `/c/${slug}/home`, 'coach_session'))
  }

  const authEmail = profile?.email ?? null
  let client = await pickClientForAuthUser(supabase, userId, branding.coach_id, authEmail)

  if (!client) {
    const claimed = await tryClaimClientForCoach(supabase, branding.coach_id)
    if (claimed) {
      client = await pickClientForAuthUser(supabase, userId, branding.coach_id, authEmail)
    }
  }

  if (!client) {
    await tryClaimClientRowsByEmail(supabase)
    client = await pickClientForAuthUser(supabase, userId, branding.coach_id, authEmail)
  }

  if (!client) {
    redirect(`/c/${slug}/showroom?error=not_your_coach`)
  }

  const [{ data: grants }, { data: publicProfile }, passwordMissing] = await Promise.all([
    supabase
      .from('client_grants')
      .select('modules')
      .eq('client_id', client.id)
      .eq('coach_id', branding.coach_id)
      .eq('status', 'active'),
    supabase
      .from('coach_public_profile')
      .select('photo_url')
      .eq('coach_id', branding.coach_id)
      .maybeSingle(),
    opts?.skipPasswordGate
      ? Promise.resolve(false)
      : clientPasswordMissing(supabase, opts && 'user' in opts ? opts.user ?? null : undefined),
  ])

  const modules = Array.from(
    new Set((grants ?? []).flatMap((g) => parseModules(g.modules)))
  )

  const ctx = buildPortalContext(
    branding,
    client,
    modules,
    publicProfile?.photo_url?.trim() || null
  )

  if (passwordMissing) {
    const next = encodeURIComponent(`/c/${slug}/home`)
    redirect(`/auth/update-password?mode=set&next=${next}`)
  }

  if (!opts?.skipOnboardingGate) {
    const needs = await clientNeedsOnboarding(supabase, {
      coachId: branding.coach_id,
      clientId: client.id,
      onboardingCompletedAt: client.onboarding_completed_at ?? null,
    })
    if (needs) {
      redirect(`/c/${slug}/onboarding`)
    }
  }

  writePortalCache(userId, ctx)
  return ctx
}

function buildPortalContext(
  branding: {
    coach_id: string
    slug: string
    app_name: string | null
    primary_color: string | null
    secondary_color?: string | null
    theme_mode?: string | null
    bg_style?: string | null
    logo_url?: string | null
    updated_at?: string | null
  },
  client: {
    id: string
    email: string
    first_name: string | null
    last_name: string | null
    phone: string | null
    status: string
    onboarding_completed_at?: string | null
    avatar_url?: string | null
  },
  modules: string[],
  coachPhotoUrl: string | null = null
): ClientPortalContext {
  const colors = resolveClientBrandColors({
    primaryColor: branding.primary_color,
    secondaryColor: branding.secondary_color,
  })
  return {
    slug: branding.slug,
    appName: branding.app_name?.trim() || 'Mon coach',
    primaryColor: colors.primary,
    secondaryColor: colors.secondary,
    themeMode: normalizeThemeMode(branding.theme_mode),
    bgStyle: normalizeBgStyle(branding.bg_style),
    logoUrl: branding.logo_url?.trim() || null,
    coachPhotoUrl,
    brandingUpdatedAt: branding.updated_at?.trim() || null,
    coachId: branding.coach_id,
    modules,
    client: {
      id: client.id,
      email: client.email,
      first_name: client.first_name,
      last_name: client.last_name,
      phone: client.phone,
      status: client.status,
      onboarding_completed_at: client.onboarding_completed_at ?? null,
      avatar_url: client.avatar_url?.trim() || null,
    },
  }
}
