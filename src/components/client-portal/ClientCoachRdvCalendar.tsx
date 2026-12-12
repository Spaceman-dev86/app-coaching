'use client'

import { useMemo, useState } from 'react'

import {
  cancelClientRdvAction,
  requestRdvAction,
  respondRdvAction,
} from '@/src/app/c/[slug]/calendrier/actions'
import { SoftIconBell } from '@/src/components/design/clientPortalSoftIcons'
import { Dialog } from '@/src/components/ui/Dialog'
import {
  durationMinutes,
  formatRdvDuration,
  formatRdvWhen,
  isRdvPast,
  RDV_MODALITY_LABELS,
  RDV_STATUS_LABELS,
} from '@/src/lib/calendar/rdv'
import { contrastBrandFg } from '@/src/lib/coach/clientBrandTheme'
import type { CoachRdvEvent } from '@/src/lib/client-portal/coachRdv'
import {
  addDays,
  buildWeekDays,
  parseIsoDate,
  startOfWeekMonday,
  toIsoDate,
  weekRangeLabel,
} from '@/src/lib/client-portal/weekCalendar'

export type { CoachRdvEvent }

type Props = {
  slug: string
  primaryColor: string
  events: CoachRdvEvent[]
  initialWeekStartIso?: string
}

function eventMeta(ev: CoachRdvEvent) {
  const mins = durationMinutes(ev.starts_at, ev.ends_at)
  return [
    formatRdvWhen(ev.starts_at),
    formatRdvDuration(mins),
    ev.modality ? RDV_MODALITY_LABELS[ev.modality] : null,
    ev.location,
  ]
    .filter(Boolean)
    .join(' · ')
}

