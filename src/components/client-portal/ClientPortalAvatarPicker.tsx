'use client'

import { useRef } from 'react'
import { useFormStatus } from 'react-dom'

import { FluidSpinner } from '@/src/components/admin/FluidSpinner'
import { updateClientAvatarAction } from '@/src/app/c/[slug]/profil/actions'

function AvatarSubmitButton({
  hasAvatar,
  primaryColor,
  brandFg,
  onPick,
}: {
  hasAvatar: boolean
  primaryColor: string
  brandFg: string
  onPick: () => void
}) {
  const { pending } = useFormStatus()
  return (
    <button
      type="button"
      onClick={onPick}
      disabled={pending}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold shadow-da-sm on-brand disabled:opacity-70"
      style={{ backgroundColor: primaryColor, color: brandFg }}
    >
      {pending ? (
        <>
          <FluidSpinner size={12} className="text-[var(--brand-fg)]" />
          Envoi…
        </>
      ) : hasAvatar ? (
        'Changer la photo'
      ) : (
        'Ajouter une photo'
      )}
    </button>
  )
}

/**
 * Un seul CTA. Sur mobile, `accept="image/*"` sans `capture` ouvre le sheet OS
 * (Appareil photo + Galerie / Photothèque).
 */
export function ClientPortalAvatarPicker({
  slug,
  clientId,
  returnTo,
  primaryColor,
  brandFg,
  hasAvatar,
  children,
  /** Header compact : avatar cliquable, sans gros CTA pleine largeur. */
  compact = false,
}: {
  slug: string
  clientId: string
  returnTo: string
  primaryColor: string
  brandFg: string
  hasAvatar: boolean
  children: React.ReactNode
  compact?: boolean
}) {
  const formRef = useRef<HTMLFormElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  function openPicker() {
    inputRef.current?.click()
  }

  return (
    <div
      className={
        compact
          ? 'relative shrink-0'
          : 'flex w-full max-w-xs flex-col items-center gap-3'
      }
    >
      {compact ? (
        <button
          type="button"
          onClick={openPicker}
          className="relative block rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
          aria-label={hasAvatar ? 'Changer la photo' : 'Ajouter une photo'}
        >
          {children}
          <span
            className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full px-2 py-0.5 text-[9px] font-extrabold shadow-da-sm on-brand"
            style={{ backgroundColor: primaryColor, color: brandFg }}
          >
            Photo
          </span>
        </button>
      ) : (
        children
      )}
      <form ref={formRef} action={updateClientAvatarAction} className={compact ? 'contents' : 'w-full'}>
        <input type="hidden" name="slug" value={slug} />
        <input type="hidden" name="client_id" value={clientId} />
        <input type="hidden" name="return_to" value={returnTo} />
        {/* Pas de capture= → iOS/Android proposent caméra + galerie */}
        <input
          ref={inputRef}
          type="file"
          name="avatar"
          accept="image/*"
          className="sr-only"
          tabIndex={-1}
          required
          onChange={() => {
            if (inputRef.current?.files?.length) {
              formRef.current?.requestSubmit()
            }
          }}
        />
        {!compact ? (
          <AvatarSubmitButton
            hasAvatar={hasAvatar}
            primaryColor={primaryColor}
            brandFg={brandFg}
            onPick={openPicker}
          />
        ) : null}
      </form>
    </div>
  )
}
