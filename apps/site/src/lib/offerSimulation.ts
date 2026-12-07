export type SimulationAnswers = {
  clientCount: number
  automationSite: boolean | null
  gamificationStores: boolean | null
  buyback: boolean | null
}

export type SimulationOffer = {
  planId: 'starter' | 'business' | 'scale' | 'studio'
  planName: string
  monthlyPrice: number | null
  setupFee: number
  included: string[]
  summary: string
}

export function computeSimulationOffer(answers: SimulationAnswers): SimulationOffer | null {
  if (
    answers.automationSite === null ||
    answers.gamificationStores === null ||
    answers.buyback === null
  ) {
    return null
  }

  let planId: SimulationOffer['planId'] = 'starter'
  let planName: 'Starter' | 'Business' | 'Scale' | 'Studio' = 'Starter'
  let monthlyPrice: number | null = 39
  let setupFee = 0

  if (answers.buyback || (answers.gamificationStores && answers.clientCount > 200)) {
    planName = 'Studio'
    planId = 'studio'
    monthlyPrice = null
    setupFee = 0
  } else if (answers.gamificationStores || answers.clientCount > 75) {
    planName = 'Scale'
    planId = 'scale'
    monthlyPrice = 179
  } else if (answers.automationSite || answers.clientCount > 15) {
    planName = 'Business'
    planId = 'business'
    monthlyPrice = 89
  }

  const includedByPlan: Record<SimulationOffer['planId'], string[]> = {
    starter: [
      'App client installable (PWA)',
      'White-label : logo & couleurs',
      'Showroom + paiements Stripe',
      'Sync Strava',
      'Plafond clients & stockage',
    ],
    business: [
      'Tout Starter',
      'Marque complète (URL perso, zéro Krid)',
      'Automatisations (relances, messages)',
      'Site internet lié à ton offre',
    ],
    scale: [
      'Tout Business',
      'Gamification clients',
      'App Store & Google Play',
      'Support prioritaire',
    ],
    studio: [
      'Tout Scale',
      'Isolation des données',
      'Option de rachat de l’app',
      'Accompagnement sur devis',
    ],
  }

  const summary = `Offre recommandée pour environ ${answers.clientCount} client${
    answers.clientCount > 1 ? 's' : ''
  } actif${answers.clientCount > 1 ? 's' : ''}.`

  return {
    planId,
    planName: `Offre ${planName}`,
    monthlyPrice,
    setupFee,
    included: includedByPlan[planId],
    summary,
  }
}
