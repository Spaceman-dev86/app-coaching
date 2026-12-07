/** Inventaire UI coach pour `/admin/design` — catalogue, pas standardisation. */

export type CatalogStatus = 'canon' | 'partagé' | 'ad-hoc' | 'doublon' | 'stub' | 'déprécié'

export type CatalogItem = {
  name: string
  path: string
  role: string
  status: CatalogStatus
  usedIn?: string
}

export const CATALOG_STATUS_LEGEND: { status: CatalogStatus; label: string; hint: string }[] = [
  { status: 'canon', label: 'Canon', hint: 'À réutiliser tel quel' },
  { status: 'partagé', label: 'Partagé', hint: 'Admin + coach (même composant)' },
  { status: 'ad-hoc', label: 'Ad-hoc', hint: 'Usage local — à standardiser plus tard' },
  { status: 'doublon', label: 'Doublon', hint: 'Parallèle à un canon' },
  { status: 'stub', label: 'Stub', hint: 'Surface fine / placeholder' },
  { status: 'déprécié', label: 'Déprécié', hint: 'Ne plus étendre' },
]

export const LIB_TOC = [
  { id: 'lib-proposals', label: 'Dis-moi' },
  { id: 'lib-save', label: 'Save & erreurs' },
  { id: 'lib-index', label: 'Inventaire' },
  { id: 'lib-primitives', label: 'Primitives+' },
  { id: 'lib-feedback', label: 'Feedback' },
  { id: 'lib-chrome', label: 'Chrome' },
  { id: 'lib-dialogs', label: 'Dialogs' },
  { id: 'lib-media', label: 'Médias' },
  { id: 'lib-hubs', label: 'Hubs' },
  { id: 'lib-domain', label: 'Surfaces' },
  { id: 'lib-states', label: 'États' },
] as const

/**
 * Propositions d’uniformisation UI coach — lots de 3, mots simples.
 * Source de décision sur /admin/design avant d’implémenter.
 */
export type UiProposalStatus = 'fait' | 'à valider' | 'plus tard'

export type UiProposal = {
  id: string
  title: string
  problem: string
  keep: string
  status: UiProposalStatus
  /** Détail optionnel pour lots « doublons » (visuel garde / jette). */
  visual?: {
    keepName: string
    keepWhere: string
    keepHint: string
    dropName: string
    dropWhere: string
    dropHint: string
    /** Mini schéma CSS dans /admin/design */
    sketch: 'builder' | 'calendar' | 'icons'
  }
}

export type UiProposalLot = {
  lot: number
  title: string
  blurb: string
  items: UiProposal[]
}

