import type { Metadata } from 'next'

import { PortalDocumentTheme } from '../../../components/client-portal/PortalDocumentTheme'
import { normalizeThemeMode } from '../../../lib/coach/clientBrandTheme'
import { createClient } from '../../../lib/supabase/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0

type Props = {
  children: React.ReactNode
  params: Promise<{ slug: string }> | { slug: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await Promise.resolve(params)
  const supabase = await createClient()
  const { data: branding } = await supabase
    .from('coach_branding')
    .select('app_name, primary_color, updated_at')
    .eq('slug', slug)
    .maybeSingle()

  const name = branding?.app_name?.trim() || 'Mon coach'
  const color = branding?.primary_color?.trim() || '#341c44'
  const v = branding?.updated_at ? encodeURIComponent(branding.updated_at) : '1'
  const withV = (url: string) => `${url}${url.includes('?') ? '&' : '?'}v=${v}`
  const icon = `/c/${slug}/apple-touch-icon`

  return {
    title: name,
    applicationName: name,
    manifest: withV(`/c/${slug}/manifest`),
    themeColor: color,
    appleWebApp: {
      capable: true,
      title: name,
      /** Pas de bandeau Safari une fois ajouté à l’écran d’accueil. */
      statusBarStyle: 'black-translucent',
    },
    other: {
      'mobile-web-app-capable': 'yes',
    },
    icons: {
      icon: [{ url: icon, type: 'image/png', sizes: '512x512' }],
      apple: [{ url: icon, type: 'image/png', sizes: '180x180' }],
    },
  }
}

export default async function CoachSlugLayout({ children, params }: Props) {
  const { slug } = await Promise.resolve(params)
  const supabase = await createClient()
  const { data: branding } = await supabase
    .from('coach_branding')
    .select('theme_mode')
    .eq('slug', slug)
    .maybeSingle()

  return (
    <>
      <PortalDocumentTheme theme={normalizeThemeMode(branding?.theme_mode)} />
      {children}
    </>
  )
}
