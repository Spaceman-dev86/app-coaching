'use client'

import { useMemo } from 'react'
import { useSearchParams } from 'next/navigation'

import { EphemeralFlash, type FlashItem } from '@/src/components/ui'

/** Messages pour ?ok=… admin → pastille éphémère (pas DaBanner sticky). */
const DEFAULT_OK: Record<string, { tone: FlashItem['tone']; message: string }> = {
  saved: { tone: 'success', message: 'Enregistré' },
  published: { tone: 'success', message: 'Publié' },
  draft: { tone: 'success', message: 'Brouillon' },
  deleted: { tone: 'success', message: 'Supprimé' },
  rights: { tone: 'success', message: 'Droits mis à jour' },
  type: { tone: 'success', message: 'Type créé' },
  type_deleted: { tone: 'success', message: 'Type supprimé' },
  sport: { tone: 'success', message: 'Sport créé' },
  sport_deleted: { tone: 'success', message: 'Sport supprimé' },
  unit: { tone: 'success', message: 'Unité créée' },
  unit_deleted: { tone: 'success', message: 'Unité archivée' },
  created: { tone: 'success', message: 'Créé' },
  name: { tone: 'success', message: 'Nom mis à jour' },
  password: { tone: 'success', message: 'Mot de passe mis à jour' },
  closed: { tone: 'success', message: 'Ticket fermé' },
  reopened: { tone: 'success', message: 'Ticket rouvert' },
  relanced: { tone: 'success', message: 'Relancé' },
  attached: { tone: 'success', message: 'Bloc rattaché' },
  email_pending: {
    tone: 'warning',
    message: 'Confirme le nouvel e-mail via le lien reçu.',
  },
  notes: { tone: 'success', message: 'Notes enregistrées' },
  suspend: { tone: 'success', message: 'Compte suspendu + ticket SAV' },
  unsuspend: { tone: 'success', message: 'Suspension levée' },
  reset: { tone: 'success', message: 'E-mail reset MDP envoyé' },
  nudged: { tone: 'success', message: 'Coach relancé' },
  updated: { tone: 'success', message: 'Mis à jour' },
  unpublished: { tone: 'success', message: 'Dépublié' },
  folder_created: { tone: 'success', message: 'Dossier créé' },
  folder_deleted: { tone: 'success', message: 'Dossier supprimé' },
  to_coach: { tone: 'success', message: 'Déplacé vers biblio coach' },
  to_trainly: { tone: 'success', message: 'Déplacé vers catalogue plateforme' },
  review: { tone: 'success', message: 'Envoyé en review' },
}

/** Soft flash ~5s depuis query params admin. */
export function AdminQueryFlash({
  overrides,
  omitOkValues,
  extraItems,
}: {
  overrides?: Partial<Record<string, { tone: FlashItem['tone']; message: string } | null>>
  /** Valeurs `ok=` à ignorer (ex. saved après CTA redirect). */
  omitOkValues?: string[]
  /** Flash additionnel (ex. attachBlock). */
  extraItems?: FlashItem[]
} = {}) {
  const sp = useSearchParams()

  const items = useMemo(() => {
    const map = { ...DEFAULT_OK, ...overrides }
    const omit = new Set(omitOkValues ?? [])
    const list: FlashItem[] = []

    const err = sp.get('error')
    if (err) {
      list.push({
        id: 'error',
        tone: 'danger',
        message: decodeURIComponent(err),
      })
    }

    const ok = sp.get('ok')
    if (ok && !omit.has(ok) && map[ok]) {
      list.push({ id: `ok-${ok}`, tone: map[ok]!.tone, message: map[ok]!.message })
    }

    if (extraItems?.length) list.push(...extraItems)

    return list
  }, [sp, overrides, omitOkValues, extraItems])

  return <EphemeralFlash items={items} />
}