export const UI_UNIFORM_LOTS: UiProposalLot[] = [
  {
    lot: 1,
    title: 'Les petits messages verts / orange / rouges',
    blurb: 'Avant : grosses barres. Maintenant : petit point + texte (comme « conforme »).',
    items: [
      {
        id: 'pastille',
        title: 'Même look partout',
        problem: 'Il y avait des gros bandeaux et des pastilles — deux styles.',
        keep: 'Partout : petit point + texte court.',
        status: 'fait',
      },
      {
        id: 'flash',
        title: 'Message qui part tout seul',
        problem: 'Le message en haut de l’écran était trop gros.',
        keep: 'Petit point + texte, disparaît en ~5 secondes.',
        status: 'fait',
      },
      {
        id: 'sticky',
        title: 'Message qui reste',
        problem: 'Essai / paiement / erreur page = grosse barre.',
        keep: 'Même petit point + texte, mais il reste jusqu’à ce que tu changes de page.',
        status: 'fait',
      },
    ],
  },
  {
    lot: 2,
    title: 'Les fenêtres qui s’ouvrent',
    blurb: 'Quand tu crées un client, envoies un programme, ou confirmes une suppression — même famille de fenêtres.',
    items: [
      {
        id: 'flash-canal',
        title: 'Un seul endroit pour les petits messages flash',
        problem: 'Chat, Drive, fiche client et calendrier n’utilisent pas le même système de message.',
        keep: 'Partout le même flash (petit point + texte en haut).',
        status: 'fait',
      },
      {
        id: 'dialog',
        title: 'Une seule forme de popup « Créer / Envoyer »',
        problem: 'Chaque « + Créer… » a sa propre fenêtre un peu différente (copiée-collée ~10 fois).',
        keep: 'Une seule boîte réutilisée : même cadre, même boutons, même fermeture.',
        status: 'fait',
      },
      {
        id: 'confirm',
        title: 'Une seule façon de dire « tu es sûr ? »',
        problem: 'Parfois une belle popup, parfois la vilaine alerte du navigateur (OK / Annuler).',
        keep: 'Toujours la même confirmation Krid pour supprimer ou archiver.',
        status: 'fait',
      },
    ],
  },
  {
    lot: 3,
    title: 'Les boutons qui tournent / qui attendent',
    blurb: 'Quand tu cliques et que ça charge — même sensation partout.',
    items: [
      {
        id: 'pending',
        title: 'Un seul bouton « Enregistrement… »',
        problem: 'Drive a son propre bouton qui tourne, le reste aussi.',
        keep: 'Partout le même : spinner dans le bouton + texte « Enregistrement… ».',
        status: 'fait',
      },
      {
        id: 'brand-pills',
        title: 'Boutons violet / brand propres',
        problem: 'Des boutons faits à la main, parfois texte blanc illisible sur le violet dark.',
        keep: 'Seulement les vrais boutons du design (Button / IconButton).',
        status: 'fait',
      },
      {
        id: 'cta-order',
        title: 'Le bouton important à droite',
        problem: 'Sur certaines fiches, le bouton violet n’est pas toujours au même endroit.',
        keep: 'Toujours : supprimer à gauche, actions au milieu, bouton principal à droite.',
        status: 'fait',
      },
    ],
  },
  {
    lot: 4,
    title: 'Quand la liste est vide ou en chargement',
    blurb: 'Écran vide / chargement / erreur — même ton partout.',
    items: [
      {
        id: 'empty',
        title: 'Liste vide = même bloc',
        problem: 'Chaque page invente son « aucun résultat » en gris.',
        keep: 'Un modèle : titre + petite phrase + bouton optionnel.',
        status: 'fait',
      },
      {
        id: 'loading',
        title: 'Chargement = même idée',
        problem: 'Parfois la page entière bloque, parfois rien ne bouge.',
        keep: 'Un petit signal sur la zone qui charge seulement (pas toute la page).',
        status: 'fait',
      },
      {
        id: 'error-page',
        title: 'Erreur = même écran',
        problem: 'Pas d’écran d’erreur clair et unique côté coach.',
        keep: 'Un message simple + un bouton pour revenir.',
        status: 'fait',
      },
    ],
  },
  {
    lot: 5,
    title: 'Deux outils pour la même chose',
    blurb: 'Doublons retirés — day-board, board RDV, icons ui (lot 5 fait).',
    items: [
      {
        id: 'builder',
        title: 'Un seul éditeur de programme',
        problem: 'Ancien editor v2 retiré.',
        keep: 'Day-board · AdminProgramBuilderShell',
        status: 'fait',
        visual: {
          keepName: 'Day-board',
          keepWhere: '/programs/[id]',
          keepHint: 'Colonnes jour',
          dropName: 'Editor v2',
          dropWhere: 'supprimé',
          dropHint: '—',
          sketch: 'builder',
        },
      },
      {
        id: 'calendar',
        title: 'Un seul calendrier',
        problem: 'CoachWeekCalendar retiré.',
        keep: 'Board /calendar',
        status: 'fait',
        visual: {
          keepName: 'Board RDV',
          keepWhere: '/calendar',
          keepHint: 'Grille mois',
          dropName: 'WeekCalendar',
          dropWhere: 'supprimé',
          dropHint: '—',
          sketch: 'calendar',
        },
      },
      {
        id: 'icons',
        title: 'Un seul set d’icônes',
        problem: 'EditorIcons retiré avec le v2.',
        keep: '@/components/ui Icon*',
        status: 'fait',
        visual: {
          keepName: 'ui/icons',
          keepWhere: 'src/components/ui/icons.tsx',
          keepHint: 'Canon',
          dropName: 'EditorIcons',
          dropWhere: 'supprimé',
          dropHint: '—',
          sketch: 'icons',
        },
      },
    ],
  },
]

