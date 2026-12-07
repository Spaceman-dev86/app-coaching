'use client'

import { Dialog, EmptyState, PendingFormButton } from '@/src/components/ui'
import {
  durationMinutes,
  formatRdvDuration,
  formatRdvWhen,
  RDV_MODALITY_LABELS,
  RDV_STATUS_LABELS,
} from '@/src/lib/calendar/rdv'
import { respondCoachRdvAction } from '@/src/app/calendar/actions'
import type { CoachCalEvent } from './calendarUi'

type Props = {
  open: boolean
  events: CoachCalEvent[]
  onClose: () => void
}

export function CoachRdvQueueModal({ open, events, onClose }: Props) {
  return (
    <Dialog
      open={open}
      title={`À traiter (${events.length})`}
      titleId="rdv-queue-title"
      onClose={onClose}
      maxWidthClass="max-w-md"
    >
      {!events.length ? (
        <EmptyState bordered={false} className="!px-0 !py-4" title="Aucune demande en attente" />
      ) : (
        <ul className="grid gap-2">
          {events.map((ev) => {
            const mins = durationMinutes(ev.starts_at, ev.ends_at)
            return (
              <li
                key={ev.id}
                className="rounded-[var(--radius-sm)] border border-[var(--warning-border)] bg-[var(--warning-bg)] p-3"
              >
                <p className="text-sm font-extrabold text-[color:var(--fg)]">{ev.title}</p>
                <p className="text-xs text-[color:var(--muted)]">{ev.clientName}</p>
                <p className="mt-1 text-xs font-semibold text-[color:var(--fg)]">
                  {[
                    formatRdvWhen(ev.starts_at),
                    formatRdvDuration(mins),
                    ev.modality ? RDV_MODALITY_LABELS[ev.modality] : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                <span className="mt-1 inline-block text-[10px] font-bold uppercase tracking-wide text-[color:var(--warning)]">
                  {RDV_STATUS_LABELS.requested}
                </span>
                <div className="mt-2 flex gap-2">
                  <form action={respondCoachRdvAction} className="flex-1">
                    <input type="hidden" name="event_id" value={ev.id} />
                    <input type="hidden" name="decision" value="accepted" />
                    <PendingFormButton size="sm" className="w-full !rounded-[var(--radius-sm)]" pendingLabel="…">
                      Accepter
                    </PendingFormButton>
                  </form>
                  <form action={respondCoachRdvAction} className="flex-1">
                    <input type="hidden" name="event_id" value={ev.id} />
                    <input type="hidden" name="decision" value="refused" />
                    <PendingFormButton
                      variant="secondary"
                      size="sm"
                      className="w-full !rounded-[var(--radius-sm)]"
                      pendingLabel="…"
                    >
                      Refuser
                    </PendingFormButton>
                  </form>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Dialog>
  )
}
