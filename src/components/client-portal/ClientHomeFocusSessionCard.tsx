'use client'

import Link from 'next/link'

import {
  localTodayIso,
  sessionDisplayTitle,
  type HomeFocusSession,
  type SessionOutlineLine,
} from '../../lib/client-portal/planSessions'
import { SoftIconDumbbell } from '../design/clientPortalSoftIcons'

export type HomeSessionCardModel = {
  title: string
  href: string
  eyebrow: string
  cta: string
  metaLine?: string | null
  outline: SessionOutlineLine[]
  runId?: string | null
}

type Props = {
  slug: string
  primaryColor: string
  focus?: HomeFocusSession
  model?: HomeSessionCardModel
  className?: string
}

export function homeFocusToCardModel(
  slug: string,
  focus: HomeFocusSession,
): HomeSessionCardModel {
  const title = sessionDisplayTitle(focus.session)
  const href =
    focus.mode === 'en_cours' && focus.runId
      ? `/c/${slug}/programme/seance/${focus.session.id}?run=${focus.runId}`
      : `/c/${slug}/programme/seance/${focus.session.id}`

  const isToday = Boolean(focus.dateIso && focus.dateIso === localTodayIso())
  const eyebrow =
    focus.mode === 'en_cours'
      ? 'Séance en cours'
      : isToday
        ? 'Séance du jour'
        : 'Prochaine séance'
  const cta = focus.mode === 'en_cours' ? 'Continuer →' : 'Ouvrir →'

  const dateLabel = focus.dateIso
    ? new Date(`${focus.dateIso}T12:00:00`).toLocaleDateString('fr-FR', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      })
    : null

  const weekLabel = focus.week?.title?.trim() || null

  return {
    title,
    href,
    eyebrow,
    cta,
    metaLine: [weekLabel, dateLabel].filter(Boolean).join(' · ') || null,
    outline: focus.outline,
    runId: focus.mode === 'en_cours' ? focus.runId : null,
  }
}

export function ClientHomeFocusSessionCard({
  slug,
  primaryColor,
  focus,
  model,
  className = '',
}: Props) {
  const card = model ?? (focus ? homeFocusToCardModel(slug, focus) : null)
  if (!card) return null

  return (
    <section
      className={`rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm ${className}`}
    >
      <div className="flex items-start gap-3">
        <SoftIconDumbbell size={30} className="shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                {card.eyebrow}
              </p>
              <p className="mt-1 font-semibold text-[color:var(--fg)]">{card.title}</p>
              {card.metaLine ? (
                <p className="mt-0.5 text-xs text-[color:var(--muted)]">{card.metaLine}</p>
              ) : null}
            </div>
            <Link
              href={card.href}
              className="shrink-0 pt-0.5 text-sm font-bold"
              style={{ color: primaryColor }}
            >
              {card.cta}
            </Link>
          </div>

          {card.outline.length ? (
            <ul className="mt-3 grid gap-1.5">
              {card.outline.map((line, i) => (
                <li
                  key={`${line.kind}-${i}-${line.title}`}
                  className="flex items-baseline gap-2 text-sm text-[color:var(--fg)]"
                >
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: primaryColor }}
                    aria-hidden
                  />
                  <span className="min-w-0">
                    <span className="font-medium">{line.title}</span>
                    {line.kind === 'block' ? (
                      <span className="ml-1.5 text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
                        Bloc
                      </span>
                    ) : null}
                    {line.detail ? (
                      <span className="mt-0.5 block text-xs text-[color:var(--muted)]">
                        {line.detail}
                      </span>
                    ) : null}
                    {line.children?.length ? (
                      <ul className="mt-1 grid gap-0.5 text-xs text-[color:var(--muted)]">
                        {line.children.map((child, j) => (
                          <li key={`${child.title}-${j}`}>
                            <span className="text-[color:var(--fg)]/85">{child.title}</span>
                            {child.detail ? (
                              <span className="ml-1 opacity-80">· {child.detail}</span>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-[color:var(--muted)]">Composition à venir.</p>
          )}
        </div>
      </div>
    </section>
  )
}