export function ClientCoachRdvCalendar({
  slug,
  primaryColor,
  events,
  initialWeekStartIso,
}: Props) {
  const todayIso = toIsoDate(new Date())
  const brandFg = contrastBrandFg(primaryColor)
  const returnTo = `/c/${slug}/coach`

  const [weekStartIso, setWeekStartIso] = useState(
    initialWeekStartIso ?? toIsoDate(startOfWeekMonday(new Date()))
  )
  const [proposeOpen, setProposeOpen] = useState(false)
  const [detail, setDetail] = useState<CoachRdvEvent | null>(null)

  const weekStart = useMemo(() => parseIsoDate(weekStartIso), [weekStartIso])
  const days = useMemo(() => buildWeekDays(weekStart, todayIso), [weekStart, todayIso])

  const toRespond = useMemo(
    () =>
      events.filter(
        (e) => e.status === 'pending' && !isRdvPast({ starts_at: e.starts_at, ends_at: e.ends_at })
      ),
    [events]
  )
  const awaitingCoach = useMemo(
    () =>
      events.filter(
        (e) =>
          e.status === 'requested' && !isRdvPast({ starts_at: e.starts_at, ends_at: e.ends_at })
      ),
    [events]
  )

  /** Confirmés futurs uniquement — pastilles calendrier. */
  const confirmedFuture = useMemo(
    () =>
      events.filter(
        (e) =>
          e.status === 'accepted' && !isRdvPast({ starts_at: e.starts_at, ends_at: e.ends_at })
      ),
    [events]
  )

  /** Prochain RDV (confirmé ou en attente), le plus proche. */
  const nextRdv = useMemo(() => {
    const upcoming = events
      .filter(
        (e) =>
          (e.status === 'accepted' || e.status === 'pending' || e.status === 'requested') &&
          !isRdvPast({ starts_at: e.starts_at, ends_at: e.ends_at }),
      )
      .slice()
      .sort((a, b) => {
        const ta = a.starts_at ? new Date(a.starts_at).getTime() : Number.POSITIVE_INFINITY
        const tb = b.starts_at ? new Date(b.starts_at).getTime() : Number.POSITIVE_INFINITY
        return ta - tb
      })
    return upcoming[0] ?? null
  }, [events])

  const dotsByDay = useMemo(() => {
    const map = new Map<string, CoachRdvEvent[]>()
    for (const e of confirmedFuture) {
      const list = map.get(e.dateIso) ?? []
      list.push(e)
      map.set(e.dateIso, list)
    }
    return map
  }, [confirmedFuture])

  function openDay(dayIso: string) {
    const list = dotsByDay.get(dayIso) ?? []
    if (!list.length) return
    setDetail(list[0]!)
  }

  const fieldClass =
    'rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[color:var(--fg)]'

  return (
    <div className="grid gap-4">
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold" style={{ color: primaryColor }}>
            Calendrier
          </h2>
          <button
            type="button"
            onClick={() => setProposeOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--accent)]"
            style={{ color: primaryColor }}
            aria-label="Proposer un RDV"
            title="Proposer un RDV"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
              <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
              <path d="M8 3.5v3M16 3.5v3M3.5 9.5h17" strokeLinecap="round" />
              <path d="M12 13v4M10 15h4" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            className="rounded-lg px-2 py-1 text-xs font-bold text-[color:var(--muted)]"
            onClick={() => setWeekStartIso(toIsoDate(addDays(weekStart, -7)))}
          >
            ‹
          </button>
          <p className="text-[11px] font-semibold text-[color:var(--muted)]">
            {weekRangeLabel(weekStart)}
          </p>
          <button
            type="button"
            className="rounded-lg px-2 py-1 text-xs font-bold text-[color:var(--muted)]"
            onClick={() => setWeekStartIso(toIsoDate(addDays(weekStart, 7)))}
          >
            ›
          </button>
        </div>

        <div className="mt-3 grid grid-cols-7 gap-1">
          {days.map((day) => {
            const dayEvents = dotsByDay.get(day.iso) ?? []
            const hasRdv = dayEvents.length > 0
            const clickable = hasRdv
            return (
              <button
                key={day.iso}
                type="button"
                disabled={!clickable}
                onClick={() => openDay(day.iso)}
                className={`flex flex-col items-center gap-1 rounded-xl px-0.5 py-2 ${
                  day.isToday ? 'ring-1 ring-[var(--border)]' : ''
                } ${clickable ? 'cursor-pointer hover:bg-[var(--accent)]' : 'cursor-default'}`}
                style={day.isToday ? { background: `${primaryColor}14` } : undefined}
              >
                <span className="text-[9px] font-bold uppercase text-[color:var(--muted)]">
                  {day.label}
                </span>
                <span
                  className="text-sm font-extrabold tabular-nums"
                  style={{ color: day.isToday ? primaryColor : 'var(--fg)' }}
                >
                  {day.dayNum}
                </span>
                <span className="flex h-1.5 gap-0.5">
                  {hasRdv ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                  ) : (
                    <span className="h-1.5 w-1.5" />
                  )}
                </span>
              </button>
            )
          })}
        </div>

        {!confirmedFuture.length ? (
          <p className="mt-3 text-xs text-[color:var(--muted)]">
            Les RDV confirmés apparaissent ici avec une pastille.
          </p>
        ) : null}
      </section>

      {nextRdv ? (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
          <div className="flex items-start gap-3">
            <SoftIconBell size={28} className="shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                  Prochain RDV
                </p>
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
                  style={{
                    backgroundColor: `${primaryColor}18`,
                    color: primaryColor,
                  }}
                >
                  {RDV_STATUS_LABELS[nextRdv.status]}
                </span>
              </div>
              <p className="mt-1 font-semibold text-[color:var(--fg)]">{nextRdv.title}</p>

              <ul className="mt-2.5 grid gap-1 border-t border-[var(--border)]/60 pt-2.5 text-xs text-[color:var(--fg)]/85">
                {nextRdv.starts_at ? (
                  <li>
                    <span className="text-[color:var(--muted)]">Quand · </span>
                    {formatRdvWhen(nextRdv.starts_at)}
                  </li>
                ) : null}
                {formatRdvDuration(durationMinutes(nextRdv.starts_at, nextRdv.ends_at)) ? (
                  <li>
                    <span className="text-[color:var(--muted)]">Durée · </span>
                    {formatRdvDuration(durationMinutes(nextRdv.starts_at, nextRdv.ends_at))}
                  </li>
                ) : null}
                {nextRdv.modality ? (
                  <li>
                    <span className="text-[color:var(--muted)]">Modalité · </span>
                    {RDV_MODALITY_LABELS[nextRdv.modality]}
                  </li>
                ) : null}
                {nextRdv.location?.trim() ? (
                  <li>
                    <span className="text-[color:var(--muted)]">Lieu · </span>
                    {nextRdv.location.trim()}
                  </li>
                ) : null}
              </ul>

              {nextRdv.notes?.trim() ? (
                <p className="mt-2 text-xs leading-relaxed text-[color:var(--muted)]">
                  {nextRdv.notes.trim()}
                </p>
              ) : null}
              {nextRdv.client_message?.trim() ? (
                <p className="mt-2 rounded-lg bg-[var(--accent)]/50 px-2.5 py-2 text-xs leading-relaxed text-[color:var(--fg)]/80 ring-1 ring-[var(--border)]/50">
                  <span className="font-semibold text-[color:var(--muted)]">Message · </span>
                  {nextRdv.client_message.trim()}
                </p>
              ) : null}
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-[var(--border)]/80 bg-[var(--accent)]/25 px-4 py-3">
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
            Prochain RDV
          </p>
          <p className="mt-1 text-sm text-[color:var(--muted)]">
            Aucun rendez-vous à venir. Propose un créneau avec +.
          </p>
        </section>
      )}

      {toRespond.length ? (
        <section className="grid gap-1.5">
          <h2 className="text-[10px] font-extrabold uppercase tracking-wide text-sky-700">
            À répondre ({toRespond.length})
          </h2>
          <ul className="grid gap-1.5">
            {toRespond.map((ev) => (
              <li
                key={ev.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 shadow-da-sm"
              >
                <div className="flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold" style={{ color: primaryColor }}>
                      {ev.title}
                    </p>
                    <p className="truncate text-[11px] text-[color:var(--muted)]">{eventMeta(ev)}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <form action={respondRdvAction}>
                      <input type="hidden" name="slug" value={slug} />
                      <input type="hidden" name="event_id" value={ev.id} />
                      <input type="hidden" name="decision" value="accepted" />
                      <input type="hidden" name="return_to" value={returnTo} />
                      <button
                        type="submit"
                        className="rounded-lg px-2.5 py-1.5 text-[11px] font-bold on-brand"
                        style={{ backgroundColor: primaryColor, color: brandFg }}
                      >
                        OK
                      </button>
                    </form>
                    <form action={respondRdvAction}>
                      <input type="hidden" name="slug" value={slug} />
                      <input type="hidden" name="event_id" value={ev.id} />
                      <input type="hidden" name="decision" value="refused" />
                      <input type="hidden" name="return_to" value={returnTo} />
                      <button
                        type="submit"
                        className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-bold text-red-800"
                      >
                        Non
                      </button>
                    </form>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {awaitingCoach.length ? (
        <section className="grid gap-1.5">
          <h2 className="text-[10px] font-extrabold uppercase tracking-wide text-amber-800">
            En attente ({awaitingCoach.length})
          </h2>
          <ul className="grid gap-1.5">
            {awaitingCoach.map((ev) => (
              <li
                key={ev.id}
                className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 shadow-da-sm"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold" style={{ color: primaryColor }}>
                    {ev.title}
                  </p>
                  <p className="truncate text-[11px] text-[color:var(--muted)]">{eventMeta(ev)}</p>
                </div>
                <form action={cancelClientRdvAction} className="shrink-0">
                  <input type="hidden" name="slug" value={slug} />
                  <input type="hidden" name="event_id" value={ev.id} />
                  <input type="hidden" name="return_to" value={returnTo} />
                  <button
                    type="submit"
                    className="rounded-lg px-2 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50"
                  >
                    Annuler
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <Dialog
        open={proposeOpen}
        title="Proposer un RDV"
        titleId="coach-propose-rdv"
        onClose={() => setProposeOpen(false)}
        maxWidthClass="max-w-md"
        align="center"
      >
        <p className="mb-3 text-xs text-[color:var(--muted)]">
          Date, heure, durée, lieu (physique / visio) et un message optionnel.
        </p>
        <form action={requestRdvAction} className="grid gap-3">
          <input type="hidden" name="slug" value={slug} />
          <input type="hidden" name="return_to" value={returnTo} />
          <input name="title" placeholder="Titre (ex. Bilan)" defaultValue="RDV" className={fieldClass} />
          <div className="grid grid-cols-2 gap-2">
            <input name="date" type="date" required min={todayIso} className={fieldClass} />
            <input name="time" type="time" defaultValue="10:00" required className={fieldClass} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select name="duration_min" defaultValue="60" className={fieldClass}>
              <option value="30">30 min</option>
              <option value="45">45 min</option>
              <option value="60">1 h</option>
              <option value="90">1 h 30</option>
              <option value="120">2 h</option>
            </select>
            <select name="modality" required defaultValue="" className={fieldClass}>
              <option value="" disabled>
                Physique ou Visio…
              </option>
              <option value="physique">Physique</option>
              <option value="visio">Visio</option>
            </select>
          </div>
          <textarea
            name="message"
            rows={3}
            placeholder="Message pour ton coach (optionnel)"
            className={fieldClass}
          />
          <button
            type="submit"
            className="rounded-xl px-4 py-2.5 text-sm font-bold on-brand"
            style={{ backgroundColor: primaryColor, color: brandFg }}
          >
            Envoyer la demande
          </button>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(detail)}
        title={detail?.title ?? 'RDV'}
        titleId="coach-rdv-detail"
        onClose={() => setDetail(null)}
        maxWidthClass="max-w-md"
        align="center"
      >
        {detail ? (
          <div className="grid gap-3">
            <div className="flex items-start gap-3">
              <SoftIconBell size={28} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[color:var(--fg)]">{eventMeta(detail)}</p>
                <p className="mt-1 text-xs text-[color:var(--muted)]">
                  {RDV_STATUS_LABELS[detail.status]}
                </p>
              </div>
            </div>
            {detail.client_message ? (
              <p className="rounded-xl bg-[var(--accent)] px-3 py-2 text-sm text-[color:var(--muted)] ring-1 ring-[var(--border)]">
                {detail.client_message}
              </p>
            ) : null}
            <button
              type="button"
              onClick={() => setDetail(null)}
              className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-bold text-[color:var(--fg)]"
            >
              Fermer
            </button>
          </div>
        ) : null}
      </Dialog>
    </div>
  )
}
