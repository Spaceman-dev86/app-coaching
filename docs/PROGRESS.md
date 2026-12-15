# Progress

## Done
- `/profile` : Showroom · Prestations · Liens · Codes · Mon app · Rendu
- Liens lead-only (pas de handoff messagerie) · promo attachable · notif « Je suis intéressé »
- Slice SQL 95 : `capture_leads` toujours on (campagnes actives)
- `/exercises` hub V1 : chrome Clients-like · Catalogue Krid / Ma biblio / Brouillons · fork Krid→brouillon · provenance · confirm delete
- Création exo/bloc coach = fiche style admin (adaptée) · CTA `+` icône
- Hub **Blocs** : même cycle · composition Krid+Ma biblio · slice 97 provenance
- Média exo coach : preview détail Krid · upload/suppression en édition · textes coach discrets
- Publish → redirect liste Ma biblio · delete Ma biblio = ✕ · vignettes média en liste · filtre Muscle retiré
- Exos : colonne + filtre Sport · détail bloc Krid via `/exercises/blocks/view/[id]` (fix 404)
- Blocs : types hérités en liste/filtre · détail riche (exos/média/timer/RX) · hint type dans éditeur
- Consistance UX coach : rule `app-fluidity` + skill `coach-ux-feedback` · flash unique hubs exo/bloc
- Hub `/exercises` et `/exercises/blocks` → Ma biblio ; catalogue Krid = `/catalogue`
- Hub Exercices · Blocs · **Tags** (`/exercises/tags`) : Sports/Types/Unités · même chrome/transitions
- Seed copies Krid → coach · CRUD perso · archive si usage=0 · remap fork · slice 98 `source_id`
- Hub Programmes chrome (En cours / Templates / Catalogue / Brouillon) · Envoyer unifié popup · listes sans Pause
- Hub séances coach library : Ma biblio / Catalogue Krid / Brouillons · + SessionFicheEditor · fork · modal bloc coach (slice 101)
- Compteurs Utilisé + popup + guard delete (exos/blocs) · returnTo · séances usages programmes (slice 102)
- Bloc depuis séance : Ajouter = usage (`hub_visible=false`) · → Ma biblio = modèle (slice 103) · **pas** de → Brouillon depuis le parent

## Now
- Remplacer les placeholders image/vidéo de la page Bibliothèque (assets coaches)
- Code d’accès coach admin + garde signup (étape suivante)

