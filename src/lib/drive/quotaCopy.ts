/** Copy quota Drive — un seul wording (flash actions + BlockedState). */
export function driveQuotaFullMessage(quotaGo: number | string, planTier: string): string {
  return `Quota atteint (${quotaGo} Go · plan ${planTier}). Archive des fichiers ou passe sur un plan supérieur (Paramètres → Stockage).`
}