/** Matrice logique enregistrement / erreur (canon skill coach-ux-feedback). */
export const SAVE_ERROR_MATRIX: {
  need: string
  pattern: string
  visual: string
  avoid: string
}[] = [
  {
    need: 'Enregistrer (reste sur la fiche)',
    pattern: 'ProfileFormSaveBar',
    visual: 'Bouton Enregistrer + hint inline « Enregistrement… » / « Enregistré » (brand) / erreur (danger)',
    avoid: 'Pill vert EphemeralFlash · ?saved= · toast',
  },
  {
    need: 'CTA qui redirige (Publier / brouillon)',
    pattern: 'PendingFormButton / ConfirmSubmitButton',
    visual: 'Spinner inline sur le bouton + « Enregistrement… » puis redirect silencieux',
    avoid: '?saved= · flash succès · page figée sans signal',
  },
  {
    need: 'Erreur / deleted / forked (événement discret)',
    pattern: 'CoachQueryFlash → pastille éphémère',
    visual: 'Pastille dot+label (~5s) · --status-ok/warn/bad — pas de pill plein fond',
    avoid: 'Gros flash bar · DaBanner · alert() · 2e style toast',
  },
  {
    need: 'Message sticky / page (essai, billing, support)',
    pattern: 'Pastille sticky (ex-DaBanner)',
    visual: 'Même pastille dot+label, reste visible jusqu’à navigation',
    avoid: 'Gros bandeau border+bg · hex ad hoc',
  },
  {
    need: 'Erreur validation champ',
    pattern: 'texte sous champ / hint save bar',
    visual: 'text-[var(--danger)] · 11–13px · aria-live',
    avoid: 'alert() · pastille page pour 1 champ',
  },
  {
    need: 'Zone hub / board en cours',
    pattern: 'LoadingZone (block / overlay) · opacity-70',
    visual: 'Pending sur la zone concernée seulement',
    avoid: 'Freeze shell entier · skeleton différent par hub',
  },
  {
    need: 'Liste vide',
    pattern: 'EmptyState',
    visual: 'Titre + phrase + CTA optionnel (bordure pointillée)',
    avoid: 'Paragraphe muted inventé par page',
  },
  {
    need: 'Erreur segment / page',
    pattern: 'ErrorState · CoachSegmentError',
    visual: 'Pastille danger + message + Réessayer',
    avoid: 'Page blanche · alert()',
  },
]

export const PRIMITIVES_EXTRA: CatalogItem[] = [
  {
    name: 'AutoGrowTextarea',
    path: 'src/components/ui/AutoGrowTextarea.tsx',
    role: 'Textarea qui grandit avec le contenu',
    status: 'canon',
  },
  {
    name: 'FilePickField',
    path: 'src/components/ui/FilePickField.tsx',
    role: 'Picker fichier visible (input natif trop discret)',
    status: 'canon',
  },
  {
    name: 'BackButtonClient',
    path: 'src/components/BackButtonClient.tsx',
    role: 'Retour historique — bouton ad-hoc',
    status: 'ad-hoc',
  },
]

