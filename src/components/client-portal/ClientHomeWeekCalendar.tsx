'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

import { loadHomeSessionOutlines, validateMealAction } from '../../app/c/[slug]/actions'
import {
  durationMinutes,
  formatRdvDuration,
  formatRdvTime,
  formatRdvWhen,
  RDV_MODALITY_LABELS,
  RDV_STATUS_LABELS,
} from '../../lib/calendar/rdv'
import { contrastBrandFg } from '../../lib/coach/clientBrandTheme'
import type { SessionOutlineLine } from '../../lib/client-portal/planSessions'
import {
  RUN_STYLE_LABELS,
  type SessionRunStyle,
} from '../../lib/client-portal/sessionRuns'
import {
  addDays,
  buildWeekDays,
  HOME_CALENDAR_LEGEND,
  parseIsoDate,
  startOfWeekMonday,
  styleDotClass,
  toIsoDate,
  weekRangeLabel,
  type CalendarSessionDot,
} from '../../lib/client-portal/weekCalendar'
import {
  SoftIconChat,
  SoftIconNutrition,
} from '../design/clientPortalSoftIcons'
import {
  ClientHomeFocusSessionCard,
  type HomeSessionCardModel,
} from './ClientHomeFocusSessionCard'

type Props = {
  slug: string
  primaryColor: string
  dots: CalendarSessionDot[]
  initialWeekStartIso?: string
  /** Programme fitness démarré — affiché discrètement. */
  activeProgramTitle?: string | null
  /** Ex. « Semaine 2 » relatif au plan. */
  activeProgramWeekLabel?: string | null
}

function styleLabel(style: CalendarSessionDot['style']): string {
  if (style === 'todo') return 'À faire'
  if (style === 'rdv') return 'RDV'
  if (style === 'rdv_pending') return 'RDV en attente'
  if (style === 'meal') return 'Repas'
  if (style === 'meal_done') return 'Validé'
  return RUN_STYLE_LABELS[style as SessionRunStyle] ?? style
}

function isMealDot(d: CalendarSessionDot) {
  return d.kind === 'meal' || d.style === 'meal' || d.style === 'meal_done'
}

function isRdvDot(d: CalendarSessionDot) {
  return d.kind === 'rdv' || d.style === 'rdv' || d.style === 'rdv_pending'
}

function isSessionDot(d: CalendarSessionDot) {
  return !isMealDot(d) && !isRdvDot(d)
}

/** Titres visibles dans la case : séances + RDV (pas les repas) — max 3. */
function dayHeadlines(dayDots: CalendarSessionDot[]): CalendarSessionDot[] {
  const main = dayDots.filter((d) => !isMealDot(d))
  const sorted = main.slice().sort((a, b) => {
    const rank = (d: CalendarSessionDot) => {
      if (d.style === 'en_cours') return 0
      if (isRdvDot(d)) return 1
      if (d.style === 'todo') return 2
      if (d.style === 'pas_fait') return 3
      return 4
    }
    return rank(a) - rank(b)
  })
  return sorted.slice(0, 3)
}

/** Jusqu’à 3 pastilles sous le jour (1 par item, priorité métier). */
function uniqueLegendDots(dayDots: CalendarSessionDot[]): CalendarSessionDot['style'][] {
  const rank = (d: CalendarSessionDot) => {
    if (d.style === 'en_cours') return 0
    if (d.style === 'todo') return 1
    if (d.style === 'pas_fait') return 2
    if (d.style === 'fait' || d.style === 'fait_edite' || d.style === 'libre') return 3
    if (isRdvDot(d)) return 4
    if (isMealDot(d)) return 5
    return 6
  }
  return dayDots
    .slice()
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, 3)
    .map((d) => d.style)
}

function countByKind(dots: CalendarSessionDot[]) {
  let sessions = 0
  let rdv = 0
  let meals = 0
  let done = 0
  for (const d of dots) {
    if (isRdvDot(d)) rdv += 1
    else if (isMealDot(d)) {
      meals += 1
      if (d.style === 'meal_done') done += 1
    } else {
      sessions += 1
      if (d.style === 'fait' || d.style === 'fait_edite') done += 1
    }
  }
  return { sessions, rdv, meals, done }
}

