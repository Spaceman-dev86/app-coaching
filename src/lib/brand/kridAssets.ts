/** Assets marque Krid (bucket public Supabase `home_page` / `Avatar`). */

function supabasePublicBase() {
  const raw = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '')
  return raw ? `${raw}/storage/v1/object/public` : ''
}

/** Favicon / icône claire (fond transparent ou clair). */
export function kridLogoAppUrl() {
  const base = supabasePublicBase()
  if (!base) return null
  return `${base}/home_page/${encodeURIComponent('Logo')}/${encodeURIComponent('logo app.png')}`
}

/** Mark app : logo blanc, posé dans la pastille dégradé. */
export function kridLogoMarkBlancUrl() {
  const base = supabasePublicBase()
  if (!base) return null
  return `${base}/home_page/${encodeURIComponent('Logo')}/${encodeURIComponent('miniature-krid-blanc.png')}`
}

/** @deprecated Utiliser `kridLogoMarkBlancUrl`. */
export function kridLogoAppNoirUrl() {
  return kridLogoMarkBlancUrl()
}

export function kridLogoSiteUrl() {
  const base = supabasePublicBase()
  if (!base) return null
  return `${base}/home_page/${encodeURIComponent('Logo')}/${encodeURIComponent('logo site.png')}`
}

/** Logo fitness (bleu navy) — branding démo « Studio KRID ». */
export function kridLogoFitnessUrl() {
  const base = supabasePublicBase()
  if (!base) return null
  return `${base}/home_page/${encodeURIComponent('Logo')}/${encodeURIComponent('Logo fitness KRID.png')}`
}

/** Visuels programmes / bannière (bucket `home_page/3-programs`). */
export function kridProgramImageUrl(
  fileName: 'maison.jpg' | 'power.jpg' | 'PPL.jpg' | 'baniere.jpg',
) {
  const base = supabasePublicBase()
  if (!base) return null
  return `${base}/home_page/${encodeURIComponent('3-programs')}/${encodeURIComponent(fileName)}`
}

export function kridAvatarPublicUrl(fileName: string) {
  const base = supabasePublicBase()
  if (!base) return null
  return `${base}/Avatar/${encodeURIComponent(fileName)}`
}

/** Bleu dominant échantillonné sur « Logo fitness KRID.png ». */
export const KRID_FITNESS_PRIMARY_BLUE = '#002058'
/** Bleu secondaire (dégradé plus clair) pour le thème démo. */
export const KRID_FITNESS_SECONDARY_BLUE = '#1a5bb8'