export const FEEDBACK_ITEMS: CatalogItem[] = [
  {
    name: 'PendingFormButton',
    path: 'src/components/ui/PendingFormButton.tsx',
    role: 'CTA redirect + spinner « Enregistrement… »',
    status: 'canon',
  },
  {
    name: 'ConfirmSubmitButton',
    path: 'src/components/ui/ConfirmSubmitButton.tsx',
    role: 'PendingFormButton + ConfirmDialog',
    status: 'canon',
  },
  {
    name: 'StatusPastille',
    path: 'src/components/ui/StatusPastille.tsx',
    role: 'Dot + label · success/warning/danger',
    status: 'canon',
  },
  {
    name: 'EphemeralFlash',
    path: 'src/components/ui/EphemeralFlash.tsx',
    role: 'Pastille haut d’écran ~5s + FLASH_QUERY_KEYS',
    status: 'canon',
  },
  {
    name: 'CoachQueryFlash',
    path: 'src/components/coach/CoachQueryFlash.tsx',
    role: 'Map query URL → flash (hubs/fiches)',
    status: 'canon',
  },
  {
    name: 'ProfileFormSaveBar',
    path: 'src/components/coach/ProfileFormSaveBar.tsx',
    role: 'Enregistrer in-place + autosave + hint',
    status: 'canon',
    usedIn: 'profil showroom, mon-app, presta…',
  },
  {
    name: 'DaBanner',
    path: 'src/components/ui/DaFeedback.tsx',
    role: 'Pastille sticky (wrapper StatusPastille)',
    status: 'canon',
    usedIn: 'home, billing, support',
  },
  {
    name: 'FluidSpinner',
    path: 'src/components/admin/FluidSpinner.tsx',
    role: 'Spinner partagé CTA / overlay',
    status: 'partagé',
  },
  {
    name: 'ShellNavProgress',
    path: 'src/components/shell/ShellNavProgress.tsx',
    role: 'Barre fine pendant nav shell / soft hub',
    status: 'canon',
    usedIn: 'CoachAppShell · useSoftHubNav · CoachSegmentLoading',
  },
  {
    name: 'useSoftHubNav',
    path: 'src/components/shell/useSoftHubNav.ts',
    role: 'Sous-nav / ZoneBar : beginNav + useTransition (pas loading.tsx)',
    status: 'canon',
    usedIn: 'Profile/Clients/Settings/Payments Subnav · PrimaryNav · ZoneBar',
  },
  {
    name: 'ChatThreadFlash',
    path: 'src/components/chat/ChatThreadFlash.tsx',
    role: 'Mappeur → EphemeralFlash (même canal)',
    status: 'canon',
  },
  {
    name: 'DriveFeedbackContext',
    path: 'src/components/drive/DriveFeedbackContext.tsx',
    role: 'État Drive → EphemeralFlash dans browser',
    status: 'canon',
  },
  {
    name: 'Dialog',
    path: 'src/components/ui/Dialog.tsx',
    role: 'Popup coach unique (Create / Envoyer…)',
    status: 'canon',
  },
  {
    name: 'ConfirmDialog',
    path: 'src/components/ui/ConfirmDialog.tsx',
    role: 'Tu es sûr ? (remplace window.confirm)',
    status: 'canon',
  },
  {
    name: 'DrivePendingSubmit',
    path: 'src/components/drive/DrivePendingSubmit.tsx',
    role: 'Submit compact Drive — même contrat spinner que PendingFormButton',
    status: 'canon',
  },
  {
    name: 'EmptyState',
    path: 'src/components/ui/EmptyState.tsx',
    role: 'Liste / zone vide — titre + hint + CTA',
    status: 'canon',
    usedIn: 'hubs exercises · programs · clients · bilans',
  },
  {
    name: 'LoadingZone',
    path: 'src/components/ui/LoadingZone.tsx',
    role: 'Chargement zone (inline / block / overlay local)',
    status: 'canon',
    usedIn: 'overlay / inline board · pas les loading.tsx pages (barre top)',
  },
  {
    name: 'ErrorState',
    path: 'src/components/ui/ErrorState.tsx',
    role: 'Erreur page / zone + Réessayer',
    status: 'canon',
    usedIn: 'error.tsx exercises · programs · clients',
  },
  {
    name: 'ClientFicheFlash*',
    path: 'src/components/coach/ClientFicheFlash*.tsx',
    role: 'Flash fiche client (URL CRM · pas ?saved=)',
    status: 'canon',
  },
  {
    name: 'DriveQueryFlash',
    path: 'src/components/drive/DriveQueryFlash.tsx',
    role: 'Flash URL Drive (recover / error) · softFlash = mutations',
    status: 'canon',
  },
]

