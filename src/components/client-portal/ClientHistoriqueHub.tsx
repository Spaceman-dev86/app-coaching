'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

import {
  ClientHistoryLandClient,
} from '@/src/components/client-portal/ClientHistoryLandClient'
import {
  ClientHistoryTabs,
  type HistoryTabId,
} from '@/src/components/client-portal/ClientHistoryTabs'
import { SoftIconDumbbell, SoftIconHistory } from '@/src/components/design/clientPortalSoftIcons'
import { Dialog } from '@/src/components/ui'
import { toggleFavoriteAction } from '@/src/app/c/[slug]/historique-actions'
import {
  PLAN_STATUS_LABELS,
  planProgramTitle,
  type ClientFitnessPlanRow,
} from '@/src/lib/client-portal/fitnessPlans'
import type { DayHistoryItems, HistoryLandRow } from '@/src/lib/client-portal/historyLand'
import { type SessionRunRow } from '@/src/lib/client-portal/sessionRuns'

type HistoryRunListItem = Pick<
  SessionRunRow,
  'id' | 'title' | 'style' | 'actual_date' | 'finished_at' | 'created_at' | 'source'
> & { isFavorite: boolean }

type Props = {
  slug: string
  primaryColor: string
  brandFg: string
  activeTab: HistoryTabId
  rows: HistoryLandRow[]
  calendarDays: DayHistoryItems[]
  runs: HistoryRunListItem[]
  donePlans: ClientFitnessPlanRow[]
}

function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden
    >
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M8 3.5V7M16 3.5V7M3.5 10h17" />
    </svg>
  )
}

function InfoIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <circle cx="12" cy="12" r="8.25" />
      <path d="M12 10.5v5" strokeLinecap="round" />
      <circle cx="12" cy="7.75" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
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

/** Compact mobile-first (éviter zoom iOS → ≥16px). */
const searchClass =
  'min-w-0 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[16px] leading-snug text-[color:var(--fg)] outline-none placeholder:text-[13px] placeholder:text-[color:var(--muted)] focus:border-[var(--brand)]'
const filterClass =
  'h-[34px] w-[6.75rem] shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-1.5 text-[13px] font-semibold text-[color:var(--fg)] outline-none focus:border-[var(--brand)]'

function matchesQuery(haystack: string, q: string) {
  if (!q) return true
  return haystack.toLowerCase().includes(q.toLowerCase())
}

