# CDC — Bibliothèques d’exercices collaboratives (Réseau)

> Spec produit **V2**. V1 = page marketing site + ce CDC + stub app.  
> Nom interne app : **Réseau**. Discours site : **collaboration entre coachs** (ne pas exposer le jargon technique ni le nom de section).

## 1. Objectif

Permettre aux coachs de **mettre à disposition** des packs (bibliothèques d’exercices) pour les autres coachs Krid, et de **récupérer** des packs pour démarrer / enrichir leur Ma biblio — avec une économie de **points Krid** qui récompense l’utilité (téléchargements).

### Hors scope V1
- Publish / recover UI, ledger points, RLS cross-coach, seed packs live.

### Scope V2 produit
- Hub Réseau, compose pack, aperçu, récupérer (deep-copy), points, standards, modération signalement.

---

## 2. Concepts

| Concept | Définition |
|---|---|
| Pack | Collection nommée d’exercices + titre + description + photo de couverture + tags |
| Récupérer | Deep-copy dans Ma biblio du receveur (`source_kind: network`, attribution auteur) |
| Points Krid | Crédit d’usage (≠ argent) ; catalogue d’avantages évolutif |
| Contributeur | Coach avec ≥ 1 pack publié valide (apparaît dans le feed auteurs) |

---

## 3. Parcours

### Publier (depuis Réseau)
1. CTA **Créer un pack**
2. Multi-select d’exos `published` (Ma biblio) — pas de re-upload
3. Titre, **description**, **photo de couverture**, sport(s)/tags
4. Validation **standard** → Publier
5. Effets : pack listé · bonus points · profil contributeur visible

### Récupérer
1. Parcourir / filtrer / aperçu
2. **Récupérer** → deep-copy
3. **1 crédit points / coach / pack** au publieur
4. Retrait du pack du feed ≠ suppression des copies déjà prises

### Soft réciprocité
- Jour 1 : parcourir + récupérer (seed / catalogue) autorisé
- Publier un pack valide → **apparaître** comme contributeur ; UX pousse *publie → récupère*
- V2.1 optionnel : boosts réservés aux auteurs publiés (pas de mur total en V2.0)

---

## 4. Standard de publication (figé V2.0)

| Critère | Règle |
|---|---|
| Nb exercices | Min **20** · recommandé 30–80 · max **150** |
| Titre | Obligatoire, 5–60 car. |
| Description | Obligatoire, ≥ **40** car. |
| Photo couverture | Recommandée (JPG/PNG/WebP, 16:9 ou 1:1, ~2 Mo max). Absente = warning + **downrank** (publish OK) |
| Sport / tags | ≥ 1 |
| Médias exos | ≥ **60 %** avec démo — **bloquant** |
| Doublons | Interdits |
| Sources | Uniquement exos `published` du coach |

---

## 5. Points Krid

### Gains (indicatif)
| Action | Points |
|---|---|
| Publier pack valide | +50 (1× / pack) |
| Récupération unique | +20 |
| Palier 10 / 50 / 100 récupérations | +30 / +100 / +250 |
| (V2.1) Qualité note / pack gardé 30 j | +10 |

Receveur : **ne dépense pas** de points en V2.0.

### Catalogue d’avantages (évolutif)
1. **Statut** — badges, classement, boost découverte, compteur sur fiche
2. **Crédits produit** — Go stockage, slots clients, crédit mois d’abo, mise en avant pack 7 j, early custom
3. **Perks** — betas, support prio, shortlist Studio, communauté

Règles : points ≠ argent · 1 crédit / coach / pack · anti-farm (comptes coach actifs) · pas de revente entre coachs.

---

## 6. Droits

- Deep-copy : le receveur modifie librement sa copie
- Attribution visible du coach source
- Re-partage : autorisé en V2.0 uniquement comme **nouveau pack** du receveur (pas de mirror live)
- Retrait feed : OK ; copies déjà prises restent

---

## 7. Modération

- Signalement → traitement admin Krid
- Quota anti-spam publish (ex. N packs / jour) en V2.1 si besoin
- Seed Krid + early coaches “Pioneer” pour cold start

---

## 8. Mise en forme UI (app)

### Hub
- Header : titre · points · CTA Créer un pack
- Tabs : Découvrir | Mes packs | Contributeurs
- Filtres (sport, taille) + tri (populaires, récents, points)
- Grille cartes 2–3 col

### Carte pack
- Cover 16:9 (ou placeholder)
- Titre · badge nb exos · récupérations
- Auteur · chips tags
- Description 2 lignes max
- Carte cliquable → aperçu

### Aperçu
- Cover + titre + auteur + points + tags
- Description complète
- Checklist standard (nb exos, % médias)
- CTA Récupérer
- Liste exos read-only (vignette + nom)

### Compose (3 étapes)
1. Sélection exos  
2. Présentation (titre, description, photo, tags) + preview carte  
3. Contrôle standard → Publier  

---

## 9. Page site `/bibliotheque-exercices-gratuite`

Discours **marketing** uniquement :
- Collaboration entre coachs, spécialités variées
- Avantages in-app / rentabiliser l’abonnement
- Espaces images coaches qui collaborent + espaces vidéo
- **Ne pas** nommer la section app « Réseau » ni détailler le fonctionnement technique

---

## 10. Métriques succès (V2)

- Packs publiés / mois
- Recover rate (vues → récupérations)
- % nouveaux coachs qui récupèrent un pack &lt; J7
- % qui publient un pack &lt; J30
- Points distribués vs redeem (quand catalogue avantages live)
