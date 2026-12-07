# Design (rappel court)

Source complète : `/admin/design` + `.cursor/rules/design-system.mdc` + `src/app/globals.css`.

## Produit
- Admin / Coach : dark défaut, light dispo
- App client : DA du coach, base dark

## Tokens (obligatoire)
- Couleurs via `--brand`, `--brand-fg`, `--fg`, `--muted`, `--border`, `--surface`
- Sur fond brand : `text-[var(--brand-fg)]` ou `.on-brand` — **jamais** `text-white` en dark
- Pastilles showroom / client : `ShowroomTag` (solid = brand + brand-fg) — `/admin/design#showroom-tags`
- Boutons : composants `@/components/ui` (mist/beam dark · cta/secondary light)
- Ombres : `shadow-da-sm` / `shadow-da-md` / `shadow-da-brand`

## Bibliothèque UI coach
- `/admin/design` → TOC « Bibliothèque UI coach »
- **Propositions** (`#lib-proposals`) : doublons à uniformiser, lots de 3 — valider avant d’implémenter
- Save / erreurs : `#lib-save` + skill `coach-ux-feedback` + rule `app-fluidity`
- Feedback : **pastilles** (`StatusPastille`, `--status-ok|warn|bad`)
- Données : `src/lib/design/coachUiInventory.ts` (`UI_UNIFORM_LOTS`)

## Copy
- Français
- Marque : **Krid**
