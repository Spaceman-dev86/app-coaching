'use client'

import Link from 'next/link'
import { useMemo, type ReactNode } from 'react'

import {
  SoftIconDumbbell,
  SoftIconHabits,
  SoftIconHourglass,
  SoftIconKettlebell,
  SoftIconReps,
  SoftIconScale,
} from '@/src/components/design/clientPortalSoftIcons'
import { ExerciseDemoThumb } from '@/src/components/exercises/ExerciseDemoThumb'
import { parseTimerConfig, summarizeTimerConfig } from '@/src/lib/blocks/timerConfig'
import { toggleFavoriteAction } from '../../app/c/[slug]/historique-actions'
import { contrastBrandFg } from '../../lib/coach/clientBrandTheme'
import {
  formatVolumeKgOrT,
  type BlockResultPoint,
  type EvolutionPoint,
  type ItemHistory,
} from '../../lib/client-portal/historyLand'

export type HistoryItemSection = 'historique' | 'records' | 'apropos'

type About = {
  name: string
  description: string | null
  muscleGroup: string | null
  difficulty: string | null
  videoUrl: string | null
  demoMediaPath: string | null
}

type Props = {
  slug: string
  primaryColor: string
  item: ItemHistory
  isFavorite: boolean
  about: About | null
  section: HistoryItemSection
}

const SECTIONS: { id: HistoryItemSection; label: string; path: string }[] = [
  { id: 'historique', label: 'Historique', path: '' },
  { id: 'records', label: 'Records', path: '/records' },
  { id: 'apropos', label: 'À propos', path: '/apropos' },
]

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

