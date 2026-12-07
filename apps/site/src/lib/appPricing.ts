export type PricingBillingInterval = 'month' | 'year'

/** Annuel = 2 mois offerts (10× le mensuel). */
export const ANNUAL_MONTHS_BILLED = 10

export type PricingPlan = {
  id: string
  name: string
  clientRange: string
  tagline: string
  monthlyPrice?: number
  setupFee?: number
  pricePrefix?: string
  setupFeeLabel?: string
  clientsForPriceCalc?: number
  features: string[]
  highlighted?: boolean
}

export function getPlanDisplayPrice(
  monthlyPrice: number,
  interval: PricingBillingInterval,
): {
  /** Prix affiché (équivalent mensuel si annuel). */
  amount: number
  periodLabel: '/ mois' | '/ an'
  /** Total facturé à l’année (si annuel). */
  yearlyTotal?: number
  savingsLabel?: string
} {
  if (interval === 'month') {
    return { amount: monthlyPrice, periodLabel: '/ mois' }
  }
  const yearlyTotal = monthlyPrice * ANNUAL_MONTHS_BILLED
  const equivalentMonthly = Math.round(yearlyTotal / 12)
  return {
    amount: equivalentMonthly,
    periodLabel: '/ mois',
    yearlyTotal,
    savingsLabel: '2 mois offerts',
  }
}

export function getPlanById(id: string): PricingPlan | undefined {
  return PRICING_PLANS.find((plan) => plan.id === id)
}

export function buildContactOfferHref(plan: PricingPlan): string {
  const params = new URLSearchParams({ offer: plan.id })
  return `/contact?${params.toString()}`
}

export function getOfferContactSummary(plan: PricingPlan): { priceLabel: string; clientLabel: string } {
  return {
    priceLabel:
      plan.monthlyPrice !== undefined
        ? `${plan.pricePrefix ? `${plan.pricePrefix} ` : ''}${plan.monthlyPrice}€ / mois`
        : 'Sur devis',
    clientLabel: plan.clientRange,
  }
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    clientRange: 'Jusqu’à 15 clients',
    tagline: 'Lance ton app, vends dès le jour 1 — avec un plafond clients et stockage.',
    monthlyPrice: 39,
    setupFee: 0,
    clientsForPriceCalc: 15,
    features: [
      'App client installable (PWA)',
      'White-label : logo & couleurs',
      'Showroom pour présenter et vendre',
      'Paiements Stripe',
      'Sync Strava',
      'Programmes + bibliothèque d’exercices',
      'Plafond clients & stockage média',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    clientRange: 'Jusqu’à 75 clients',
    tagline: 'Le plan phare : ton système qui vend, relance et fait tourner ton studio.',
    monthlyPrice: 89,
    setupFee: 0,
    clientsForPriceCalc: 75,
    highlighted: true,
    features: [
      'Tout Starter',
      'Marque complète (nom d’app, URL perso, zéro Krid)',
      'Automatisations : relances bilan, messages, séquences',
      'Site internet lié à ton offre',
      'Plus de clients & plus de stockage',
      'Le plan pour vivre de ton coaching sur Krid',
    ],
  },
  {
    id: 'scale',
    name: 'Scale',
    clientRange: 'Jusqu’à 200 clients',
    tagline: 'Fais rester tes clients — et passe sur les stores quand tu es prêt.',
    monthlyPrice: 179,
    setupFee: 0,
    clientsForPriceCalc: 200,
    features: [
      'Tout Business',
      'Gamification pour tes clients',
      'App publiée sur l’App Store / Google Play',
      'Engagement & rétention renforcés',
      'Support prioritaire',
    ],
  },
  {
    id: 'studio',
    name: 'Studio',
    clientRange: 'Sur devis',
    tagline: 'Ton actif : isolation, stores à ton nom, option de racheter l’app et tes données.',
    monthlyPrice: undefined,
    setupFeeLabel: 'Sur devis · option de rachat',
    features: [
      'Tout Scale',
      'App 100 % à ta marque',
      'Données isolées',
      'Option de rachat pour rester propriétaire',
      'Onboarding humain + accompagnement',
    ],
  },
]
