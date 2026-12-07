export type MonAppFeature = {
  slug: string
  title: string
  blurb: string
  /** Si défini, remplace `/fonctionnalites/[slug]` (pages marketing déjà live). */
  href?: string
}

export type MonAppFeatureGroup = {
  id: string
  label: string
  features: MonAppFeature[]
}

/** Hub marketing — une page par feature plus tard (`/fonctionnalites/[slug]`). */
export function featureHref(slug: string): string {
  return `/fonctionnalites/${slug}`
}

export function resolveFeatureHref(feature: MonAppFeature): string {
  return feature.href ?? featureHref(feature.slug)
}

export const MON_APP_FEATURE_GROUPS: MonAppFeatureGroup[] = [
  {
    id: 'visibilite',
    label: 'Visibilité',
    features: [
      {
        slug: 'profil-public',
        title: 'Profil public',
        blurb: 'Page à partager pour te faire connaître',
        href: '/plan-marketing-coaching',
      },
      {
        slug: 'bibliotheque-exercices',
        title: 'Bibliothèque d’exercices',
        blurb: 'Exos prêts à l’emploi + ta base',
        href: '/bibliotheque-exercices-gratuite',
      },
      {
        slug: 'liens-trackes',
        title: 'Liens trackés',
        blurb: 'Un lien par réseau, tu vois ce qui convertit',
      },
    ],
  },
  {
    id: 'coaching',
    label: 'Coaching',
    features: [
      {
        slug: 'creation-programmes',
        title: 'Création de programmes',
        blurb: 'Semaines, séances, envoi aux clients',
      },
      {
        slug: 'prestations-sur-mesure',
        title: 'Prestations sur mesure',
        blurb: 'Tes offres et formules à vendre',
      },
      {
        slug: 'nutrition-recettes',
        title: 'Nutrition & recettes',
        blurb: 'Accompagnement alimentaire',
      },
      {
        slug: 'suivi-athletes',
        title: 'Suivi des athlètes',
        blurb: 'Qui avance, qui décroche, qui performe',
      },
    ],
  },
  {
    id: 'relation-admin',
    label: 'Relation & admin',
    features: [
      {
        slug: 'messagerie',
        title: 'Messagerie',
        blurb: 'Échanges coach ↔ client dans l’app',
      },
      {
        slug: 'prise-de-rendez-vous',
        title: 'Prise de rendez-vous',
        blurb: 'Créneaux, bilans, coaching live',
      },
      {
        slug: 'bilans-clients',
        title: 'Bilans clients',
        blurb: 'Points réguliers et suivi de progression',
      },
      {
        slug: 'automatisation-relances',
        title: 'Automatisation de relances',
        blurb: 'Rappels et messages au bon moment',
      },
      {
        slug: 'comptabilite',
        title: 'Comptabilité',
        blurb: 'Paiements, abonnements, encaissements',
      },
    ],
  },
]

export const MON_APP_FEATURES_FLAT: MonAppFeature[] = MON_APP_FEATURE_GROUPS.flatMap((g) => g.features)
