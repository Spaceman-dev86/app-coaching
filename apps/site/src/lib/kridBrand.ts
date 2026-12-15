/** Logos Krid (bucket public `home_page`). */

function publicBase() {
  const raw = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '')
  return raw ? `${raw}/storage/v1/object/public` : ''
}

export function kridLogoSiteUrl() {
  const base = publicBase()
  if (!base) return null
  return `${base}/home_page/${encodeURIComponent('Logo')}/${encodeURIComponent('logo site.png')}`
}

/** Mark blanc, posé dans la pastille dégradé (favicon + vignette header). */
export function kridLogoMarkBlancUrl() {
  const base = publicBase()
  if (!base) return null
  return `${base}/home_page/${encodeURIComponent('Logo')}/${encodeURIComponent('miniature-krid-blanc.png')}`
}
