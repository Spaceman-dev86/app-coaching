'use client'

import type { RealizedSet, SnapshotExercise } from '../../lib/client-portal/sessionRuns'
import {
  formatLoadLabel,
  formatRestLabel,
  parseRestSeconds,
} from '../../lib/client-portal/sessionRuns'

type Props = {
  item: SnapshotExercise
  setIndex: number
  initial: RealizedSet
  primaryColor: string
  disabled?: boolean
  onValidate: () => void
}

function prescribedLine(item: SnapshotExercise, set: RealizedSet): string {
  const parts = [
    set.reps || (item.reps != null && String(item.reps).trim() !== '' ? String(item.reps) : null)
      ? `${set.reps || item.reps} reps`
      : null,
    formatLoadLabel(set.load || item.load),
    set.rpe || item.rpe != null ? `RPE ${set.rpe || item.rpe}` : null,
    item.rest_time
      ? `repos ${formatRestLabel(parseRestSeconds(item.rest_time) ?? 0)}`
      : null,
  ].filter(Boolean)
  return parts.join(' · ') || '—'
}

export function ClientSetInlineRow({
  item,
  setIndex,
  initial,
  primaryColor,
  disabled = false,
  onValidate,
}: Props) {
  const line = prescribedLine(item, initial)

  return (
    <li
      className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 ${
        initial.done
          ? 'border-emerald-500/30 bg-emerald-500/10'
          : 'border-[var(--border)] bg-[var(--accent)]/30'
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-bold text-[color:var(--fg)]">Série {setIndex + 1}</p>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ${
              initial.done
                ? 'bg-emerald-500/15 text-emerald-200 ring-emerald-500/30'
                : 'bg-[var(--surface)] text-[color:var(--muted)] ring-[var(--border)]'
            }`}
          >
            {initial.done ? 'OK' : 'À faire'}
          </span>
        </div>
        <p className="mt-0.5 truncate text-[11px] text-[color:var(--muted)]">
          {initial.done
            ? [
                initial.reps ? `${initial.reps} reps` : null,
                formatLoadLabel(initial.load),
                initial.rpe ? `RPE ${initial.rpe}` : null,
                initial.extra?.value?.trim()
                  ? `${initial.extra.short_label?.trim() || initial.extra.label}: ${initial.extra.value.trim()}`
                  : null,
              ]
                .filter(Boolean)
                .join(' · ') || line
            : line}
        </p>
      </div>
      <button
        type="button"
        disabled={disabled}
        onClick={onValidate}
        className="shrink-0 rounded-lg px-3 py-2 text-xs font-bold on-brand disabled:opacity-50"
        style={{ backgroundColor: primaryColor }}
      >
        {initial.done ? 'Modifier' : 'Valider'}
      </button>
    </li>
  )
}
