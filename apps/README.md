# Monorepo Krid

## Apps

| Package | Role | Dev | Vercel |
|---|---|---|---|
| **racine** (`Krid`) | Produit — coach, portail `/c/[slug]`, admin | `npm run dev:app` → :3000 | projet **`krid`** |
| **`@trainly/site`** (`apps/site`) | Site marketing | `npm run dev:site` → :3001 | projet **`krid-site`** (root `apps/site`) |

## Setup

```bash
npm install
cp .env.example .env.local   # fill Supabase + URLs
cp apps/site/.env.example apps/site/.env.local
```

Même `NEXT_PUBLIC_SUPABASE_*` (projet Krid) dans les deux `.env.local`.  
Assets marketing = bucket Storage **`home_page`** sur ce projet.

## Run

```bash
# Terminal 1 — product
npm run dev:app

# Terminal 2 — marketing site
npm run dev:site
```

CTAs site (Connexion / Essai gratuit / Démarrer l’essai gratuit) → `NEXT_PUBLIC_APP_URL/signup…`.  
Produit `/` : coach → `/home`, sinon → `NEXT_PUBLIC_SITE_URL`.

## Auth coach (parcours type Ekklo)

1. Site tarifs / simulation → **Démarrer l’essai gratuit** → `APP/signup?plan=business&mode=signup`
2. Header **Connexion** → `APP/signup?mode=login`
3. Inscription → mail Supabase de confirmation → `/auth/callback/coach` → `/home`
4. Paiement / abo → plus tard `/settings/billing`

### Checklist Supabase Auth (dashboard, projet `ychq…`)

À faire **manuellement** — le code utilise `appUrl('/auth/callback/…')` via `NEXT_PUBLIC_APP_URL` :

| Setting | Valeur |
|---|---|
| **Site URL** | `https://get-krid.vercel.app` (prod — **pas** `localhost`) |
| Redirect allow list | `https://get-krid.vercel.app/auth/callback/coach` |
| | `https://get-krid.vercel.app/auth/callback/recovery` |
| | `http://localhost:3000/auth/callback/**` (dev) |

Filet code : `/?code=` ou `/?token_hash=` → 307 `/auth/callback/coach` (query préservée).

### Env

- Vercel / `.env.local` : **`NEXT_PUBLIC_APP_URL`** obligatoire pour les liens mail (sinon fallback `http://localhost:3000`)
  - Prod : `https://get-krid.vercel.app`
  - Local : `http://localhost:3000`
- Billing simu (local) :
  - `COACH_BILLING_MODE=simulation` (défaut si absent)
  - `COACH_PROMO_CODES=KRID86`
  - `SUPABASE_SERVICE_ROLE_KEY` requis pour activer un plan / promo (écritures abo)
- Site : `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Site WhatsApp (QR `/contact`) : `NEXT_PUBLIC_WHATSAPP_NUMBER` (ex. `33612345678`, sans `+`)
- Site démo calendrier : `NEXT_PUBLIC_BOOKING_URL` (URL embed Calendly ou Cal.com)
  - **Cal.com** (reco si tu veux *accepter* à la main) : event type → “Requires confirmation” → toi = notif + Accept → eux = e-mail confirmé
  - **Calendly** : créneaux ouverts = booking auto + e-mails/invites Google/Outlook des deux côtés (pas d’étape “accepter”)
- App : `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_APP_URL` (+ Supabase déjà présents)

Pages SEO site : `/bibliotheque-exercices-gratuite` · `/plan-marketing-coaching` · `/nos-offres` (ex-`/simulation`)

Plus tard : `.com` = site, `.app` = produit.
