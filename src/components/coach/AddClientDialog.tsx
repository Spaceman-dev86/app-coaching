'use client'

import { useId, useState } from 'react'
import { useFormStatus } from 'react-dom'

import { createClientAction } from '@/src/app/clients/actions'
import { Button, Dialog, IconButton, IconPlus } from '@/src/components/ui'

function SubmitCreate() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending} className="!rounded-lg !px-4 !py-2 text-sm font-bold">
      {pending ? 'Création…' : 'Créer'}
    </Button>
  )
}

export function AddClientDialog() {
  const titleId = useId()
  const [open, setOpen] = useState(false)

  return (
    <>
      <IconButton
        type="button"
        label="Ajouter un client"
        tone="solid"
        size="md"
        onClick={() => setOpen(true)}
      >
        <IconPlus size={20} />
      </IconButton>

      <Dialog
        open={open}
        title="Ajouter un client"
        titleId={titleId}
        onClose={() => setOpen(false)}
        maxWidthClass="max-w-md"
      >
        <form action={createClientAction} className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm sm:col-span-2">
            <span className="font-semibold">Email *</span>
            <input
              name="email"
              type="email"
              required
              autoFocus
              placeholder="client@email.com"
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-semibold">Prénom</span>
            <input
              name="first_name"
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-semibold">Nom</span>
            <input
              name="last_name"
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm sm:col-span-2">
            <span className="font-semibold">Téléphone</span>
            <input
              name="phone"
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2"
            />
          </label>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setOpen(false)}
              className="!rounded-lg !px-4 !py-2 text-sm"
            >
              Annuler
            </Button>
            <SubmitCreate />
          </div>
        </form>
      </Dialog>
    </>
  )
}
