'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'

import { SoftIconHistory } from '@/src/components/design/clientPortalSoftIcons'
import { toggleFavoriteAction } from '../../app/c/[slug]/historique-actions'
import type { DayHistoryItems, HistoryLandRow } from '../../lib/client-portal/historyLand'

type Props = {
  slug: string
  primaryColor: string
  rows: HistoryLandRow[]
  calendarDays: DayHistoryItems[]
  favorisHref?: string
  emptyLabel?: string
  title?: string
  subtitle?: string
  returnToPath?: string
  /** Hub Historique : onglets + titre déjà rendus au-dessus. */
  hideChrome?: boolean
  /** Calendrier / actions gérés par le parent (bandeau). */
  hideToolbar?: boolean
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path
        d="M12 20.5s-7.2-4.35-7.2-9.2A3.9 3.9 0 0 1 12 7.85 3.9 3.9 0 0 1 19.2 11.3c0 4.85-7.2 9.2-7.2 9.2z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M8 3.5V7M16 3.5V7M3.5 10h17" />
    </svg>
  )
}

function relativeActivity(iso: string): string {
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return ''
  const days = Math.max(0, Math.floor((Date.now() - t) / 86_400_000))
  if (days === 0) return 'aujourd’hui'
  if (days === 1) return 'il y a 1 j'
  if (days < 30) return `il y a ${days} j`
  return new Date(iso).toLocaleDateString('fr-FR')
}