export function ClientHomeWeekCalendar({
  slug,
  primaryColor,
  dots,
  initialWeekStartIso,
  activeProgramTitle,
  activeProgramWeekLabel,
}: Props) {
  const todayIso = toIsoDate(new Date())
  const brandFg = contrastBrandFg(primaryColor)

  const [weekStart, setWeekStart] = useState(() => {
    if (initialWeekStartIso) return parseIsoDate(initialWeekStartIso)
    return startOfWeekMonday(new Date())
  })
  const [selectedIso, setSelectedIso] = useState(todayIso)
  const [extraOutlines, setExtraOutlines] = useState<Record<string, SessionOutlineLine[]>>({})

  useEffect(() => {
    const from = toIsoDate(weekStart)
    const to = toIsoDate(addDays(weekStart, 6))
    const missing: string[] = []
    for (const dot of dots) {
      if (!isSessionDot(dot) || !dot.outlineSessionId) continue
      if (dot.dateIso < from || dot.dateIso > to) continue
      if (dot.sessionMeta?.outline?.length) continue
      if (extraOutlines[dot.outlineSessionId]) continue
      missing.push(dot.outlineSessionId)
    }
    if (!missing.length) return
    let cancel = false
    void loadHomeSessionOutlines(slug, missing).then((map) => {
      if (cancel) return
      setExtraOutlines((prev) => ({ ...prev, ...map }))
    })
    return () => {
      cancel = true
    }
  }, [dots, extraOutlines, slug, weekStart])

  const days = useMemo(() => buildWeekDays(weekStart, todayIso), [weekStart, todayIso])

  const dotsByDay = useMemo(() => {
    const map: Record<string, CalendarSessionDot[]> = {}
    for (const dot of dots) {
      if (!map[dot.dateIso]) map[dot.dateIso] = []
      map[dot.dateIso].push(dot)
    }
    return map
  }, [dots])

  const weekDots = useMemo(() => {
    const set = new Set(days.map((d) => d.iso))
    return dots.filter((d) => set.has(d.dateIso))
  }, [dots, days])

  const weekStats = useMemo(() => countByKind(weekDots), [weekDots])
  const selectedDots = dotsByDay[selectedIso] ?? []
  const selectedSessions = selectedDots.filter(isSessionDot)
  const selectedRdvs = selectedDots.filter(isRdvDot)
  const selectedMeals = selectedDots.filter(isMealDot)

  const selectedSession = useMemo(() => {
    if (!selectedSessions.length) return null
    return (
      selectedSessions.find((d) => d.style === 'en_cours') ??
      selectedSessions.find((d) => d.style === 'todo') ??
      selectedSessions[0] ??
      null
    )
  }, [selectedSessions])

  const selectedSessionCard = useMemo((): HomeSessionCardModel | null => {
    if (!selectedSession) return null
    const isToday = selectedIso === todayIso
    const done =
      selectedSession.style === 'fait' ||
      selectedSession.style === 'fait_edite' ||
      selectedSession.style === 'libre'
    const isPasFait = selectedSession.style === 'pas_fait'
    const eyebrow =
      selectedSession.style === 'en_cours'
        ? 'Séance en cours'
        : isPasFait
          ? 'Non fait — encore ouverte'
          : isToday
            ? 'Séance du jour'
            : 'Séance'
    const cta =
      selectedSession.style === 'en_cours'
        ? 'Continuer →'
        : isPasFait
          ? 'Faire quand même →'
          : done
            ? 'Voir →'
            : 'Ouvrir →'
    const dateLabel = parseIsoDate(selectedIso).toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    })
    const weekLabel = selectedSession.sessionMeta?.weekLabel ?? null
    return {
      title: selectedSession.title,
      href: selectedSession.href,
      eyebrow,
      cta,
      metaLine: [weekLabel, dateLabel, styleLabel(selectedSession.style)]
        .filter(Boolean)
        .join(' · '),
      outline:
        (selectedSession.outlineSessionId
          ? extraOutlines[selectedSession.outlineSessionId]
          : undefined) ??
        selectedSession.sessionMeta?.outline ??
        [],
      runId:
        selectedSession.style === 'en_cours' && selectedSession.id
          ? selectedSession.id
          : null,
    }
  }, [extraOutlines, selectedSession, selectedIso, todayIso])

  const spansMonths = days[0]!.date.getMonth() !== days[6]!.date.getMonth()
  const isCurrentWeek = days.some((d) => d.isToday)

  function shiftWeek(delta: number) {
    const next = addDays(weekStart, delta * 7)
    setWeekStart(next)
    const nextDays = buildWeekDays(next, todayIso)
    if (!nextDays.some((d) => d.iso === selectedIso)) {
      setSelectedIso(nextDays.find((d) => d.isToday)?.iso ?? nextDays[0]!.iso)
    }
  }

  const selectedLabel = parseIsoDate(selectedIso).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  const programLine = [activeProgramTitle?.trim(), activeProgramWeekLabel?.trim()]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="grid min-w-0 gap-3">
      <section
        className="relative min-w-0 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm"
        style={{
          backgroundImage: `radial-gradient(120% 80% at 100% -20%, ${primaryColor}22, transparent 55%), radial-gradient(90% 60% at 0% 120%, ${primaryColor}10, transparent 50%)`,
        }}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-70"
          style={{ background: `linear-gradient(90deg, transparent, ${primaryColor}, transparent)` }}
          aria-hidden
        />

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[color:var(--muted)]">
              Semaine
              {isCurrentWeek ? (
                <span
                  className="ml-2 inline-flex items-center rounded-full px-1.5 py-0.5 text-[9px] font-bold tracking-wide"
                  style={{ backgroundColor: `${primaryColor}22`, color: primaryColor }}
                >
                  En cours
                </span>
              ) : null}
            </p>
            <button
              type="button"
              onClick={() => {
                setWeekStart(startOfWeekMonday(new Date()))
                setSelectedIso(todayIso)
              }}
              className="mt-0.5 text-left text-sm font-extrabold text-[color:var(--fg)] transition hover:opacity-80"
              title="Revenir à cette semaine"
            >
              {weekRangeLabel(weekStart)}
            </button>
            {programLine ? (
              <p className="mt-1 truncate text-[11px] text-[color:var(--muted)]">
                <span className="opacity-70">Programme</span>
                <span className="mx-1.5 opacity-40">·</span>
                <span className="font-medium text-[color:var(--fg)]/80">{programLine}</span>
              </p>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => shiftWeek(-1)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--accent)]/80 text-xs font-bold text-[color:var(--muted)] backdrop-blur-sm transition hover:text-[color:var(--fg)]"
              aria-label="Semaine précédente"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => shiftWeek(1)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--accent)]/80 text-xs font-bold text-[color:var(--muted)] backdrop-blur-sm transition hover:text-[color:var(--fg)]"
              aria-label="Semaine suivante"
            >
              →
            </button>
          </div>
        </div>

        {(weekStats.sessions > 0 || weekStats.rdv > 0 || weekStats.meals > 0) && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {weekStats.sessions > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--accent)]/60 px-2 py-0.5 text-[10px] font-semibold text-[color:var(--muted)]">
                <span className="h-1 w-1 rounded-full bg-[var(--brand)]" aria-hidden />
                {weekStats.sessions} séance{weekStats.sessions > 1 ? 's' : ''}
              </span>
            ) : null}
            {weekStats.rdv > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--accent)]/60 px-2 py-0.5 text-[10px] font-semibold text-[color:var(--muted)]">
                <span className="h-1 w-1 rounded-full bg-rose-500" aria-hidden />
                {weekStats.rdv} RDV
              </span>
            ) : null}
            {weekStats.meals > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--accent)]/60 px-2 py-0.5 text-[10px] font-semibold text-[color:var(--muted)]">
                <span className="h-1 w-1 rounded-full bg-lime-500" aria-hidden />
                {weekStats.meals} repas
              </span>
            ) : null}
          </div>
        )}

        <div className="mt-4 grid min-w-0 grid-cols-7 gap-1">
          {days.map((day) => {
            const dayDots = dotsByDay[day.iso] ?? []
            const legend = uniqueLegendDots(dayDots)
            const headlines = dayHeadlines(dayDots)
            const mealCount = dayDots.filter(isMealDot).length
            const extraMain = Math.max(
              0,
              dayDots.filter((d) => !isMealDot(d)).length - headlines.length,
            )
            const selected = day.iso === selectedIso
            const showMonth = spansMonths && (day.dayNum === 1 || day === days[0])
            const monthShort = day.date.toLocaleDateString('fr-FR', { month: 'short' })

            return (
              <button
                key={day.iso}
                type="button"
                onClick={() => setSelectedIso(day.iso)}
                className={`relative flex min-h-[6.25rem] flex-col items-stretch rounded-2xl px-0.5 py-1.5 text-left transition ${
                  day.isWeekend && !selected ? 'opacity-80' : ''
                } ${selected ? '' : 'hover:bg-[var(--accent)]/70'}`}
                style={
                  selected
                    ? {
                        boxShadow: `inset 0 0 0 1.5px ${primaryColor}, 0 0 0 3px ${primaryColor}18`,
                        background: `${primaryColor}16`,
                      }
                    : day.isToday
                      ? { background: `${primaryColor}0a` }
                      : undefined
                }
              >
                {showMonth ? (
                  <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 text-[8px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
                    {monthShort.replace('.', '')}
                  </span>
                ) : null}
                <div className="flex flex-col items-center">
                  <span
                    className={`text-[9px] font-bold uppercase tracking-wide ${
                      selected || day.isToday ? '' : 'text-[color:var(--muted)]'
                    }`}
                    style={selected || day.isToday ? { color: primaryColor } : undefined}
                  >
                    {day.label.charAt(0)}
                  </span>
                  <span
                    className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full text-[13px] font-extrabold tabular-nums"
                    style={
                      day.isToday && !selected
                        ? {
                            color: primaryColor,
                            boxShadow: `inset 0 0 0 1px ${primaryColor}55`,
                          }
                        : { color: selected ? primaryColor : 'var(--fg)' }
                    }
                  >
                    {day.dayNum}
                  </span>
                </div>

                <div className="mt-1 flex min-h-0 flex-1 flex-col gap-0.5 overflow-hidden px-0.5">
                  {headlines.length ? (
                    headlines.map((h) => (
                      <span
                        key={h.id}
                        className={`truncate rounded px-0.5 py-px text-[8px] font-semibold leading-tight ${
                          isRdvDot(h)
                            ? 'bg-rose-500/15 text-rose-100'
                            : h.style === 'en_cours'
                              ? 'bg-sky-500/15 text-sky-100'
                              : h.style === 'pas_fait'
                                ? 'bg-amber-500/15 text-amber-100'
                                : h.style === 'fait' || h.style === 'fait_edite'
                                  ? 'bg-emerald-500/15 text-emerald-100'
                                  : 'bg-[var(--brand)]/15 text-[color:var(--fg)]'
                        }`}
                        title={h.title}
                      >
                        {h.title}
                      </span>
                    ))
                  ) : mealCount > 0 ? (
                    <span className="px-0.5 text-center text-[8px] font-semibold text-[color:var(--muted)]">
                      {mealCount} repas
                    </span>
                  ) : null}
                  {extraMain > 0 ? (
                    <span className="px-0.5 text-[8px] font-bold text-[color:var(--muted)]">
                      +{extraMain}
                    </span>
                  ) : null}
                </div>

                <span className="mt-auto flex shrink-0 items-center justify-center gap-0.5 pb-0.5 pt-0.5">
                  {legend.length ? (
                    legend.map((style, i) => (
                      <span
                        key={`${day.iso}-dot-${i}-${style}`}
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${styleDotClass(style)}`}
                        aria-hidden
                      />
                    ))
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-transparent" aria-hidden />
                  )}
                </span>
              </button>
            )
          })}
        </div>

        <ul className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-[var(--border)]/70 pt-3">
          {HOME_CALENDAR_LEGEND.map((item) => (
            <li
              key={item.key}
              className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[color:var(--muted)]"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${item.dotClass}`} aria-hidden />
              {item.label}
            </li>
          ))}
        </ul>
      </section>

      <section className="min-w-0 grid gap-2">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[color:var(--muted)]">
            Jour
          </p>
          <h2 className="text-sm font-extrabold capitalize text-[color:var(--fg)]">
            {selectedLabel}
          </h2>
        </div>

        {!selectedDots.length ? (
          <div className="rounded-xl border border-dashed border-[var(--border)]/80 bg-[var(--accent)]/30 px-3 py-4 text-center">
            <p className="text-sm text-[color:var(--muted)]">Rien de prévu ce jour.</p>
          </div>
        ) : (
          <div className="grid gap-2">
            {selectedRdvs.map((dot) => {
              const meta = dot.rdvMeta
              const mins = meta
                ? durationMinutes(meta.startsAt, meta.endsAt)
                : null
              const time = meta ? formatRdvTime(meta.startsAt) : null
              const duration = formatRdvDuration(mins)
              const modality =
                meta?.modality && RDV_MODALITY_LABELS[meta.modality]
                  ? RDV_MODALITY_LABELS[meta.modality]
                  : null
              const statusLabel = meta?.status
                ? RDV_STATUS_LABELS[meta.status]
                : styleLabel(dot.style)
              const when = meta ? formatRdvWhen(meta.startsAt) : null
              const line = [
                when && when !== 'Créneau à définir' ? when : time && time !== '—' ? time : null,
                duration || null,
                modality,
                meta?.location?.trim() || null,
              ]
                .filter(Boolean)
                .join(' · ')

              return (
                <div
                  key={dot.id}
                  className="rounded-xl border border-[var(--border)]/50 bg-[var(--accent)]/28 px-3 py-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
                        <p className="truncate text-sm font-semibold text-[color:var(--fg)]">
                          {dot.title}
                        </p>
                        <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
                          {statusLabel}
                        </span>
                      </div>
                      {line ? (
                        <p className="mt-0.5 truncate text-[11px] text-[color:var(--muted)]">
                          {line}
                        </p>
                      ) : null}
                    </div>
                    <Link
                      href={`/c/${slug}/messages`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition hover:opacity-80"
                      style={{ color: primaryColor }}
                      aria-label="Message"
                    >
                      <SoftIconChat size={18} />
                      <span className="sr-only sm:not-sr-only">Message</span>
                    </Link>
                  </div>
                </div>
              )
            })}

            {selectedSessionCard ? (
              <ClientHomeFocusSessionCard
                slug={slug}
                primaryColor={primaryColor}
                model={selectedSessionCard}
              />
            ) : null}

            {selectedMeals.map((dot) => {
              if (!dot.mealMeta) return null
              const validated = dot.mealMeta.validated
              return (
                <div
                  key={dot.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)]/50 bg-[var(--accent)]/25 px-3 py-2"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <SoftIconNutrition size={20} />
                    <div className="min-w-0">
                      <p className="truncate text-sm text-[color:var(--fg)]">{dot.title}</p>
                      <p className="text-[10px] text-[color:var(--muted)]">{styleLabel(dot.style)}</p>
                    </div>
                  </div>
                  <form action={validateMealAction}>
                    <input type="hidden" name="slug" value={slug} />
                    <input type="hidden" name="plan_id" value={dot.mealMeta.planId} />
                    <input type="hidden" name="meal_id" value={dot.mealMeta.mealId} />
                    <input type="hidden" name="day_date" value={dot.mealMeta.dayDate} />
                    {validated ? <input type="hidden" name="undo" value="1" /> : null}
                    <button
                      type="submit"
                      className={
                        validated
                          ? 'rounded-lg border border-[var(--border)] px-2 py-1 text-[10px] font-bold text-[color:var(--muted)]'
                          : 'rounded-lg px-2 py-1 text-[10px] font-bold on-brand'
                      }
                      style={
                        validated ? undefined : { backgroundColor: primaryColor, color: brandFg }
                      }
                    >
                      {validated ? 'Annuler' : 'Valider'}
                    </button>
                  </form>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