## Done (récent)
- Nos offres : ambassadeur de retour · Conseils business sur Liens trackés (hors menu) · photo `marketing/site.jpg` sur le profil public
- Bibliothèque : section spécialités — vidéo en fond, moitié gauche floue avec le texte dessus
- Site contact : calendrier démo (jour + créneau) → e-mail remi.sarro@gmail.com via Resend
- Coach : Réseau et Nutrition floutés « Bientôt disponible » · accès conservé pour remi.sarro@gmail.com
- Fluidité coach P0/P1 : listes soft-nav + `SoftNavLink` · Nutrition pending/anti-`?saved=` · Drive `beginNav` · fiche nav soft · chat sans loading thread · submits pending CRM
- Fluidité coach P0/P1 : listes soft-nav (`useSoftHubNav` / `SoftNavLink`) · Nutrition pending + anti-`?saved=` · Drive `beginNav` · fiche nav soft · tags/liens/presta redirects silencieux
- Soft hub nav : `useSoftHubNav` sur Subnav/ZoneBar/PrimaryNav · pas de `loading.tsx` hubs · doc `/admin/design` + rules fluidity / skill coach-ux · P3 cleanup flash/types/exports
- Lots 6–8 uniformité : CRM fiche flash (`invited`/`unlinked`, pas `?saved=`) · Drive softFlash + `DriveQueryFlash` · EmptyState home/chat/codes · PendingFormButton liens · `BlockedState` « Quota atteint » · preview `shadow-da-*`
- DA admin alignée coach : `AdminQueryFlash` · EmptyState hubs · PendingFormButton fiches · loading/error segments · CTA primary à droite
- Cleanup DA coach : ConfirmDialog builder · flash erreurs · EmptyState + loading/error étendus · legacy dashboard editor/chat purgé
- UI coach lots 1–5 (`/admin/design`) : pastilles · Dialog/Confirm · pending · Empty/Loading/Error · doublons retirés (editor-v2 · WeekCalendar · EditorIcons)
- Seed admin **Full body à la maison** (8 sem · lun/mer/ven · ~5–6 exos/séance · draft) · `/admin/programs/4e0e3df3-35b8-40dc-bd9b-4744965f5e2c`
- Seed admin **Power** (Calgary 16 sem · 4j · Force · slot · draft catalogue) · multi-séries chaînées · notes « style de compétition » · `/admin/programs/ab7a0249-67f3-4ff6-b457-38e182250614`
- Fix builder : unité plateforme `tempo` soft-deleted → restaurée (slice 110) · Power notes → unit `note` active · intensités % → RPE (80%→8, 68%→6-7)
- Admin/coach exos média : thumbs lazy + autoplay · sign client (cache) · liste sans batch SSR · edit queries en parallèle · recherche pending opacity · Extention triceps → `extention triceps machine.mp4`
- Logos Krid (bucket `home_page/Logo`) app + site · favicons · `KridMark` storage
- Pack démo essai : **Studio KRID** (Mon app dark/carbon bleu `#002058` + logo fitness + Remi_coach) · profil public + 5 témoignages avatars · images presta `3-programs` · plans started / bilans soumis
- Page Profil public (`/plan-marketing-coaching`) : hero + profil + site crédibilité (inclus) + stats/liens + avant/après · nav « Profil public »
- CDC Réseau biblio packs + points Krid (`docs/CDC-reseau-bibliotheques.md`) · stub `/reseau` aligné · page site Bibliothèque refondue (collab / spécialités / avantages — sans jargon technique)
- Site SEO : Simulation → `/nos-offres` · pages `/bibliotheque-exercices-gratuite` + `/plan-marketing-coaching` · WhatsApp top bar · nav Mon app / Bibliothèque / Nos offres / Plan marketing
- Checkout abo coach : liste → `/settings/billing/checkout` · « Utiliser mon code » · avantages Krid + message premiers coachs
- Billing simu : `coachEntitlement` · paywall proxy hors billing/support · dashboard admin style coach (KPIs · camembert offres · CTA côté coach)
- Auth coach : plus de carte Session active · redirect serveur `/login` `/signup` `/loginadmin` si déjà connecté · `emailRedirectTo` via `appUrl` · filet `/?code=` → `/auth/callback/coach` · checklist Site URL dans `apps/README.md`
- Schema cache PostgREST : env Vercel ychq… · `NOTIFY reload` · soft-fail UI (`isSchemaCacheError`) home/clients/catalogues/mine · smoke Remi `Spaceman_Coach` + catalogues Krid OK
- Auth `/signup` split 50/50 DA Krid + legal CGU/privacy · copy Trainly → Krid (UI visible) · publish site/app
- Séparation site/app Krid : Vercel projet `krid` (ex-trainly) + `krid-site` · CTAs site « Essai gratuit » / Connexion → `/signup` · bucket `home_page` OK
- Catalogue programmes Krid : RLS SELECT coach (slice 107) · publié admin = preview lecture seule · édition = fork → brouillon (catalogue immuable)
- Catalogue Krid : preview `/programs/catalogue/[id]` = builder lecture seule + CTA → Brouillon · clic nom / Voir depuis la liste
- Suite audit : `/dashboard/*` → redirects app actuelle · preview share invalid · grant errors checkés · facture anti-doublon · notifHref shells · chat mark-read par thread · bilan notif lue · message modèle bilan · admin pe sans colonne prescriptions · templatemuscu sans `is_trainly_catalog`
- Audit coach : fix takeover `/rejoindre` (plus de reset mdp/rôle compte existant) · notif `bilan_submitted` (service role + href) · nutrition « Passé » = `done` · `/chat` mobile = inbox · picker séance sans brouillons · fiche presta `shell` · KPI séances sans `pas_fait`
- Dashboard `/home` V1 : logo app · KPI suivi (séances hier, clients, leads, RDV) · Aujourd’hui · donut clients/presta · activité 7j · programmes
- Nav Clients/Profil : layout partagé · subnav `useTransition` (comme Programmes↔Séances) · sans beginNav/skeleton · `+` Prestations/Liens à gauche
- Sidebar coach : hover-expand en overlay (pas de décalage) · pin déplié décale toujours le contenu
- Programmes polish : compteurs clients actifs · blocage instance→Template · pickers sans parents · groupe pushed_content · alumni multi · fluidité listes
- Programmes Partie 4 : Envoyer Clients (multi) · Groupe · Presta (lien offre)
- Programmes Partie 3 : statut plan canonique `done` · fiche client Passé · embed En cours FK explicite
- Programmes Partie 2 : envoi = photocopie instance (`is_client_instance`, slice 106) · éditable En cours · hubs exclus
- Programmes Partie 1 : feuille = actions enfant · 1ʳᵉ Dupliquer → parent + 2 enfants · frère = copie · guards parent
- Hubs programmes : → Template · → Brouillon · Dupliquer · Envoyer (client/presta) · Ajouter Krid · archive En cours/plans · CTAs builder coach
- Coach programme builder : popup + (sans photo) · day-board partagé · palette Krid+Ma biblio · plein cadre sans top bar
- Guards builder : ownership coach ou catalogue Trainly admin
- Créer bloc depuis séance : plus de → Brouillon · Ajouter / → Ma biblio only · confirm publish séance sans warning drafts
- Feedback coach : Publier/brouillon = redirect silencieux · skill + rule fluidity maj
- Séances : Garder brouillon → liste ; filtres zone = ids ; CTAs justify-end
- Admin day-board : DnD reorder semaines (pills)