export const CHROME_ITEMS: CatalogItem[] = [
  {
    name: 'CoachAppShell',
    path: 'src/components/coach/CoachAppShell.tsx',
    role: 'Sidebar + top bar + badges + drawer mobile',
    status: 'canon',
  },
  {
    name: 'ExercisesZoneBar / ProgramsZoneBar',
    path: 'src/components/exercises|programs/*ZoneBar.tsx',
    role: 'Onglets zone + useSoftHubNav (barre top)',
    status: 'canon',
  },
  {
    name: 'ExercisesPrimaryNav / ProgramsPrimaryNav',
    path: 'src/components/exercises|programs/*PrimaryNav.tsx',
    role: 'Pill nav primaire + useSoftHubNav',
    status: 'canon',
  },
  {
    name: 'ClientsSubnav / ProfileSubnav / …',
    path: 'src/components/coach/*Subnav.tsx',
    role: 'Pill tabs section — useSoftHubNav (barre top + soft)',
    status: 'canon',
  },
  {
    name: 'ClientFicheNav / GroupFicheNav',
    path: 'src/components/coach/*FicheNav.tsx',
    role: 'Tabs fiche nested',
    status: 'canon',
  },
]

export const DIALOG_ITEMS: CatalogItem[] = [
  {
    name: 'Create*Dialog / AddClient…',
    path: 'src/components/coach/Create*.tsx · AddClientDialog.tsx',
    role: 'Création hub via Dialog partagé',
    status: 'canon',
  },
  {
    name: 'ProgramsSendDialog / UsageDialogs',
    path: 'src/components/programs|exercises/*Dialog.tsx',
    role: 'Envoyer (Dialog) / Utilisé dans…',
    status: 'canon',
  },
  {
    name: 'PhotoCropModal / ShowroomCoverPickerModal',
    path: 'src/components/coach/PhotoCropModal.tsx',
    role: 'Crop photo + picker cover',
    status: 'canon',
  },
  {
    name: 'CoachRdv*Modal',
    path: 'src/components/coach/calendar/',
    role: 'Stack modales RDV',
    status: 'canon',
  },
  {
    name: 'NewChatModal / ClientMessageDialog',
    path: 'src/components/chat/',
    role: 'Démarrer / message client',
    status: 'canon',
  },
]

export const MEDIA_ITEMS: CatalogItem[] = [
  {
    name: 'CoverPanEditor',
    path: 'src/components/coach/CoverPanEditor.tsx',
    role: 'Recadrage cover plein cadre',
    status: 'canon',
  },
  {
    name: 'Showroom*PhonePreview / ProfileRenduPreview',
    path: 'src/components/coach/Showroom*.tsx · ProfileRenduPreview.tsx',
    role: 'Mockups iPhone showroom / rendu',
    status: 'canon',
  },
  {
    name: 'PhoneMockupFrameClient',
    path: 'src/components/PhoneMockupFrameClient.tsx',
    role: 'Cadre iPhone partagé',
    status: 'canon',
  },
  {
    name: 'ExerciseDemoThumb / CoachExerciseDemoMediaField',
    path: 'src/components/exercises/',
    role: 'Média démo exo',
    status: 'canon',
  },
  {
    name: 'DriveUploadZone',
    path: 'src/components/drive/DriveUploadZone.tsx',
    role: 'Drop zone upload',
    status: 'canon',
  },
]

export const HUB_ITEMS: CatalogItem[] = [
  {
    name: 'ExercisesList / BlocksList / SessionsList',
    path: 'src/components/exercises|programs/',
    role: 'Listes hub bibliothèque',
    status: 'canon',
  },
  {
    name: 'Programs*List (encours, templates, catalogue)',
    path: 'src/components/programs/',
    role: 'Listes programmes par zone',
    status: 'canon',
  },
  {
    name: '*ListFilters (clients, groupes, bilans, codes, presta)',
    path: 'src/components/coach/*ListFilters.tsx',
    role: 'Filtres / search listes',
    status: 'canon',
  },
  {
    name: 'EmptyState',
    path: 'src/components/ui/EmptyState.tsx',
    role: 'Empty hubs — titre + phrase (+ CTA)',
    status: 'canon',
  },
]

