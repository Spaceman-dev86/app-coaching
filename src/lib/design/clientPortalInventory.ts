/** Inventaire DA portail client / PWA — référence `/admin/design#clients`. */

export const CLIENT_PORTAL_TOC = [
  { id: 'clients', label: 'Clients' },
  { id: 'clients-rules', label: 'Qui touche quoi' },
  { id: 'clients-icons', label: 'Icônes soft-3D' },
  { id: 'clients-cards', label: 'Cartes presta' },
  { id: 'clients-chrome', label: 'Chrome PWA' },
  { id: 'clients-states', label: 'États' },
] as const

/** Ce que le coach personnalise vs ce que Krid fixe. */
export const CLIENT_PORTAL_OWNERSHIP = {
  coach: [
    'Couleurs brand (primary / secondary) → CTA, header actif, accents UI',
    'Logo + nom d’app',
    'Thème dark / light + fond (carbon…)',
    'Photos / covers des prestations (réutilisées côté client si grant)',
    'Titres, pitch, tags showroom',
  ],
  krid: [
    'Layout portail + menu bas décollé (pilule flottante)',
    'Pas de top bar (brand = tokens + contenu ; logo coach ailleurs si besoin)',
    'Menu : icônes line simples teintées brand coach',
    'Onglet Profil : photo client (avatar_url) si présente, sinon IconUser',
    'Typo & composants UI',
    'Soft-3D génériques = contenu in-app (Rx, santé…), pas la nav',
    'PWA standalone : pas de barre navigateur',
    'États vide / verrouillé / install PWA',
  ],
} as const

/**
 * Canon icônes portail client
 * - Style : soft-3D / clay (pas de line-icon dans une pastille plate)
 * - Couleurs : génériques par picto (orange flamme, métal disque…) — JAMAIS teintées brand
 * - Brand coach : boutons / chrome uniquement
 * - Usage : à gauche d’une ligne de liste / métrique, ~24–32px
 */
export const CLIENT_PORTAL_ICON_STYLE = {
  name: 'Soft-3D générique (réf. Gymkee)',
  rules: [
    'Volume + highlight + ombre douce — pas de trait monochrome plat.',
    'Couleurs propres à l’objet (réutilisables dans toutes les apps coach).',
    'Ne jamais reteindre les pictos avec --brand / --brand-secondary.',
    'Taille liste ~28–32px ; header / métrique ~22–26px.',
    'Toujours collé au libellé (icône → texte), pas dans un carré coloré.',
  ],
} as const

export const CLIENT_PORTAL_MODULE_PILLS: { id: string; label: string }[] = [
  { id: 'fitness', label: 'Fitness' },
  { id: 'nutrition', label: 'Nutrition' },
  { id: 'drive', label: 'Drive' },
  { id: 'messaging', label: 'Messagerie' },
  { id: 'on_demand', label: 'À la demande' },
  { id: 'habits', label: 'Habitudes' },
]

/** Demo brand — chrome / CTA seulement (pas les soft icons). */
export const CLIENT_PORTAL_DEMO_BRAND = {
  primary: '#002058',
  secondary: '#3d6ea5',
  appName: 'Studio KRID',
} as const
