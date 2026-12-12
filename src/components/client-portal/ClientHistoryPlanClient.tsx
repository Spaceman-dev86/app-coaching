'use client'

import Link from 'next/link'
import { type ReactNode, useMemo, useState } from 'react'

import {
  SoftIconDumbbell,
  SoftIconFlame,
  SoftIconHourglass,
  SoftIconKettlebell,
  SoftIconReps,
} from '@/src/components/design/clientPortalSoftIcons'
import { contrastBrandFg } from '@/src/lib/coach/clientBrandTheme'
import type {
  ClientPlanHistoryStats,
  ClientPlanHistoryWeek,
} from '@/src/lib/client-portal/loadClientPlanHistory'
import type { RunCompositionItemView } from '@/src/lib/sessions/runCompositionView'

export type HistoryPlanSection = 'resume' | 'composition'

type Props = {
  slug: string
  primaryColor: string
  planId: string
  title: string
  rangeLabel: string
  isCalendar: boolean
  stats: ClientPlanHistoryStats
  weeks: ClientPlanHistoryWeek[]
  section: HistoryPlanSection
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string
  value: string
  icon: ReactNode
}) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 shadow-da-sm">
      <div className="flex items-start gap-2">
        <div className="mt-0.5 shrink-0">{icon}</div>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
            {label}
          </p>
          <p className="mt-0.5 text-sm font-semibold text-[color:var(--fg)]">{value}</p>
        </div>
      </div>
    </div>
  )
}

function DemandOnlyItem({ item }: { item: RunCompositionItemView }) {
  if (item.kind === 'exercise') {
    return (
      <li className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 shadow-da-sm">
        <p className="text-sm font-bold text-[color:var(--brand)]">{item.name}</p>
        <p className="mt-0.5 whitespace-pre-line text-xs italic text-[color:var(--muted)]">
          {item.demand.text}
        </p>
        {item.demand.coachNote ? (
          <p className="mt-0.5 text-xs italic text-[color:var(--muted)]">{item.demand.coachNote}</p>
        ) : null}
      </li>
    )
  }

  return (
    <li className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 shadow-da-sm">
      <p className="text-sm font-bold text-[color:var(--brand)]">
        {item.title}
        {item.type ? (
          <span className="ml-2 text-[11px] font-semibold text-[color:var(--muted)]">
            {item.type}
          </span>
        ) : null}
      </p>
      {item.coachNotes ? (
        <p className="mt-1 text-[11px] text-[color:var(--muted)]">{item.coachNotes}</p>
      ) : null}
      <ul className="mt-1">
        {item.exercises.map((ex) => (
          <li key={ex.id} className="border-t border-[var(--border)] py-2 first:border-t-0">
            <p className="text-sm font-bold text-[color:var(--brand)]">{ex.name}</p>
            <p className="mt-0.5 whitespace-pre-line text-xs italic text-[color:var(--muted)]">
              {ex.demand.text}
            </p>
            {ex.demand.coachNote ? (
              <p className="mt-0.5 text-xs italic text-[color:var(--muted)]">{ex.demand.coachNote}</p>
            ) : null}
          </li>
        ))}
      </ul>
    </li>
  )
}