export function ClientHistoriqueHub({
  slug,
  primaryColor,
  brandFg,
  activeTab,
  rows,
  calendarDays,
  runs,
  donePlans,
}: Props) {
  const [query, setQuery] = useState('')
  const [exoFilter, setExoFilter] = useState<'all' | 'exercise' | 'block' | 'fav'>('all')
  const [seanceFilter, setSeanceFilter] = useState<'all' | 'coach' | 'perso' | 'fav'>('all')
  const [calOpen, setCalOpen] = useState(false)
  const [selectedDay, setSelectedDay] = useState<string | null>(null)

  useEffect(() => {
    setSelectedDay(null)
  }, [activeTab])

  const q = query.trim()

  const exoDayMap = useMemo(() => {
    const m = new Map<string, DayHistoryItems>()
    for (const d of calendarDays) m.set(d.day, d)
    return m
  }, [calendarDays])

  const seanceDayMap = useMemo(() => {
    const m = new Map<string, HistoryRunListItem[]>()
    for (const r of runs) {
      const day = r.actual_date || (r.finished_at ? r.finished_at.slice(0, 10) : null)
      if (!day) continue
      const list = m.get(day)
      if (list) list.push(r)
      else m.set(day, [r])
    }
    return m
  }, [runs])

  const programmeDayMap = useMemo(() => {
    const m = new Map<string, ClientFitnessPlanRow[]>()
    for (const plan of donePlans) {
      const day = plan.start_date || (plan.created_at ? plan.created_at.slice(0, 10) : null)
      if (!day) continue
      const list = m.get(day)
      if (list) list.push(plan)
      else m.set(day, [plan])
    }
    return m
  }, [donePlans])

  const activeDayKeys = useMemo(() => {
    if (activeTab === 'seance') return [...seanceDayMap.keys()]
    if (activeTab === 'programme') return [...programmeDayMap.keys()]
    return [...exoDayMap.keys()]
  }, [activeTab, exoDayMap, seanceDayMap, programmeDayMap])

  const dayHasContent = (day: string) => {
    if (activeTab === 'seance') return seanceDayMap.has(day)
    if (activeTab === 'programme') return programmeDayMap.has(day)
    return exoDayMap.has(day)
  }

  const weeks = useMemo(() => {
    const keys = activeDayKeys.slice().sort()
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
  }, [activeDayKeys])

  const selectedExo = selectedDay ? exoDayMap.get(selectedDay) : null
  const selectedRuns = selectedDay ? seanceDayMap.get(selectedDay) ?? [] : []
  const selectedPlans = selectedDay ? programmeDayMap.get(selectedDay) ?? [] : []

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      if (exoFilter === 'exercise' && row.kind !== 'exercise') return false
      if (exoFilter === 'block' && row.kind !== 'block') return false
      if (exoFilter === 'fav' && !row.isFavorite) return false
      return matchesQuery(`${row.name} ${row.metricPreview}`, q)
    })
  }, [rows, exoFilter, q])

  const filteredRuns = useMemo(() => {
    return runs.filter((r) => {
      if (seanceFilter === 'coach' && r.source === 'libre') return false
      if (seanceFilter === 'perso' && r.source !== 'libre') return false
      if (seanceFilter === 'fav' && !r.isFavorite) return false
      const title = r.title?.trim() || 'Séance'
      const origin = r.source === 'libre' ? 'Perso' : 'Coach'
      return matchesQuery(`${title} ${origin}`, q)
    })
  }, [runs, seanceFilter, q])

  const runsByMonth = useMemo(() => {
    const groups = new Map<string, { label: string; items: HistoryRunListItem[] }>()
    for (const r of filteredRuns) {
      const when = r.finished_at || r.actual_date || r.created_at
      const d = when ? new Date(when) : new Date()
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      const label = d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
      const g = groups.get(key)
      if (g) g.items.push(r)
      else groups.set(key, { label, items: [r] })
    }
    return [...groups.entries()]
      .sort(([a], [b]) => (a < b ? 1 : a > b ? -1 : 0))
      .map(([key, g]) => ({
        key,
        label: g.label.charAt(0).toUpperCase() + g.label.slice(1),
        items: g.items,
      }))
  }, [filteredRuns])

  const filteredPlans = useMemo(() => {
    return donePlans.filter((plan) => matchesQuery(planProgramTitle(plan), q))
  }, [donePlans, q])

  const subtitle =
    activeTab === 'exo'
      ? 'Exos & blocs · dernière activité'
      : activeTab === 'seance'
        ? 'Séances terminées'
        : 'Programmes terminés'

  return (
    <div className="grid min-w-0 gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold" style={{ color: primaryColor }}>
            Historique
          </h1>
          <p className="mt-1 text-sm text-[color:var(--muted)]">{subtitle}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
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
          <Link
            href={`/c/${slug}/historique/qualites`}
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] p-2 text-[color:var(--muted)] shadow-da-sm transition hover:text-[color:var(--fg)]"
            aria-label="Qualités physiques"
          >
            <InfoIcon />
          </Link>
        </div>
      </div>

      <ClientHistoryTabs
        slug={slug}
        primaryColor={primaryColor}
        brandFg={brandFg}
        active={activeTab}
      />

      <div className="flex min-w-0 items-stretch gap-1.5">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Rechercher</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher…"
            enterKeyHint="search"
            className={searchClass}
          />
        </label>

        {activeTab === 'exo' ? (
          <select
            value={exoFilter}
            onChange={(e) => setExoFilter(e.target.value as typeof exoFilter)}
            className={filterClass}
            aria-label="Filtrer les exos"
          >
            <option value="all">Tous</option>
            <option value="exercise">Exos</option>
            <option value="block">Blocs</option>
            <option value="fav">Favoris</option>
          </select>
        ) : null}

        {activeTab === 'seance' ? (
          <select
            value={seanceFilter}
            onChange={(e) => setSeanceFilter(e.target.value as typeof seanceFilter)}
            className={filterClass}
            aria-label="Filtrer les séances"
          >
            <option value="all">Toutes</option>
            <option value="coach">Coach</option>
            <option value="perso">Perso</option>
            <option value="fav">Favoris</option>
          </select>
        ) : null}

      </div>

      {activeTab === 'exo' ? (
        <ClientHistoryLandClient
          slug={slug}
          primaryColor={primaryColor}
          rows={filteredRows}
          calendarDays={calendarDays}
          title=""
          subtitle=""
          hideChrome
          hideToolbar
          emptyLabel={
            q || exoFilter !== 'all'
              ? 'Aucun résultat pour cette recherche / ce filtre.'
              : 'Aucun exercice ou bloc réalisé pour l’instant.'
          }
        />
      ) : null}

      {activeTab === 'seance' ? (
        !filteredRuns.length ? (
          <section className="flex flex-col items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-8 text-center shadow-da-sm">
            <SoftIconHistory size={40} />
            <p className="max-w-xs text-sm text-[color:var(--muted)]">
              {q || seanceFilter !== 'all'
                ? 'Aucun résultat pour cette recherche / ce filtre.'
                : 'Aucune séance terminée pour l’instant.'}
            </p>
          </section>
        ) : (
          <div className="grid gap-4">
            {runsByMonth.map((month) => (
              <section key={month.key} className="grid gap-2">
                <h2 className="px-1 text-xs font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                  {month.label}
                </h2>
                <ul className="overflow-hidden divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-da-sm">
                  {month.items.map((r) => {
                    const when = r.finished_at || r.actual_date || r.created_at
                    const origin = r.source === 'libre' ? 'Perso' : 'Coach'
                    const returnTo = `/c/${slug}/historique?tab=seance`
                    return (
                      <li key={r.id} className="flex items-stretch">
                        <Link
                          href={`/c/${slug}/historique/seance/${r.id}`}
                          className="min-w-0 flex-1 px-4 py-3 transition hover:bg-[var(--accent)]"
                        >
                          <p className="truncate font-semibold text-[color:var(--fg)]">
                            {r.title?.trim() || 'Séance'}
                          </p>
                          <p className="mt-0.5 text-xs text-[color:var(--muted)]">
                            {when
                              ? new Date(when).toLocaleDateString('fr-FR', {
                                  day: 'numeric',
                                  month: 'short',
                                })
                              : ''}
                            {' · '}
                            <span style={{ color: primaryColor }}>{origin}</span>
                          </p>
                        </Link>
                        <form action={toggleFavoriteAction} className="flex items-center pr-2">
                          <input type="hidden" name="slug" value={slug} />
                          <input type="hidden" name="target_type" value="session_run" />
                          <input type="hidden" name="target_id" value={r.id} />
                          <input type="hidden" name="return_to" value={returnTo} />
                          <button
                            type="submit"
                            className="rounded-full p-2 transition hover:bg-[var(--accent)]"
                            style={{
                              color: r.isFavorite
                                ? primaryColor
                                : 'color-mix(in srgb, var(--muted) 85%, transparent)',
                            }}
                            aria-label={
                              r.isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'
                            }
                          >
                            <HeartIcon filled={r.isFavorite} />
                          </button>
                        </form>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        )
      ) : null}

      {activeTab === 'programme' ? (
        !filteredPlans.length ? (
          <section className="flex flex-col items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-8 text-center shadow-da-sm">
            <SoftIconDumbbell size={40} />
            <p className="max-w-xs text-sm text-[color:var(--muted)]">
              {q
                ? 'Aucun résultat pour cette recherche.'
                : 'Aucun programme terminé. Quand un plan est archivé / terminé, il apparaît ici.'}
            </p>
          </section>
        ) : (
          <ul className="overflow-hidden divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-da-sm">
            {filteredPlans.map((plan) => (
              <li key={plan.id}>
                <Link
                  href={`/c/${slug}/historique/programme/${plan.id}`}
                  className="flex items-start justify-between gap-3 px-4 py-3 transition hover:bg-[var(--accent)]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[color:var(--fg)]">
                      {planProgramTitle(plan)}
                    </p>
                    <p className="mt-0.5 text-xs text-[color:var(--muted)]">
                      {plan.start_date
                        ? `Démarré le ${new Date(plan.start_date).toLocaleDateString('fr-FR')}`
                        : plan.created_at
                          ? `Envoyé le ${new Date(plan.created_at).toLocaleDateString('fr-FR')}`
                          : ''}
                      {plan.is_calendar ? ' · mode calendrier' : ' · mode séances'}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)] ring-1 ring-[var(--border)]">
                    {PLAN_STATUS_LABELS.done}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )
      ) : null}

      <Dialog
        open={calOpen}
        title={
          activeTab === 'seance'
            ? 'Calendrier · Séances'
            : activeTab === 'programme'
              ? 'Calendrier · Programmes'
              : 'Calendrier · Exos'
        }
        titleId="historique-calendar-title"
        onClose={() => {
          setCalOpen(false)
          setSelectedDay(null)
        }}
        align="center"
        brandColor={primaryColor}
        brandFg={brandFg}
        maxWidthClass="max-w-md"
      >
        {!selectedDay ? (
          <div className="grid gap-3">
            {weeks.length === 0 ? (
              <p className="text-sm text-[color:var(--muted)]">
                {activeTab === 'programme'
                  ? 'Aucun programme daté.'
                  : activeTab === 'seance'
                    ? 'Aucune séance datée.'
                    : 'Aucun exo / bloc daté.'}
              </p>
            ) : (
              weeks.map((week) => (
                <div key={week[0]} className="grid grid-cols-7 gap-1">
                  {week.map((day) => {
                    const has = dayHasContent(day)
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
              {new Date(`${selectedDay}T12:00:00`).toLocaleDateString('fr-FR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            </p>

            {activeTab === 'exo' ? (
              selectedExo?.items.length ? (
                <ul className="divide-y divide-[var(--border)] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--accent)]">
                  {selectedExo.items.map((it) => (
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
              ) : (
                <p className="text-sm text-[color:var(--muted)]">Rien ce jour-là.</p>
              )
            ) : null}

            {activeTab === 'seance' ? (
              selectedRuns.length ? (
                <ul className="divide-y divide-[var(--border)] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--accent)]">
                  {selectedRuns.map((r) => (
                    <li key={r.id}>
                      <Link
                        href={`/c/${slug}/historique/seance/${r.id}`}
                        className="flex items-center justify-between px-3 py-2.5 text-sm transition hover:bg-[var(--surface)]"
                        onClick={() => setCalOpen(false)}
                      >
                        <span className="font-medium text-[color:var(--fg)]">
                          {r.title?.trim() || 'Séance'}
                        </span>
                        <span className="text-[10px] font-bold uppercase text-[color:var(--muted)]">
                          {r.source === 'libre' ? 'Perso' : 'Coach'}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[color:var(--muted)]">Aucune séance ce jour-là.</p>
              )
            ) : null}

            {activeTab === 'programme' ? (
              selectedPlans.length ? (
                <ul className="divide-y divide-[var(--border)] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--accent)]">
                  {selectedPlans.map((plan) => (
                    <li key={plan.id}>
                      <Link
                        href={`/c/${slug}/historique/programme/${plan.id}`}
                        className="flex items-center justify-between px-3 py-2.5 text-sm transition hover:bg-[var(--surface)]"
                        onClick={() => setCalOpen(false)}
                      >
                        <span className="min-w-0 truncate font-medium text-[color:var(--fg)]">
                          {planProgramTitle(plan)}
                        </span>
                        <span className="shrink-0 text-[10px] font-bold uppercase text-[color:var(--muted)]">
                          Programme
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[color:var(--muted)]">
                  Aucun programme démarré / terminé ce jour-là.
                </p>
              )
            ) : null}
          </div>
        )}
      </Dialog>
    </div>
  )
}