function RowList({
  rows,
  slug,
  primaryColor,
  returnTo,
}: {
  rows: HistoryLandRow[]
  slug: string
  primaryColor: string
  returnTo: string
}) {
  return (
    <ul className="overflow-hidden divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-da-sm">
      {rows.map((row) => {
        const href = `/c/${slug}/historique/${row.itemId}`
        return (
          <li key={row.itemId} className="flex items-stretch">
            <Link
              href={href}
              className="min-w-0 flex-1 px-4 py-3 transition hover:bg-[var(--accent)]"
            >
              <div className="flex items-center gap-2">
                <span className="truncate font-semibold text-[color:var(--fg)]">{row.name}</span>
                <span className="shrink-0 rounded-full bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
                  {row.kind === 'block' ? 'Bloc' : 'Exo'}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[color:var(--muted)]">
                Dernière : {row.metricPreview}
                {row.occurrenceCount > 1 ? ` · ${row.occurrenceCount} fois` : ''}
                {' · '}
                {relativeActivity(row.lastActivityAt)}
              </p>
            </Link>
            <form action={toggleFavoriteAction} className="flex items-center pr-2">
              <input type="hidden" name="slug" value={slug} />
              <input type="hidden" name="target_type" value={row.kind} />
              <input type="hidden" name="target_id" value={row.targetId} />
              <input type="hidden" name="return_to" value={returnTo} />
              <button
                type="submit"
                className="rounded-full p-2 transition hover:bg-[var(--accent)]"
                style={{
                  color: row.isFavorite
                    ? primaryColor
                    : 'color-mix(in srgb, var(--muted) 85%, transparent)',
                }}
                aria-label={row.isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
              >
                <HeartIcon filled={row.isFavorite} />
              </button>
            </form>
          </li>
        )
      })}
    </ul>
  )
}

export function ClientHistoryLandClient({
  slug,
  primaryColor,
  rows,
  calendarDays,
  favorisHref,
  emptyLabel = 'Aucun exercice ou bloc réalisé pour l’instant.',
  title = 'Historique',
  subtitle = 'Exos & blocs · dernière activité',
  returnToPath,
  hideChrome = false,
  hideToolbar = false,
}: Props) {
  const [calOpen, setCalOpen] = useState(false)
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const returnTo = returnToPath ?? `/c/${slug}/historique`
  const showToolbar = !hideToolbar

  const dayMap = useMemo(() => {
    const m = new Map<string, DayHistoryItems>()
    for (const d of calendarDays) m.set(d.day, d)
    return m
  }, [calendarDays])

  const selected = selectedDay ? dayMap.get(selectedDay) : null

  const weeks = useMemo(() => {
    const keys = calendarDays.map((d) => d.day).sort()
    if (!keys.length) return [] as string[][]
    const max = new Date(`${keys[keys.length - 1]}T12:00:00`)
    const end = new Date(max)
    const start = new Date(end)
    start.setDate(start.getDate() - 27)
    const day = start.getDay() || 7
    start.setDate(start.getDate() - (day - 1))
    const out: string[][] = []
    const cursor = new Date(start)
    for (let w = 0; w < 5; w++) {
      const week: string[] = []
      for (let i = 0; i < 7; i++) {
        week.push(cursor.toISOString().slice(0, 10))
        cursor.setDate(cursor.getDate() + 1)
      }
      out.push(week)
      if (cursor > end && w >= 3) break
    }
    return out
  }, [calendarDays])

  return (
    <div className="grid gap-5">
      {showToolbar ? (
        hideChrome ? (
          <div className="flex justify-end gap-1">
            <button
              type="button"
              onClick={() => {
                setCalOpen(true)
                setSelectedDay(null)
              }}
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] p-2 text-[color:var(--muted)] shadow-da-sm transition hover:text-[color:var(--fg)]"
              aria-label="Calendrier"
            >
              <CalendarIcon />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold" style={{ color: primaryColor }}>
                {title}
              </h1>
              {subtitle ? (
                <p className="mt-1 text-sm text-[color:var(--muted)]">{subtitle}</p>
              ) : null}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setCalOpen(true)
                  setSelectedDay(null)
                }}
                className="rounded-full border border-[var(--border)] bg-[var(--surface)] p-2 text-[color:var(--muted)] shadow-da-sm transition hover:text-[color:var(--fg)]"
                aria-label="Calendrier"
              >
                <CalendarIcon />
              </button>
              {favorisHref ? (
                <Link
                  href={favorisHref}
                  className="rounded-full border border-[var(--border)] bg-[var(--surface)] p-2 shadow-da-sm transition"
                  aria-label="Favoris"
                  style={{ color: primaryColor }}
                >
                  <HeartIcon filled />
                </Link>
              ) : null}
            </div>
          </div>
        )
      ) : null}

      {!rows.length ? (
        <section className="flex flex-col items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-8 text-center shadow-da-sm">
          <SoftIconHistory size={40} />
          <p className="max-w-xs text-sm text-[color:var(--muted)]">{emptyLabel}</p>
        </section>
      ) : (
        <RowList rows={rows} slug={slug} primaryColor={primaryColor} returnTo={returnTo} />
      )}

      {calOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-4 sm:items-center">
          <div
            className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-md"
            role="dialog"
            aria-modal
            aria-label="Calendrier historique"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-[color:var(--fg)]">Calendrier</h2>
              <button
                type="button"
                className="text-sm font-semibold text-[color:var(--muted)] hover:text-[color:var(--fg)]"
                onClick={() => setCalOpen(false)}
              >
                Fermer
              </button>
            </div>

            {!selected ? (
              <div className="grid gap-3">
                {weeks.length === 0 ? (
                  <p className="text-sm text-[color:var(--muted)]">Aucune séance datée.</p>
                ) : (
                  weeks.map((week) => (
                    <div key={week[0]} className="grid grid-cols-7 gap-1">
                      {week.map((day) => {
                        const has = dayMap.has(day)
                        const d = new Date(`${day}T12:00:00`)
                        return (
                          <button
                            key={day}
                            type="button"
                            disabled={!has}
                            onClick={() => setSelectedDay(day)}
                            className="relative flex aspect-square flex-col items-center justify-center rounded-lg text-xs font-semibold disabled:opacity-30"
                            style={
                              has
                                ? { backgroundColor: `${primaryColor}28`, color: primaryColor }
                                : { color: 'var(--muted)' }
                            }
                          >
                            {d.getDate()}
                            {has ? (
                              <span
                                className="absolute bottom-1 h-1 w-1 rounded-full"
                                style={{ backgroundColor: primaryColor }}
                              />
                            ) : null}
                          </button>
                        )
                      })}
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="grid gap-2">
                <button
                  type="button"
                  className="text-left text-xs font-bold text-[color:var(--muted)]"
                  onClick={() => setSelectedDay(null)}
                >
                  ← Semaines
                </button>
                <p className="text-sm font-semibold text-[color:var(--fg)]">
                  {new Date(`${selected.day}T12:00:00`).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                  })}
                </p>
                <ul className="divide-y divide-[var(--border)] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--accent)]">
                  {selected.items.map((it) => (
                    <li key={it.itemId}>
                      <Link
                        href={`/c/${slug}/historique/${it.itemId}`}
                        className="flex items-center justify-between px-3 py-2.5 text-sm transition hover:bg-[var(--surface)]"
                        onClick={() => setCalOpen(false)}
                      >
                        <span className="font-medium text-[color:var(--fg)]">{it.name}</span>
                        <span className="text-[10px] font-bold uppercase text-[color:var(--muted)]">
                          {it.kind === 'block' ? 'Bloc' : 'Exo'}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}
