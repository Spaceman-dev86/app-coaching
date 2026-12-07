'use client'

import { useRef, useState } from 'react'
import { useFormStatus } from 'react-dom'

import { ConfirmDialog } from '@/src/components/ui'

type Props = {
  label?: string
}

export function DriveConfirmArchiveButton({ label = 'Archiver' }: Props) {
  const { pending } = useFormStatus()
  const [open, setOpen] = useState(false)
  const skipRef = useRef(false)
  const btnRef = useRef<HTMLButtonElement | null>(null)

  return (
    <>
      <button
        type="submit"
        disabled={pending}
        className="text-xs font-semibold text-[var(--danger)] hover:underline disabled:opacity-60"
        onClick={(e) => {
          if (skipRef.current) {
            skipRef.current = false
            return
          }
          e.preventDefault()
          btnRef.current = e.currentTarget
          setOpen(true)
        }}
      >
        {pending ? 'Archivage…' : label}
      </button>
      <ConfirmDialog
        open={open}
        title="Archiver"
        message="Archiver cet élément ? Il disparaîtra de la liste (contenu inclus pour un dossier)."
        confirmLabel="Archiver"
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false)
          skipRef.current = true
          btnRef.current?.click()
        }}
      />
    </>
  )
}
