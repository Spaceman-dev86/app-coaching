import { normalizeBgStyle, normalizeThemeMode } from '../coach/clientBrandTheme'
import type { ClientLoginBranding } from './loginPath'
import { createClient } from '../supabase/server'

export type { ClientLoginBranding }

export async function loadLoginBranding(slug: string): Promise<ClientLoginBranding | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('coach_branding')
    .select(
      'slug, app_name, logo_url, pwa_icon_url, primary_color, secondary_color, theme_mode, bg_style',
    )
    .eq('slug', slug)
    .maybeSingle()

  if (!data?.slug) return null

  const logo = data.pwa_icon_url?.trim() || data.logo_url?.trim() || null

  return {
    slug: data.slug,
    appName: data.app_name?.trim() || 'Mon coach',
    logoUrl: logo,
    primaryColor: data.primary_color?.trim() || '#341c44',
    secondaryColor: data.secondary_color?.trim() || null,
    themeMode: normalizeThemeMode(data.theme_mode),
    bgStyle: normalizeBgStyle(data.bg_style),
  }
}
