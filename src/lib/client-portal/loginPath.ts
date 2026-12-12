import type { ClientBgStyle, ClientThemeMode } from '../coach/clientBrandTheme'

export type ClientLoginBranding = {
  slug: string
  appName: string
  logoUrl: string | null
  primaryColor: string
  secondaryColor: string | null
  themeMode: ClientThemeMode
  bgStyle: ClientBgStyle
}

/** Connexion client dans le scope PWA `/c/{slug}/` (iOS quitte l’app si on sort du scope). */
export function clientPortalLoginPath(
  slug: string,
  nextPath?: string | null,
  error?: string | null,
) {
  const q = new URLSearchParams()
  if (nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//')) {
    q.set('redirectTo', nextPath)
  }
  if (error) q.set('error', error)
  const s = q.toString()
  return `/c/${encodeURIComponent(slug)}/login${s ? `?${s}` : ''}`
}

export function slugFromPortalPath(path: string | null | undefined): string | null {
  if (!path || !path.startsWith('/c/')) return null
  const slug = path.slice(3).split(/[/?#]/)[0]
  if (!slug || slug.includes('..')) return null
  try {
    return decodeURIComponent(slug)
  } catch {
    return null
  }
}
