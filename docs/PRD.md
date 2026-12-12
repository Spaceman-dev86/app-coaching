# PRD — index (court)

Une seule page d’index. Détails = sections ci-dessous (pas de roman).

## Surfaces coach (priorité)
| Surface | But | Statut |
|---|---|---|
| Showroom `/profile` | Présentation publique + offres | Done |
| Prestations | Catalogue de vente | Done |
| Liens | Campagnes trackées + prospects | Done |
| Codes | Accès app + promos | Done |
| Mon app | DA (logo, couleurs, slug) + rendu | Done |
| Clients | CRM / groupes / bilans | Existant |
| Programmes / séances / biblio | Templates → envoi photocopie client | Done V1 |
| Nutrition / Drive / Chat / RDV | Hubs coach | Done V1 |
| Admin | Catalogue plateforme + SAV | Existant |

## Surface App client `/c/[slug]`
White-label PWA du coach. Audience : **prospect** (showroom) vs **client lié** (grant + modules).

| Zone | But | Statut |
|---|---|---|
| Chrome PWA | Brand coach · nav bas flottante (5 tabs) · **pas de top bar** · avatar Profil · soft-3D in-content | Done (DA) |
| Arrivée | `rejoindre` / `go/[code]` / claim · onboarding · `install` PWA | Done V1 |
| Accueil | Jour : plan fitness · nutrition teaser · drive · RDV | Done V1 (nutrition = teaser only) |
| Séance | Plan actif · player programme · DIY | Done V1 |
| Historique | Runs + favoris | Done V1 |
| Profil | Infos · bilans · prestations / ledger | Done V1 |
| Coach | Fiche · messages · calendrier · offres | Done V1 |
| Drive / Messages / Calendrier | Modules grant (hors bottom nav) · messages **via Coach** | Done V1 |
| Showroom | Prospect vs client · lead · checkout partiel | Done V1 |
| Nutrition hub | Parité coach `/nutrition` | **Plus tard** (hors chantier actuel) |
| Habitudes / À la demande | Modules presta déjà listés | **Hors V1** |

### Happy path
Prospect / code → compte lié → grant presta → install PWA → onboarding → Accueil.

### Parallèle coach → client
| Coach | Client |
|---|---|
| Envoyer programme (photocopie) | Accueil + Séance + player |
| Bilans CRM | Profil / bilans + badge nav |
| Chat | Messages (via Coach) |
| Nutrition plans | Teaser Accueil → hub dédié (gap) |
| Drive dossiers | `/drive` si module |
| RDV / booking | `/calendrier` |
| Prestations + grants | Gating modules + Profil / prestations |
| Mon app branding | Tokens shell + BrandingLiveSync |
| Showroom / Liens / Codes | Showroom + `go/[code]` |

### DA (figé)
- Menu = **line icons** teintés brand + **avatar client** sur Profil.
- Soft-3D = **contenu** seulement, couleurs génériques (pas brand).
- Photos presta coach **réutilisées** si grant.
- Bottom nav flottante détachée · standalone PWA · pas de top bar.
- Messages = entrée via onglet **Coach** (pas de tab Messages).
- Nutrition hub + habits / on_demand = hors V1 / plus tard.

### C’est fini (V1 client) si…
Accueil / Séance / Historique / Profil / Coach utilisables sous grant · PWA installable · showroom dual · modules fitness/messaging/drive/calendrier gated · DA chrome alignée `/admin/design#clients`.

## Règles métier globales
- 1 client = 1 coach (pas de compte partagé multi-coach).
- Toute donnée métier porte `coach_id` + RLS.
- Prospects showroom → table leads / notif coach → `/profile/liens`.
- Accès portail = lien compte + **grant** presta (modules) — grant ≠ seul lien auth.

## Hors scope (pour l’instant)
- Checkout Stripe Connect complet (paiement simulé / partiel selon flux)
- Site personnalisé / logo custom = ticket SAV (pas un builder)
- Modules `habits` / `on_demand` (IDs + icônes design seulement)
- Multi-coach / compte partagé

## Quand enrichir
Ajouter une section **courte** ici seulement quand une nouvelle feature démarre (but · happy path · hors scope · « c’est fini si… »).
