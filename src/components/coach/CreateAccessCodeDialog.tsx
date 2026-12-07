'use client'

import { useEffect, useId, useMemo, useState } from 'react'

import { createAccessCodeAction } from '@/src/app/profile/codes/actions'
import {
  Button,
  Dialog,
  EmptyState,
  PendingFormButton,
  daFieldClass,
  daSelectClass,
} from '@/src/components/ui'
import { formatPriceCents } from '@/src/lib/prestations/modules'

export type AccessPrestationOption = {
  id: string
  name: string
  price_cents: number
  pricing_type: string
}


export function CreateAccessCodeDialog({ prestations }: { prestations: AccessPrestationOption[] }) {
  const titleId = useId()
  const [open, setOpen] = useState(false)
  const [prestationId, setPrestationId] = useState('')
  const [amountEuros, setAmountEuros] = useState('')

  const selected = useMemo(
    () => prestations.find((p) => p.id === prestationId) ?? null,
    [prestations, prestationId],
  )

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  function openDialog() {
    setPrestationId(prestations[0]?.id ?? '')
    const first = prestations[0]
    setAmountEuros(first ? (first.price_cents / 100).toFixed(2) : '')
    setOpen(true)
  }

  function onPrestaChange(id: string) {
    setPrestationId(id)
    const p = prestations.find((x) => x.id === id)
    if (p) setAmountEuros((p.price_cents / 100).toFixed(2))
  }

  const amountCents = Math.round(Number.parseFloat(amountEuros.replace(',', '.')) * 100)
  const amountValid = Number.isFinite(amountCents) && amountCents >= 0

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        onClick={openDialog}
        disabled={!prestations.length}
        className="!rounded-lg !px-3 !py-2 text-sm font-bold"
      >
        Accès app
      </Button>

      {open ? (
        <Dialog open title="Code d’accès app" titleId={titleId} onClose={() => setOpen(false)}>
          <p className="mb-4 text-sm text-[color:var(--muted)]">
            Envoie un code à ton client pour qu’il accède à l’app. Indique le montant perçu pour
            le suivre en compta. 1 usage · 24 h.
          </p>
          {!prestations.length ? (
            <EmptyState bordered={false} className="!px-0 !py-2" title="Aucune presta active" />
          ) : (
            <form action={createAccessCodeAction} className="grid gap-3">
              <label className="grid gap-1 text-sm">
                <span className="font-semibold text-[color:var(--fg)]">Prestation</span>
                <select
                  name="prestation_id"
                  required
                  value={prestationId}
                  onChange={(e) => onPrestaChange(e.target.value)}
                  className={daSelectClass}
                >
                  {prestations.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} · {formatPriceCents(p.price_cents)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-sm">
                <span className="font-semibold text-[color:var(--fg)]">Montant reçu (€)</span>
                <input
                  type="number"
                  name="amount_euros"
                  min={0}
                  step="0.01"
                  required
                  value={amountEuros}
                  onChange={(e) => setAmountEuros(e.target.value)}
                  className={daFieldClass}
                />
                {selected ? (
                  <span className="text-[11px] text-[color:var(--muted)]">
                    Catalogue : {formatPriceCents(selected.price_cents)} · 0 € = offert
                  </span>
                ) : null}
              </label>
              <div className="flex flex-wrap justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="secondary"
                  className="!rounded-lg !px-3 !py-1.5 text-xs"
                  onClick={() => setOpen(false)}
                >
                  Annuler
                </Button>
                <PendingFormButton
                  disabled={!amountValid}
                  pendingLabel="…"
                  className="!rounded-lg !px-4 !py-2 text-sm font-bold"
                >
                  Générer
                </PendingFormButton>
              </div>
            </form>
          )}
        </Dialog>
      ) : null}
    </>
  )
}
