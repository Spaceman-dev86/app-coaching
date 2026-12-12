'use client'

import Link from 'next/link'
import { type CSSProperties, type ReactNode } from 'react'
import { useFormStatus } from 'react-dom'

import {
  SoftIconDumbbell,
  SoftIconFlame,
  SoftIconHourglass,
  SoftIconKettlebell,
  SoftIconReps,
} from '@/src/components/design/clientPortalSoftIcons'
import {
  copyRunToMesSeancesAction,
  redoSessionRunAction,
  toggleFavoriteAction,
} from '../../app/c/[slug]/historique-actions'
import { contrastBrandFg } from '../../lib/coach/clientBrandTheme'
import { formatVolumeKgOrT } from '../../lib/client-portal/historyLand'
import {
  formatDurationLabel,
  formatTimeRangeLabel,
  type SessionReceiptStats,
} from '../../lib/client-portal/receiptStats'
import type {
  SessionRunRealized,
  SessionRunSnapshot,
} from '../../lib/client-portal/sessionRuns'
import { ClientRunHistoryDetail } from './ClientRunHistoryDetail'

export type HistoryRunSection = 'resume' | 'composition'

type Props = {
  slug: string
  primaryColor: string
  runId: string
  title: string
  whenLabel: string
  originLabel: string
  programLabel: string | null
  startedAt: string | null
  finishedAt: string | null
  stats: SessionReceiptStats
  feedback: {
    ressenti: string | null
    note: string | null
    difficulty: number | null
  }
  isFavorite: boolean
  section: HistoryRunSection
  snapshot: SessionRunSnapshot | null
  realized: SessionRunRealized | null
  error?: string | null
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

function PendingSubmit({
  idleLabel,
  pendingLabel,
  className,
  style,
}: {
  idleLabel: string
  pendingLabel: string
  className: string
  style?: CSSProperties
}) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className={className} style={style} aria-busy={pending}>
      {pending ? pendingLabel : idleLabel}
    </button>
  )
}

function RunActions({
  slug,
  runId,
  primaryColor,
  brandFg,
}: {
  slug: string
  runId: string
  primaryColor: string
  brandFg: string
}) {
  return (
    <div className="grid gap-2">
      <form action={redoSessionRunAction}>
        <input type="hidden" name="slug" value={slug} />
        <input type="hidden" name="run_id" value={runId} />
        <PendingSubmit
          idleLabel="Refaire la séance"
          pendingLabel="Préparation…"
          className="flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-extrabold shadow-da-sm on-brand disabled:opacity-70"
          style={{ backgroundColor: primaryColor, color: brandFg }}
        />
      </form>
      <form action={copyRunToMesSeancesAction}>
        <input type="hidden" name="slug" value={slug} />
        <input type="hidden" name="run_id" value={runId} />
        <PendingSubmit
          idleLabel="→ Mes séances"
          pendingLabel="Copie…"
          className="flex w-full items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-extrabold text-[color:var(--fg)] shadow-da-sm disabled:opacity-70"
        />
      </form>
    </div>
  )
}

export function ClientHistoryRunClient({
  slug,
  primaryColor,
  runId,
  title,
  whenLabel,
  originLabel,
  programLabel,
  startedAt,
  finishedAt,
  stats,
  feedback,
  isFavorite,
  section,
  snapshot,
  realized,
  error,
}: Props) {
  const brandFg = contrastBrandFg(primaryColor)
  const base = `/c/${slug}/historique`
  const runBase = `${base}/seance/${runId}`
  const returnTo = section === 'composition' ? `${runBase}/composition` : runBase
  const durationLabel = formatDurationLabel(stats.durationMin)
  const timeRange = formatTimeRangeLabel(startedAt, finishedAt)
  const tonnageLabel = stats.tonnageKg > 0 ? formatVolumeKgOrT(stats.tonnageKg) : '—'

  return (
    <div className="grid gap-4">
      <div>
        <Link
          href={`${base}?tab=seance`}
          className="text-xs font-bold text-[color:var(--muted)] hover:text-[color:var(--fg)]"
        >
          ← Historique
        </Link>
        <div className="mt-2 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold" style={{ color: primaryColor }}>
              {title}
            </h1>
            <p className="mt-1 text-sm text-[color:var(--muted)]">
              {[whenLabel, timeRange, durationLabel].filter(Boolean).join(' · ')}
            </p>
            <p className="mt-0.5 text-xs text-[color:var(--muted)]">
              {originLabel}
              {programLabel ? ` · ${programLabel}` : ''}
            </p>
          </div>
          <form action={toggleFavoriteAction}>
            <input type="hidden" name="slug" value={slug} />
            <input type="hidden" name="target_type" value="session_run" />
            <input type="hidden" name="target_id" value={runId} />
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

      {error ? (
        <p className="rounded-xl border border-[var(--border)] bg-[var(--accent)] px-3 py-2 text-sm text-[color:var(--muted)]">
          {error}
        </p>
      ) : null}

      <div
        className="flex gap-1 rounded-xl border border-[var(--border)] bg-[var(--accent)] p-1"
        role="tablist"
        aria-label="Fiche séance"
      >
        {(
          [
            ['resume', 'Résumé', runBase],
            ['composition', 'Composition', `${runBase}/composition`],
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
          {stats.muscleGroups.length > 0 ? (
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                Groupes musculaires
              </p>
              <p className="mt-1 text-sm font-semibold text-[color:var(--fg)]">
                {stats.muscleGroups.join(' · ')}
              </p>
            </section>
          ) : null}

          <div className="grid grid-cols-2 gap-2">
            <StatCard label="Charge" value={tonnageLabel} icon={<SoftIconKettlebell size={28} />} />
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
              label="Exercices"
              value={stats.exerciseCount > 0 ? String(stats.exerciseCount) : '—'}
              icon={<SoftIconDumbbell size={28} />}
            />
          </div>

          {feedback.ressenti || feedback.difficulty != null || feedback.note ? (
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
              <div className="mb-2 flex items-center gap-2">
                <SoftIconHourglass size={24} />
                <h2 className="text-sm font-bold text-[color:var(--fg)]">Ressentis</h2>
              </div>
              {feedback.ressenti ? (
                <p className="text-sm text-[color:var(--fg)]">
                  Ressenti :{' '}
                  <span className="font-semibold" style={{ color: primaryColor }}>
                    {feedback.ressenti}
                  </span>
                </p>
              ) : null}
              {feedback.difficulty != null ? (
                <p className="mt-1 text-sm text-[color:var(--muted)]">
                  Difficulté :{' '}
                  <span className="font-semibold text-[color:var(--fg)]">
                    {feedback.difficulty}/5
                  </span>
                </p>
              ) : null}
              {feedback.note ? (
                <p className="mt-2 whitespace-pre-wrap text-sm text-[color:var(--fg)]">
                  {feedback.note}
                </p>
              ) : null}
            </section>
          ) : null}

          <RunActions slug={slug} runId={runId} primaryColor={primaryColor} brandFg={brandFg} />
        </div>
      ) : null}

      {section === 'composition' ? (
        <div className="grid gap-4">
          <ClientRunHistoryDetail
            snapshot={snapshot}
            realized={realized}
            slug={slug}
            primaryColor={primaryColor}
          />
          <RunActions slug={slug} runId={runId} primaryColor={primaryColor} brandFg={brandFg} />
        </div>
      ) : null}
    </div>
  )
}
