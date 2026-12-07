'use client'

import { useRef, useState } from 'react'
import { useFormStatus } from 'react-dom'

import { deleteBilanBatchDeletableAction } from '@/src/app/clients/bilans/actions'
import { FluidSpinner } from '@/src/components/admin/FluidSpinner'
import { ConfirmDialog, IconButton, IconTrash } from '@/src/components/ui'

function Submit({ count }: { count: number }) {
  const { pending } = useFormStatus()
  return (
    <IconButton
      type="submit"
      label={`Supprimer ${count} bilan${count > 1 ? 's' : ''} non rempli${count > 1 ? 's' : ''}`}
      tone="soft"
      size="sm"
      disabled={pending}
      className="!text-[var(--danger)]"
    >
      {pending ? (
        <FluidSpinner size={14} className="text-[var(--danger)]" />
      ) : (
        <IconTrash size={16} />
      )}
    </IconButton>
  )
}

type Props = {
  batchId: string
  deletableCount: number
  returnTo: string
  className?: string
}

/** Poubelle lot : supprime tous les bilans encore non remplis du batch. */
export function DeleteBilanBatchButton({
  batchId,
  deletableCount,
  returnTo,
  className,
}: Props) {
  const [open, setOpen] = useState(false)
  const skipRef = useRef(false)
  const formRef = useRef<HTMLFormElement | null>(null)

  if (deletableCount < 1) return null

  const msg = `Supprimer ${deletableCount} bilan${deletableCount > 1 ? 's' : ''} non rempli${
    deletableCount > 1 ? 's' : ''
  } de ce lot ? Les bilans déjà remplis sont conservés.`

  return (
    <>
      <form
        ref={formRef}
        action={deleteBilanBatchDeletableAction}
        className={className}
        onSubmit={(e) => {
          if (skipRef.current) {
            skipRef.current = false
            return
          }
          e.preventDefault()
          setOpen(true)
        }}
      >
        <input type="hidden" name="batch_id" value={batchId} />
        <input type="hidden" name="return_to" value={returnTo} />
        <Submit count={deletableCount} />
      </form>
      <ConfirmDialog
        open={open}
        title="Supprimer le lot"
        message={msg}
        confirmLabel="Supprimer"
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false)
          skipRef.current = true
          formRef.current?.requestSubmit()
        }}
      />
    </>
  )
}
