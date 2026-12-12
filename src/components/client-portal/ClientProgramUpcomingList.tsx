'use client'

import Link from 'next/link'
import { useState } from 'react'

import {
  sessionDisplayTitle,
  type SessionOutlineLine,
} from '../../lib/client-portal/planSessions'
import type { SessionListEntry } from './ClientProgramSessionsList'

type Props = {
  slug: string
  primaryColor: string
  weekLabel: string
  entries: SessionListEntry[]
  planStarted: boolean
}

export function ClientProgramUpcomingList({
  slug,
  primaryColor,
  weekLabel,
  entries,
  planStarted,
}: Props) {
  const [openId, setOpenId] = useState<string | null>(null)

  if (!entries.length) {
    return (
      <p className="mt-3 text-sm text-[color:var(--muted)]">
        Aucune séance cette semaine.
      </p>
    )
  }

  function toggle(id: string) {
    setOpenId((prev) => (prev === id ? null : id))
  }

  return (
    <div className="mt-3 grid gap-2">
      <p className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
        {weekLabel}
      </p>
      <ul className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--accent)]">
        {entries.map((entry, index) => {
          const title = sessionDisplayTitle(entry.session, { indexInWeek: index })
          const rowBorder = index > 0 ? 'border-t border-[var(--border)]' : ''
          const open = openId === entry.session.id
          const dateLabel = entry.dateIso
            ? new Date(`${entry.dateIso}T12:00:00`).toLocaleDateString('fr-FR', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
              })
            : null

          const statusHint = !planStarted
            ? 'Démarre le plan pour ouvrir'
            : entry.status === 'done'
              ? [dateLabel, 'Terminée'].filter(Boolean).join(' · ')
              : entry.status === 'pas_fait'
                ? [dateLabel, 'Non fait — encore ouverte'].filter(Boolean).join(' · ')
                : entry.status === 'en_cours'
                  ? 'En cours'
                  : dateLabel

          const href =
            planStarted && entry.status !== 'done'
              ? entry.status === 'en_cours' && entry.runId
                ? `/c/${slug}/programme/seance/${entry.session.id}?run=${entry.runId}`
                : `/c/${slug}/programme/seance/${entry.session.id}`
              : null

          const cta =
            entry.status === 'en_cours'
              ? 'Continuer →'
              : entry.status === 'done'
                ? null
                : entry.status === 'pas_fait'
                  ? 'Faire quand même →'
                  : planStarted
                    ? 'Ouvrir →'
                    : null

          return (
            <li key={entry.session.id} className={rowBorder}>
              <button
                type="button"
                onClick={() => toggle(entry.session.id)}
                aria-expanded={open}
                className="flex w-full items-start justify-between gap-3 px-3.5 py-3 text-left transition hover:bg-[var(--surface)]/60"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[color:var(--fg)]">{title}</p>
                  {statusHint ? (
                    <p className="mt-0.5 text-xs text-[color:var(--muted)]">{statusHint}</p>
                  ) : null}
                </div>
                <div className="flex shrink-0 items-center gap-2 pt-0.5">
                  {entry.status === 'done' ? (
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-600 ring-1 ring-emerald-500/25">
                      Fait
                    </span>
                  ) : null}
                  {entry.status === 'pas_fait' ? (
                    <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-600 ring-1 ring-amber-500/25">
                      Non fait
                    </span>
                  ) : null}
                  {entry.status === 'en_cours' ? (
                    <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sky-600 ring-1 ring-sky-500/25">
                      En cours
                    </span>
                  ) : null}
                  {entry.status === 'todo' && planStarted ? (
                    <span className="rounded-full bg-[var(--brand)]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[color:var(--fg)] ring-1 ring-[var(--brand)]/25">
                      À faire
                    </span>
                  ) : null}
                  <span
                    className="text-xs font-bold text-[color:var(--muted)] transition"
                    style={{ transform: open ? 'rotate(180deg)' : undefined }}
                    aria-hidden
                  >
                    ▾
                  </span>
                </div>
              </button>

              {open ? (
                <div className="border-t border-[var(--border)]/70 bg-[var(--surface)]/35 px-3.5 pb-3 pt-2.5">
                  {entry.outline.length ? (
                    <OutlineLines lines={entry.outline} primaryColor={primaryColor} />
                  ) : (
                    <p className="text-xs text-[color:var(--muted)]">
                      Composition à venir.
                    </p>
                  )}

                  {href && cta ? (
                    <Link
                      href={href}
                      className="mt-3 inline-block text-sm font-bold"
                      style={{ color: primaryColor }}
                    >
                      {cta}
                    </Link>
                  ) : null}

                  {!planStarted ? (
                    <p className="mt-2 text-xs text-[color:var(--muted)]">
                      Démarre le plan depuis l’accueil pour lancer cette séance.
                    </p>
                  ) : null}
                </div>
              ) : null}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function OutlineLines({
  lines,
  primaryColor,
}: {
  lines: SessionOutlineLine[]
  primaryColor: string
}) {
  return (
    <ul className="grid gap-2">
      {lines.map((line, i) => (
        <li key={`${line.kind}-${i}-${line.title}`} className="min-w-0">
          <div className="flex items-baseline gap-2 text-xs">
            <span
              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
              style={{
                backgroundColor:
                  line.kind === 'block'
                    ? `color-mix(in srgb, ${primaryColor} 55%, var(--fg))`
                    : primaryColor,
              }}
              aria-hidden
            />
            <div className="min-w-0">
              <p className="font-medium text-[color:var(--fg)]">
                {line.title}
                {line.kind === 'block' ? (
                  <span className="ml-1.5 text-[9px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
                    Bloc
                  </span>
                ) : null}
              </p>
              {line.detail ? (
                <p className="mt-0.5 text-[11px] leading-snug text-[color:var(--muted)]">
                  {line.detail}
                </p>
              ) : null}
            </div>
          </div>
          {line.children?.length ? (
            <ul className="mt-1.5 grid grid-cols-2 gap-x-2 gap-y-1.5 border-l border-[var(--border)] pl-2.5">
              {line.children.map((child, j) => (
                <li key={`${child.title}-${j}`} className="min-w-0 text-[11px]">
                  <p className="font-medium leading-snug text-[color:var(--fg)]/90">
                    {child.title}
                  </p>
                  {child.detail ? (
                    <p className="mt-0.5 leading-snug text-[color:var(--muted)]">
                      {child.detail}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