export const DOMAIN_SURFACES: {
  surface: string
  route: string
  patterns: string
  status: CatalogStatus
}[] = [
  {
    surface: 'Home',
    route: '/home',
    patterns: 'KPI · donut · week bars · pastille trial (ex-DaBanner)',
    status: 'canon',
  },
  {
    surface: 'Clients / fiches / groupes',
    route: '/clients…',
    patterns: 'pill subnav · dialogs · fiche tabs · bilans',
    status: 'canon',
  },
  {
    surface: 'Exercices / Blocs / Tags',
    route: '/exercises…',
    patterns: 'dual chrome · usage dialogs · fiches · media',
    status: 'canon',
  },
  {
    surface: 'Programmes / Séances',
    route: '/programs…',
    patterns: 'zone bar · send · encours · catalogue Krid',
    status: 'canon',
  },
  {
    surface: 'Builder day-board',
    route: '/programs/[id]',
    patterns: 'AdminProgramBuilderShell seul (editor v2 UI retiré)',
    status: 'partagé',
  },
  {
    surface: 'Profil / Showroom / Mon app / Rendu',
    route: '/profile…',
    patterns: 'editors · phone · save bars · crop',
    status: 'canon',
  },
  {
    surface: 'Chat',
    route: '/chat',
    patterns: 'split inbox/thread · NewChatModal',
    status: 'canon',
  },
  {
    surface: 'Calendrier',
    route: '/calendar',
    patterns: 'CoachCalendarBoard · CoachRdv* (WeekCalendar retiré)',
    status: 'canon',
  },
  {
    surface: 'Nutrition',
    route: '/nutrition',
    patterns: 'list/detail plus fins',
    status: 'ad-hoc',
  },
  {
    surface: 'Drive',
    route: '/drive',
    patterns: 'browser · DriveQueryFlash + softFlash EphemeralFlash',
    status: 'canon',
  },
  {
    surface: 'Documentation',
    route: '/documentation',
    patterns: 'explorer · DocFolderCard · quota banner',
    status: 'canon',
  },
  {
    surface: 'Réseau',
    route: '/reseau',
    patterns: 'copy cards produit',
    status: 'stub',
  },
  {
    surface: 'Payments / Settings / Billing',
    route: '/payments · /settings · /billing',
    patterns: 'subnav · ledger · paywall · quotas',
    status: 'canon',
  },
  {
    surface: 'Auth coach',
    route: '/login · /signup',
    patterns: 'hors CoachAppShell',
    status: 'canon',
  },
  {
    surface: 'Fiches partagées',
    route: 'sessions / blocs',
    patterns: 'SessionFicheEditor · BlockFicheEditor',
    status: 'partagé',
  },
]

export const STATE_GAPS: { name: string; today: string; target: string }[] = [
  {
    name: 'Loading / skeleton',
    today: 'Hubs onglets : pas de loading.tsx (soft useTransition) · autres segments = barre top · LoadingZone overlay/inline',
    target: 'OK',
  },
  {
    name: 'Empty',
    today: 'EmptyState hubs + Drive / RDV / chat / home / pickers',
    target: 'OK',
  },
  {
    name: 'Error / not-found',
    today: 'ErrorState + error.tsx exercises / programs / clients',
    target: 'OK lot 4 · not-found section si besoin',
  },
  {
    name: 'Paywall / quota / trial',
    today: 'BlockedState « Quota atteint » (storage + doc + demo) · trial BlockedState billing',
    target: 'OK',
  },
  {
    name: 'Mobile',
    today: 'Subnavs overflow-x-auto + shrink-0 (Clients / Profile / Settings / Payments)',
    target: 'OK · densités listes au fil de l’eau',
  },
  {
    name: 'A11y modales',
    today: 'Dialog + ConfirmDialog (lot 2)',
    target: 'Checklist focus trap documentée',
  },
  {
    name: 'Pagination',
    today: 'Filtres / search, peu de pages',
    target: 'Décider infinite vs pages',
  },
  {
    name: 'Date pickers',
    today: 'Board calendar custom',
    target: 'Inventorier avant 2e picker',
  },
]

