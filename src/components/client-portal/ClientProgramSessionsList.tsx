import Link from 'next/link'

import type { PreviewSessionRow, PreviewWeekRow } from '../../lib/fetchProgramPreviewStructure'
import {
  sessionDisplayTitle,
  type SessionOutlineLine,
} from '../../lib/client-portal/planSessions'

export type SessionListStatus = 'todo' | 'en_cours' | 'done' | 'pas_fait'

export type SessionListEntry = {
  session: PreviewSessionRow
  outline: SessionOutlineLine[]
  status: SessionListStatus
  runId: string | null
  /** Date affichée (faite → réalisé ; sinon programmé). */
  dateIso: string | null
  /** Date de tri (faite / non fait → action ; sinon programmé). */
  sortIso?: string | null
}

type Props = {
  slug: string
  primaryColor: string
  week: PreviewWeekRow
  entries: SessionListEntry[]
  planStarted: boolean
}

export function ClientProgramSessionsList({
  slug,
  primaryColor,
  week,
  entries,
  planStarted,
}: Props) {
  if (!entries.length) {
    return (
      <p className="mt-3 text-sm text-[color:var(--muted)]">
        Aucune séance cette semaine.
      </p>
    )
  }

  return (
    <div className="mt-4 grid gap-2">
      <p className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
        {week.title?.trim() || `Semaine ${(week.week_order ?? 0) + 1}`}
      </p>
      <ul className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--accent)]">
        {entries.map((entry, index) => {
          const title = sessionDisplayTitle(entry.session, { indexInWeek: index })
          const rowBorder = index > 0 ? 'border-t border-[var(--border)]' : ''
          const dateLabel = entry.dateIso
            ? new Date(`${entry.dateIso}T12:00:00`).toLocaleDateString('fr-FR', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
              })
            : null

          if (!planStarted) {
            return (
              <li key={entry.session.id} className={`px-3.5 py-3 ${rowBorder}`}>
                <p className="font-semibold text-[color:var(--fg)]">{title}</p>
                <p className="mt-0.5 text-xs text-[color:var(--muted)]">
                  Démarre le plan pour ouvrir les séances.
                </p>
                {entry.outline.length ? (
                  <OutlineLines lines={entry.outline} primaryColor={primaryColor} />
                ) : null}
              </li>
            )
          }

          if (entry.status === 'done') {
            return (
              <li key={entry.session.id} className={`px-3.5 py-3 ${rowBorder}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-[color:var(--fg)]">{title}</p>
                    <p className="mt-0.5 text-xs text-[color:var(--muted)]">
                      {[dateLabel, 'Terminée · historique'].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-600 ring-1 ring-emerald-500/25">
                    Fait
                  </span>
                </div>
                {entry.outline.length ? (
                  <OutlineLines lines={entry.outline} primaryColor={primaryColor} />
                ) : null}
              </li>
            )
          }

          const href =
            entry.status === 'en_cours' && entry.runId
              ? `/c/${slug}/programme/seance/${entry.session.id}?run=${entry.runId}`
              : `/c/${slug}/programme/seance/${entry.session.id}`
          const cta = entry.status === 'en_cours' ? 'Continuer →' : 'Voir →'
          const statusHint =
            entry.status === 'en_cours'
              ? 'En cours'
              : dateLabel

          return (
            <li key={entry.session.id} className={rowBorder}>
              <Link
                href={href}
                className="block px-3.5 py-3 text-sm transition hover:bg-[var(--surface)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-[color:var(--fg)]">{title}</p>
                    {statusHint ? (
                      <p className="mt-0.5 text-xs text-[color:var(--muted)]">{statusHint}</p>
                    ) : null}
                  </div>
                  <span className="shrink-0 text-xs font-bold" style={{ color: primaryColor }}>
                    {cta}
                  </span>
                </div>
                {entry.outline.length ? (
                  <OutlineLines lines={entry.outline} primaryColor={primaryColor} />
                ) : null}
              </Link>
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
    <ul className="mt-2.5 grid gap-2">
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
