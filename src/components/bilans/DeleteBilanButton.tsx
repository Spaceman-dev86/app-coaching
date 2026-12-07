'use client'

import { useRef, useState } from 'react'
import { useFormStatus } from 'react-dom'

import { deleteBilanInstanceAction } from '@/src/app/clients/bilans/actions'
import { FluidSpinner } from '@/src/components/admin/FluidSpinner'
import { ConfirmDialog, IconButton, IconTrash } from '@/src/components/ui'

function Submit() {
  const { pending } = useFormStatus()
  return (
    <IconButton
      type="submit"
      label="Supprimer"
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
  instanceId: string
  returnTo: string
  className?: string
}

export function DeleteBilanButton({ instanceId, returnTo, className }: Props) {
  const [open, setOpen] = useState(false)
  const skipRef = useRef(false)
  const formRef = useRef<HTMLFormElement | null>(null)

  return (
    <>
      <form
        ref={formRef}
        action={deleteBilanInstanceAction}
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
        <input type="hidden" name="instance_id" value={instanceId} />
        <input type="hidden" name="return_to" value={returnTo} />
        <Submit />
      </form>
      <ConfirmDialog
        open={open}
        title="Supprimer le bilan"
        message="Supprimer ce bilan ? Le client ne pourra plus y répondre."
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