## Next
- (libre)

## Done (hotfix)
- Apparence : le carbon de l’app (aperçu Mon app, showroom, portail) suit `theme_mode`, plus le rail White du dashboard
- Compte btrvacance (Studio KRID) : Mon app light + carbon · principale `#9b6bb8` (White) · secondaire `#d6c4e8` (Black)
- Showroom : hero sans cover, dégradé brand → blanc si Mon app est light, → noir si dark (mockup, page, bandeau photo/cover)
- Compte btrvacance : nom public **Coach KRID** · avatar = photo de profil déjà enregistrée (`Remi_coach.jpg`)
- `remi.sarro@gmail.com` : Mon app + showroom alignés sur la démo (Studio KRID, light/carbon, Coach KRID) · slug `studio-remi` inchangé
- Accueil site : iPhone 3D (GLB) · écran et châssis apparaissent ensemble · cartes violet clair · cercle blanc · face à l’écran au survol · suivi depuis le centre · fiche reliée
- Site : même favicon que l’app (pastille dégradé + logo blanc) · vignette à gauche du logo dans le header
- Site `/mon-app` : bande « Ta fidélité est récompensée » — courbe d’investissement, sortie Studio (détacher de Krid)
- Portail : une porte d’identité (`openClientPortal` / `requirePortalActor`) — session et marque en parallèle, boutons réutilisent le cache 20s
- Connexion client dans la DA du coach (`/c/{slug}/login`) · icône iPhone = logo coach (PNG même origine) · service worker sans re-fetch
- Portail client : Séance et Accueil ne chargent plus tout le programme (semaine visible seulement) · auth portail en parallèle · Historique Séance/Programme sans JSON snapshot
- Portail client : barre de chargement dès le clic (nav, onglets, semaine) — l’écran courant reste, plus d’attente figée
- Portail client : cache session 20s · programme en 1 requête · listes sans 2e lecture exos · historique 40 dernières séances · profil en parallèle
- Charge additionnelle : `exercise_library.tracks_external_load` (slice 114, live) · backfill musculation/force (~111 exos) · checkbox fiche coach/admin · snapshot + ClientSetLogPopup (charge même sans Rx)
- DA mon-app → prestations : revalidate prestations · demo pack ne réécrit plus les couleurs · BrandingLiveSync profile · fallbacks DEFAULT
- Tags showroom : canon solid brand + brand-fg · démo `/admin/design#showroom-tags`
- Select aperçu semaine presta : capture + save dédié (plus de reset autosave)
- Templates parent/enfant : `parent_program_id` (slice 105) · Dupliquer → enfant + reste sur `/programs/templates` · compteurs
- → Template : `status=draft` · Origine brouillon · omit `?saved=` hubs · slice 104 `source_kind`

## Décisions figées
- Rendu accessible uniquement depuis Mon app
- CTA showroom « Je suis intéressé » toujours visible (lien défaut si pas de `?ref=`)
- Promo expirée : attachable ; le client final voit « code expiré »
- Marque produit : **Krid** (pas Trainly dans les copy coach/client)
- Catalogue Krid **immuable** : fork = copie ; original toujours visible (pas d’auto-hide)
- Cycle : Krid → brouillon (fork) → Publier → Ma biblio ; Ma biblio → brouillon = move
- `session_library` plateforme published = Catalogue Krid coach (fork → brouillon) · label admin « Publié admin »
- Hubs = templates ; programme = photocopie
- Créer bloc depuis parent : **Ajouter** (éphémère) · **→ Ma biblio** — pas de → Brouillon (picker = publiés only) · même logique programme

## Pièges connus
- Dual `app/` + `src/app/` : ne jamais mettre de `(auth)` sous root `app/`
- Ne pas re-introduire sélection de canal / message d’aperçu dans création Liens
