'use client'

import { useState } from 'react'
import { useFormStatus } from 'react-dom'

import { startFitnessPlanAction } from '../../app/c/[slug]/actions'
import { contrastBrandFg } from '../../lib/coach/clientBrandTheme'
import { localTodayIso } from '../../lib/client-portal/planSessions'
import { Dialog } from '@/src/components/ui/Dialog'

type Props = {
  slug: string
  planId: string
  returnTo: string
  primaryColor: string
  programTitle: string
  /** false = mode séances / slots (pas un vrai planning calendrier). */
  isCalendar?: boolean
}

const fieldClass =
  'w-full rounded-xl border border-[var(--border)] bg-[var(--accent)] px-3 py-2 text-sm text-[color:var(--fg)] outline-none focus:border-[var(--brand)]'

function ConfirmStartButton({
  primaryColor,
  brandFg,
}: {
  primaryColor: string
  brandFg: string
}) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg px-3 py-2 text-xs font-bold on-brand disabled:opacity-70"
      style={{ backgroundColor: primaryColor, color: brandFg }}
    >
      {pending ? 'Démarrage…' : 'Confirmer'}
    </button>
  )
}

export function StartFitnessPlanButton({
  slug,
  planId,
  returnTo,
  primaryColor,
  programTitle,
  isCalendar = true,
}: Props) {
  const [open, setOpen] = useState(false)
  const brandFg = contrastBrandFg(primaryColor)
  const todayIso = localTodayIso()

  const dialogTitle = isCalendar ? 'Jour de démarrage' : 'Démarrer le plan'
  const dialogBody = isCalendar ? (
    <p className="mb-3 text-sm text-[color:var(--muted)]">
      Choisis le jour où commence{' '}
      <strong className="text-[color:var(--fg)]">{programTitle}</strong>. Les séances
      se calent sur le calendrier à partir de cette date.
    </p>
  ) : (
    <p className="mb-3 text-sm text-[color:var(--muted)]">
      Tu démarres{' '}
      <strong className="text-[color:var(--fg)]">{programTitle}</strong>. Les séances
      s’enchaînent dans l’ordre — tu les fais quand tu veux, sans date imposée.
    </p>
  )

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg px-3 py-1.5 text-xs font-bold on-brand"
        style={{ backgroundColor: primaryColor, color: brandFg }}
      >
        Démarrer le plan
      </button>

      <Dialog
        open={open}
        title={dialogTitle}
        titleId={`start-plan-${planId}`}
        onClose={() => setOpen(false)}
        maxWidthClass="max-w-md"
        align="center"
        brandColor={primaryColor}
        brandFg={brandFg}
      >
        {dialogBody}
        <form action={startFitnessPlanAction} className="grid gap-3">
          <input type="hidden" name="slug" value={slug} />
          <input type="hidden" name="plan_id" value={planId} />
          <input type="hidden" name="return_to" value={returnTo} />
          {isCalendar ? (
            <label className="grid gap-1.5">
              <span className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                Date de démarrage
              </span>
              <input
                name="start_date"
                type="date"
                required
                defaultValue={todayIso}
                className={fieldClass}
              />
            </label>
          ) : (
            <input type="hidden" name="start_date" value={todayIso} />
          )}
          <div className="mt-1 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg border border-[var(--border)] bg-[var(--accent)] px-3 py-2 text-xs font-bold text-[color:var(--fg)]"
            >
              Annuler
            </button>
            <ConfirmStartButton primaryColor={primaryColor} brandFg={brandFg} />
          </div>
        </form>
      </Dialog>
    </>
  )
}
