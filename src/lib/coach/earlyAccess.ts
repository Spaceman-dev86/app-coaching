/** Accès anticipé Réseau + Nutrition. Les autres coachs voient « Bientôt disponible ». */
const EARLY_ACCESS_EMAIL = 'remi.sarro@gmail.com'

export function coachHasEarlyAccess(email: string | null | undefined) {
  return email?.trim().toLowerCase() === EARLY_ACCESS_EMAIL
}