function EvolutionCurve({
  points,
  primaryColor,
}: {
  points: EvolutionPoint[]
  primaryColor: string
}) {
  const series = useMemo(() => {
    return points
      .map((p) => ({
        at: p.at,
        value: p.estimated1Rm ?? p.bestLoad,
        label: p.preview,
      }))
      .filter((p): p is { at: string; value: number; label: string } => p.value != null && p.value > 0)
  }, [points])

  if (series.length < 2) {
    return (
      <p className="text-sm text-[color:var(--muted)]">
        {series.length === 1
          ? `Premier point : ${series[0].value} kg — reviens après une autre séance pour voir la courbe.`
          : 'Pas encore assez de charges loggées pour une courbe.'}
      </p>
    )
  }

  const w = 320
  const h = 140
  const padX = 12
  const padY = 16
  const vals = series.map((s) => s.value)
  const min = Math.min(...vals)
  const max = Math.max(...vals)
  const span = Math.max(1, max - min)
  const coords = series.map((s, i) => {
    const x = padX + (i / (series.length - 1)) * (w - padX * 2)
    const y = h - padY - ((s.value - min) / span) * (h - padY * 2)
    return { x, y, ...s }
  })
  const d = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')

  return (
    <div className="grid gap-2">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-36 w-full" role="img" aria-label="Évolution 1RM estimé">
        <path
          d={d}
          fill="none"
          stroke={primaryColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {coords.map((c) => (
          <circle key={c.at} cx={c.x} cy={c.y} r="4" fill={primaryColor} />
        ))}
      </svg>
      <div className="flex justify-between text-[10px] font-semibold text-[color:var(--muted)]">
        <span>
          {new Date(series[0].at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
        </span>
        <span>
          {Math.round(min)} – {Math.round(max)} kg
        </span>
        <span>
          {new Date(series[series.length - 1].at).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'short',
          })}
        </span>
      </div>
    </div>
  )
}

function VolumeWeekBars({
  weekly,
  primaryColor,
}: {
  weekly: Array<{ label: string; tonnage: number }>
  primaryColor: string
}) {
  const rows = [...weekly].slice(0, 8).reverse()
  if (!rows.some((r) => r.tonnage > 0)) {
    return <p className="text-sm text-[color:var(--muted)]">Pas encore de volume (kg) loggé.</p>
  }
  const max = Math.max(1, ...rows.map((r) => r.tonnage))
  return (
    <ul className="grid gap-2">
      {rows.map((r) => (
        <li key={r.label} className="grid gap-1">
          <div className="flex justify-between text-xs text-[color:var(--muted)]">
            <span>{r.label}</span>
            <span className="font-semibold text-[color:var(--fg)]">{formatVolumeKgOrT(r.tonnage)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[var(--accent)]">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.round((r.tonnage / max) * 100)}%`,
                backgroundColor: primaryColor,
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

function CompletionsWeekBars({
  weekly,
  primaryColor,
}: {
  weekly: Array<{ label: string; setsCount: number }>
  primaryColor: string
}) {
  const rows = [...weekly].slice(0, 8).reverse()
  if (!rows.some((r) => r.setsCount > 0)) {
    return <p className="text-sm text-[color:var(--muted)]">Pas encore de complétion.</p>
  }
  const max = Math.max(1, ...rows.map((r) => r.setsCount))
  return (
    <ul className="grid gap-2">
      {rows.map((r) => (
        <li key={r.label} className="grid gap-1">
          <div className="flex justify-between text-xs text-[color:var(--muted)]">
            <span>{r.label}</span>
            <span className="font-semibold text-[color:var(--fg)]">{r.setsCount}×</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[var(--accent)]">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.round((r.setsCount / max) * 100)}%`,
                backgroundColor: primaryColor,
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

function BlockResultCurve({
  points,
  primaryColor,
}: {
  points: BlockResultPoint[]
  primaryColor: string
}) {
  const series = useMemo(
    () => points.filter((p): p is BlockResultPoint & { numeric: number } => p.numeric != null),
    [points]
  )

  if (series.length < 2) {
    return (
      <p className="text-sm text-[color:var(--muted)]">
        {series.length === 1
          ? `Premier résultat : ${series[0].display} — reviens après une autre séance pour voir la courbe.`
          : 'Pas encore assez de résultats pour une courbe.'}
      </p>
    )
  }

  const w = 320
  const h = 140
  const padX = 12
  const padY = 16
  const vals = series.map((s) => s.numeric)
  const min = Math.min(...vals)
  const max = Math.max(...vals)
  const span = Math.max(1, max - min)
  const coords = series.map((s, i) => {
    const x = padX + (i / (series.length - 1)) * (w - padX * 2)
    const y = h - padY - ((s.numeric - min) / span) * (h - padY * 2)
    return { x, y, ...s }
  })
  const d = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')

  return (
    <div className="grid gap-2">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="h-36 w-full"
        role="img"
        aria-label="Évolution du résultat"
      >
        <path
          d={d}
          fill="none"
          stroke={primaryColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {coords.map((c) => (
          <circle key={`${c.at}-${c.display}`} cx={c.x} cy={c.y} r="4" fill={primaryColor} />
        ))}
      </svg>
      <div className="flex justify-between text-[10px] font-semibold text-[color:var(--muted)]">
        <span>
          {new Date(series[0].at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
        </span>
        <span>
          {series[0].display} → {series[series.length - 1].display}
        </span>
        <span>
          {new Date(series[series.length - 1].at).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'short',
          })}
        </span>
      </div>
    </div>
  )
}

function RecordCard({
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

export function ClientHistoryItemClient({
  slug,
  primaryColor,
  item,
  isFavorite,
  about,
  section,
}: Props) {
  const brandFg = contrastBrandFg(primaryColor)
  const base = `/c/${slug}/historique`
  const itemBase = `${base}/${item.itemId}`
  const returnTo =
    section === 'historique'
      ? itemBase
      : section === 'records'
        ? `${itemBase}/records`
        : `${itemBase}/apropos`

  return (
    <div className="grid gap-4">
      <div>
        <Link
          href={`${base}?tab=exo`}
          className="text-xs font-bold text-[color:var(--muted)] hover:text-[color:var(--fg)]"
        >
          ← Historique
        </Link>
        <div className="mt-2 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold" style={{ color: primaryColor }}>
              {item.name}
            </h1>
            <p className="mt-1 text-sm text-[color:var(--muted)]">
              {item.kind === 'block' ? `Bloc · ${item.type}` : 'Exercice'}
            </p>
          </div>
          <form action={toggleFavoriteAction}>
            <input type="hidden" name="slug" value={slug} />
            <input type="hidden" name="target_type" value={item.kind} />
            <input type="hidden" name="target_id" value={item.targetId} />
            <input type="hidden" name="return_to" value={returnTo} />
            <button
              type="submit"
              className="rounded-full p-2 transition hover:bg-[var(--accent)]"
              style={{
                color: isFavorite
                  ? primaryColor
                  : 'color-mix(in srgb, var(--muted) 85%, transparent)',
              }}
              aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            >
              <HeartIcon filled={isFavorite} />
            </button>
          </form>
        </div>
      </div>

      <div
        className="flex gap-1 rounded-xl border border-[var(--border)] bg-[var(--accent)] p-1"
        role="tablist"
        aria-label="Fiche exo"
      >
        {SECTIONS.map((tab) => {
          const selected = section === tab.id
          return (
            <Link
              key={tab.id}
              href={`${itemBase}${tab.path}`}
              role="tab"
              aria-selected={selected}
              className="flex-1 rounded-lg px-2 py-2 text-center text-xs font-extrabold transition"
              style={
                selected
                  ? { backgroundColor: primaryColor, color: brandFg }
                  : { color: 'var(--muted)' }
              }
            >
              {tab.label}
            </Link>
          )
        })}
      </div>

      {section === 'historique' ? (
        <div className="grid gap-4">
          {item.kind === 'exercise' ? (
            <>
              <section className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 shadow-da-sm">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
                    1RM estim.
                  </p>
                  <p className="mt-0.5 text-lg font-extrabold" style={{ color: primaryColor }}>
                    {item.estimated1Rm != null ? `${item.estimated1Rm} kg` : '—'}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 shadow-da-sm">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
                    Meilleure série
                  </p>
                  <p className="mt-0.5 text-lg font-extrabold text-[color:var(--fg)]">
                    {item.bestSetPreview ?? '—'}
                  </p>
                </div>
              </section>

              <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
                <h2 className="mb-3 text-sm font-bold text-[color:var(--fg)]">
                  Évolution (best set / 1RM)
                </h2>
                <EvolutionCurve points={item.evolution} primaryColor={primaryColor} />
              </section>

              <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
                <h2 className="mb-3 text-sm font-bold text-[color:var(--fg)]">
                  Volume / semaine (kg ou t)
                </h2>
                <VolumeWeekBars weekly={item.weekly} primaryColor={primaryColor} />
              </section>
            </>
          ) : (
            <>
              <section className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 shadow-da-sm">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
                    Résultat demandé
                  </p>
                  <p className="mt-0.5 text-lg font-extrabold" style={{ color: primaryColor }}>
                    {item.objective?.trim() || '—'}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 shadow-da-sm">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
                    Dernier
                  </p>
                  <p className="mt-0.5 text-lg font-extrabold text-[color:var(--fg)]">
                    {item.lastResultPreview ?? '—'}
                  </p>
                </div>
              </section>

              {item.hasNumericResults ? (
                <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
                  <h2 className="mb-3 text-sm font-bold text-[color:var(--fg)]">
                    Évolution du résultat
                    {item.objective ? ` · ${item.objective}` : ''}
                  </h2>
                  <BlockResultCurve points={item.resultEvolution} primaryColor={primaryColor} />
                </section>
              ) : (
                <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
                  <h2 className="mb-3 text-sm font-bold text-[color:var(--fg)]">
                    Fois / semaine
                  </h2>
                  <CompletionsWeekBars weekly={item.weekly} primaryColor={primaryColor} />
                  {item.completionRate != null ? (
                    <p className="mt-3 text-sm text-[color:var(--muted)]">
                      Taux fait :{' '}
                      <span className="font-semibold text-[color:var(--fg)]">
                        {item.completionRate}%
                      </span>
                    </p>
                  ) : null}
                </section>
              )}

              {item.children.length ? (
                <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
                  <h2 className="mb-2 text-sm font-bold text-[color:var(--fg)]">Exercices du bloc</h2>
                  <ul className="divide-y divide-[var(--border)]">
                    {item.children.map((c) => (
                      <li key={c.name + (c.itemId ?? '')}>
                        {c.itemId ? (
                          <Link
                            href={`${base}/${c.itemId}`}
                            className="block py-2 text-sm font-medium"
                            style={{ color: primaryColor }}
                          >
                            {c.name} →
                          </Link>
                        ) : (
                          <span className="block py-2 text-sm text-[color:var(--muted)]">{c.name}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </>
          )}

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-da-sm">
            <h2 className="border-b border-[var(--border)] px-4 py-3 text-sm font-bold text-[color:var(--fg)]">
              Séances
            </h2>
            <ul className="divide-y divide-[var(--border)]">
              {item.occurrences.map((o) => (
                <li key={`${o.runId}-${o.at}`}>
                  <Link
                    href={`${base}/seance/${o.runId}`}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[var(--accent)]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[color:var(--fg)]">
                        {o.runTitle?.trim() || 'Séance'}
                      </p>
                      <p className="text-xs text-[color:var(--muted)]">
                        {new Date(o.at).toLocaleDateString('fr-FR')} · {o.preview}
                      </p>
                    </div>
                    <span className="text-xs font-bold" style={{ color: primaryColor }}>
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : null}

      {section === 'records' ? (
        <div className="grid gap-3">
          <p className="text-sm text-[color:var(--muted)]">
            {item.kind === 'exercise'
              ? 'Tes meilleurs chiffres sur cet exo.'
              : 'Tes meilleurs résultats sur ce bloc.'}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {item.kind === 'exercise' ? (
              <>
                <RecordCard
                  label="Estim. 1RM"
                  value={item.estimated1Rm != null ? `${item.estimated1Rm} kg` : '—'}
                  icon={<SoftIconKettlebell size={28} />}
                />
                <RecordCard
                  label="Charge max"
                  value={item.maxLoad != null ? `${item.maxLoad} kg` : '—'}
                  icon={<SoftIconKettlebell size={28} />}
                />
                <RecordCard
                  label="Max reps / série"
                  value={item.maxReps != null ? String(item.maxReps) : '—'}
                  icon={<SoftIconReps size={28} />}
                />
                <RecordCard
                  label="Tonnage max séance"
                  value={
                    item.maxSessionTonnage != null
                      ? formatVolumeKgOrT(item.maxSessionTonnage)
                      : '—'
                  }
                  icon={<SoftIconScale size={28} />}
                />
                <RecordCard
                  label="Séries max / sem."
                  value={item.maxSetsPerWeek != null ? String(item.maxSetsPerWeek) : '—'}
                  icon={<SoftIconDumbbell size={28} />}
                />
                <RecordCard
                  label="Best set"
                  value={item.bestSetPreview ?? '—'}
                  icon={<SoftIconHabits size={28} />}
                />
              </>
            ) : item.objective || item.bestResultPreview || item.lastResultPreview ? (
              <>
                <RecordCard
                  label="Meilleur résultat"
                  value={item.bestResultPreview ?? '—'}
                  icon={<SoftIconHabits size={28} />}
                />
                <RecordCard
                  label="Fois réalisées"
                  value={String(item.timesCompleted)}
                  icon={<SoftIconDumbbell size={28} />}
                />
                <RecordCard
                  label="Dernier résultat"
                  value={item.lastResultPreview ?? '—'}
                  icon={<SoftIconHourglass size={28} />}
                />
                <RecordCard
                  label="Régularité"
                  value={
                    item.maxCompletionsPerWeek != null
                      ? `${item.maxCompletionsPerWeek}× / sem.`
                      : '—'
                  }
                  icon={<SoftIconHabits size={28} />}
                />
                {item.progressionPreview ? (
                  <RecordCard
                    label="Progression"
                    value={item.progressionPreview}
                    icon={<SoftIconReps size={28} />}
                  />
                ) : null}
              </>
            ) : (
              <>
                <RecordCard
                  label="Fois réalisées"
                  value={String(item.timesCompleted)}
                  icon={<SoftIconDumbbell size={28} />}
                />
                <RecordCard
                  label="Régularité"
                  value={
                    item.maxCompletionsPerWeek != null
                      ? `${item.maxCompletionsPerWeek}× / sem.`
                      : '—'
                  }
                  icon={<SoftIconHabits size={28} />}
                />
                <RecordCard
                  label="Taux fait"
                  value={item.completionRate != null ? `${item.completionRate}%` : '—'}
                  icon={<SoftIconHourglass size={28} />}
                />
              </>
            )}
          </div>
        </div>
      ) : null}

      {section === 'apropos' ? (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
          {item.kind === 'exercise' ? (
            <div className="grid gap-3 text-sm">
              {about?.demoMediaPath || item.aboutMediaUrl ? (
                <div className="overflow-hidden rounded-xl bg-[var(--accent)] ring-1 ring-[var(--border)]">
                  <ExerciseDemoThumb
                    path={about?.demoMediaPath ?? item.aboutMediaUrl}
                    url={item.aboutMediaUrl}
                    size="lg"
                    alt={about?.name ?? item.name}
                    className="!ring-0"
                    eager
                  />
                </div>
              ) : null}
              <p className="font-semibold text-[color:var(--fg)]">{about?.name ?? item.name}</p>
              {about?.muscleGroup ? (
                <p className="text-[color:var(--muted)]">
                  Muscle :{' '}
                  <span className="font-semibold" style={{ color: primaryColor }}>
                    {about.muscleGroup}
                  </span>
                </p>
              ) : null}
              {about?.difficulty ? (
                <p className="text-[color:var(--muted)]">
                  Niveau : <span className="text-[color:var(--fg)]">{about.difficulty}</span>
                </p>
              ) : null}
              {about?.description ? (
                <p className="whitespace-pre-wrap text-[color:var(--fg)]">{about.description}</p>
              ) : item.notes ? (
                <p className="whitespace-pre-wrap text-[color:var(--fg)]">{item.notes}</p>
              ) : !about?.demoMediaPath && !item.aboutMediaUrl ? (
                <p className="text-[color:var(--muted)]">Pas de fiche détaillée.</p>
              ) : null}
              {about?.videoUrl ? (
                <a
                  href={about.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-extrabold shadow-da-sm on-brand"
                  style={{ backgroundColor: primaryColor, color: brandFg }}
                >
                  Voir la vidéo
                </a>
              ) : null}
            </div>
          ) : (
            <div className="grid gap-3 text-sm">
              <p className="font-semibold text-[color:var(--fg)]">{item.name}</p>
              <p className="text-[color:var(--muted)]">
                Type : <span className="text-[color:var(--fg)]">{item.type}</span>
              </p>
              {item.objective ? (
                <p className="text-[color:var(--muted)]">
                  Résultat demandé :{' '}
                  <span className="font-semibold" style={{ color: primaryColor }}>
                    {item.objective}
                  </span>
                </p>
              ) : null}
              {(() => {
                const timerCfg = parseTimerConfig(item.timerNote)
                if (!timerCfg) return null
                return (
                  <div className="rounded-xl bg-[var(--accent)]/40 px-3 py-2.5 ring-1 ring-[var(--border)]">
                    <p className="text-[10px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                      Minuteur
                    </p>
                    <p className="mt-1 font-semibold text-[color:var(--fg)]">
                      {summarizeTimerConfig(timerCfg)}
                    </p>
                  </div>
                )
              })()}
              {item.notes?.trim() ? (
                <div className="rounded-xl bg-[var(--accent)]/40 px-3 py-2.5 ring-1 ring-[var(--border)]">
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                    Notes
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-[color:var(--fg)]">{item.notes.trim()}</p>
                </div>
              ) : null}
              {!item.objective &&
              !item.notes?.trim() &&
              !parseTimerConfig(item.timerNote) &&
              !item.children.length ? (
                <p className="text-[color:var(--muted)]">Pas de détail supplémentaire.</p>
              ) : null}
              {item.children.length ? (
                <div className="grid gap-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
                    Exercices
                  </p>
                  <ul className="divide-y divide-[var(--border)] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--accent)]">
                    {item.children.map((c) => (
                      <li key={c.name + (c.itemId ?? '')}>
                        {c.itemId ? (
                          <Link
                            href={`${base}/${c.itemId}`}
                            className="block px-3 py-2.5"
                            style={{ color: primaryColor }}
                          >
                            <span className="font-medium">{c.name}</span>
                            {c.rxPreview ? (
                              <span className="mt-0.5 block text-xs font-normal text-[color:var(--muted)]">
                                {c.rxPreview}
                              </span>
                            ) : null}
                            {c.notes ? (
                              <span className="mt-0.5 block text-xs font-normal text-[color:var(--muted)]">
                                {c.notes}
                              </span>
                            ) : null}
                          </Link>
                        ) : (
                          <div className="px-3 py-2.5">
                            <span className="font-medium text-[color:var(--fg)]">{c.name}</span>
                            {c.rxPreview ? (
                              <span className="mt-0.5 block text-xs text-[color:var(--muted)]">
                                {c.rxPreview}
                              </span>
                            ) : null}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          )}
        </section>
      ) : null}
    </div>
  )
}