export function ClientHistoryPlanClient({
  slug,
  primaryColor,
  planId,
  title,
  rangeLabel,
  isCalendar,
  stats,
  weeks,
  section,
}: Props) {
  const brandFg = contrastBrandFg(primaryColor)
  const base = `/c/${slug}/historique`
  const planBase = `${base}/programme/${planId}`
  const [weekIndex, setWeekIndex] = useState(0)

  const safeWeekIndex = Math.min(weekIndex, Math.max(0, weeks.length - 1))
  const activeWeek = weeks[safeWeekIndex] ?? null

  const complianceParts = useMemo(() => {
    const parts: string[] = []
    if (stats.conforme > 0) parts.push(`${stats.conforme} conforme`)
    if (stats.adapte > 0) parts.push(`${stats.adapte} adapté`)
    if (stats.nonFait > 0) parts.push(`${stats.nonFait} non fait`)
    return parts.join(' · ') || '—'
  }, [stats])

  return (
    <div className="grid gap-4">
      <div>
        <Link
          href={`${base}?tab=programme`}
          className="text-xs font-bold text-[color:var(--muted)] hover:text-[color:var(--fg)]"
        >
          ← Historique
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold" style={{ color: primaryColor }}>
          {title}
        </h1>
        <p className="mt-1 text-sm text-[color:var(--muted)]">
          {rangeLabel}
          {' · '}
          Terminé
          {isCalendar ? ' · calendrier' : ' · séances'}
        </p>
      </div>

      <div
        className="flex gap-1 rounded-xl border border-[var(--border)] bg-[var(--accent)] p-1"
        role="tablist"
        aria-label="Fiche programme"
      >
        {(
          [
            ['resume', 'Résumé', planBase],
            ['composition', 'Composition', `${planBase}/composition`],
          ] as const
        ).map(([id, label, href]) => {
          const selected = section === id
          return (
            <Link
              key={id}
              href={href}
              role="tab"
              aria-selected={selected}
              className="flex-1 rounded-lg px-2 py-2 text-center text-xs font-extrabold transition"
              style={
                selected
                  ? { backgroundColor: primaryColor, color: brandFg }
                  : { color: 'var(--muted)' }
              }
            >
              {label}
            </Link>
          )
        })}
      </div>

      {section === 'resume' ? (
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 shadow-da-sm">
              <p className="text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
                Séances
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[color:var(--fg)]">
                {stats.sessionsDone}
                {stats.sessionsTotal > 0 ? ` / ${stats.sessionsTotal}` : ''}
                <span className="ml-1 text-xs font-medium text-[color:var(--muted)]">faites</span>
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 shadow-da-sm">
              <p className="text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
                Conformité
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[color:var(--fg)]">{complianceParts}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <StatCard
              label="Charge"
              value={stats.tonnageLabel}
              icon={<SoftIconKettlebell size={28} />}
            />
            <StatCard
              label="Kcal"
              value={stats.kcal != null ? String(stats.kcal) : '—'}
              icon={<SoftIconFlame size={28} />}
            />
            <StatCard
              label="Reps"
              value={stats.totalReps > 0 ? String(stats.totalReps) : '—'}
              icon={<SoftIconReps size={28} />}
            />
            <StatCard
              label="Durée"
              value={stats.durationLabel ?? '—'}
              icon={<SoftIconHourglass size={28} />}
            />
          </div>

          {stats.muscleGroups.length > 0 ? (
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
              <div className="mb-2 flex items-center gap-2">
                <SoftIconDumbbell size={24} />
                <h2 className="text-sm font-bold text-[color:var(--fg)]">Groupes musculaires</h2>
              </div>
              <p className="text-sm font-semibold text-[color:var(--fg)]">
                {stats.muscleGroups.join(' · ')}
              </p>
            </section>
          ) : null}
        </div>
      ) : null}

      {section === 'composition' ? (
        !weeks.length ? (
          <p className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[color:var(--muted)]">
            Structure du programme indisponible.
          </p>
        ) : (
          <div className="grid gap-4">
            {weeks.length > 1 ? (
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {weeks.map((w, i) => {
                  const selected = i === safeWeekIndex
                  return (
                    <button
                      key={w.weekIndex}
                      type="button"
                      onClick={() => setWeekIndex(i)}
                      className="shrink-0 rounded-full px-3 py-1.5 text-xs font-extrabold transition"
                      style={
                        selected
                          ? { backgroundColor: primaryColor, color: brandFg }
                          : {
                              backgroundColor: 'var(--accent)',
                              color: 'var(--muted)',
                              border: '1px solid var(--border)',
                            }
                      }
                    >
                      {w.label}
                    </button>
                  )
                })}
              </div>
            ) : null}

            {activeWeek ? (
              <div className="grid gap-5">
                {activeWeek.sessions.map((session) => (
                  <section key={session.key} className="grid gap-2">
                    <h2 className="px-1 text-sm font-extrabold text-[color:var(--fg)]">
                      {session.title}
                    </h2>
                    {!session.items.length ? (
                      <p className="text-xs text-[color:var(--muted)]">Séance vide.</p>
                    ) : (
                      <ul className="grid gap-2">
                        {session.items.map((item) => (
                          <DemandOnlyItem key={item.id} item={item} />
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>
            ) : null}
          </div>
        )
      ) : null}
    </div>
  )
}
