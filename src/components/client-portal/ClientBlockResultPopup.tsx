'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'

import { SoftIconKettlebell } from '@/src/components/design/clientPortalSoftIcons'
import { clientPortalBrandStyle } from '@/src/lib/coach/clientBrandTheme'
import type { SnapshotBlock, SnapshotBlockExercise } from '../../lib/client-portal/sessionRuns'

export type BlockLoadEntry = { exerciseId: string; load: string }

type Props = {
  block: SnapshotBlock
  initialValue?: string | null
  initialNote?: string | null
  /** Charges déjà saisies (exo id → load). */
  initialLoads?: Record<string, string | null | undefined>
  primaryColor: string
  onConfirm: (payload: {
    value: string
    note: string | null
    loads: BlockLoadEntry[]
  }) => void
  onCancel: () => void
}

function unitKeyOf(block: SnapshotBlock): string {
  return String(block.expected_result_unit_key ?? '').trim().toLowerCase()
}

function isCompletedUnit(block: SnapshotBlock): boolean {
  return unitKeyOf(block) === 'completed'
}

function isNoteUnit(block: SnapshotBlock): boolean {
  return unitKeyOf(block) === 'note'
}

function valuePlaceholder(block: SnapshotBlock, mode: string): string {
  const key = unitKeyOf(block)
  if (mode === 'time' || key === 'time_min' || key === 'time_s' || key === 'rest_s') {
    return 'ex. 12:30'
  }
  if (key === 'rounds') return 'ex. 8'
  if (key === 'reps') return 'ex. 50'
  if (key === 'load_kg') return 'ex. 60'
  if (key === 'distance_m') return 'ex. 1000'
  if (key === 'cal') return 'ex. 120'
  if (key === 'rpe') return 'ex. 7'
  if (mode === 'number') return 'ex. 10'
  return 'Ta réponse'
}

function loadTargets(block: SnapshotBlock): SnapshotBlockExercise[] {
  return block.exercises.filter((ex) => Boolean(ex.tracks_external_load) || Boolean(ex.load_text))
}

export function ClientBlockResultPopup({
  block,
  initialValue,
  initialNote,
  initialLoads,
  primaryColor,
  onConfirm,
  onCancel,
}: Props) {
  const hasUnit = Boolean(block.expected_result_unit_id)
  const completed = hasUnit && isCompletedUnit(block)
  const noteOnly = hasUnit && isNoteUnit(block)
  const mode = block.expected_result_value_mode ?? 'number'
  const options = block.expected_result_list_options ?? []
  const loadExos = loadTargets(block)

  const label =
    block.objective?.trim() ||
    block.expected_result_short_label?.trim() ||
    (completed ? 'Effectué' : noteOnly ? 'Note' : 'Résultat')

  const [value, setValue] = useState(() =>
    completed ? 'ok' : noteOnly ? '' : (initialValue ?? ''),
  )
  const [note, setNote] = useState(() =>
    noteOnly ? (initialValue ?? initialNote ?? '') : (initialNote ?? ''),
  )
  const [loads, setLoads] = useState<Record<string, string>>(() => {
    const next: Record<string, string> = {}
    for (const ex of block.exercises) {
      if (ex.tracks_external_load || ex.load_text) {
        next[ex.id] = initialLoads?.[ex.id] ?? ''
      }
    }
    return next
  })
  const [missingHint, setMissingHint] = useState<string | null>(null)

  useEffect(() => {
    setValue(completed ? 'ok' : noteOnly ? '' : (initialValue ?? ''))
    setNote(noteOnly ? (initialValue ?? initialNote ?? '') : (initialNote ?? ''))
    const next: Record<string, string> = {}
    for (const ex of block.exercises) {
      if (ex.tracks_external_load || ex.load_text) {
        next[ex.id] = initialLoads?.[ex.id] ?? ''
      }
    }
    setLoads(next)
    setMissingHint(null)
  }, [initialValue, initialNote, initialLoads, block, completed, noteOnly])

  function missingLoadNames(): string[] {
    return loadExos
      .filter((ex) => !String(loads[ex.id] ?? '').trim())
      .map((ex) => ex.name)
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const missLoads = missingLoadNames()
    if (missLoads.length) {
      setMissingHint(
        missLoads.length === 1
          ? `Il manque la charge pour ${missLoads[0]}.`
          : `Il manque la charge pour : ${missLoads.join(', ')}.`,
      )
      return
    }
    const loadEntries: BlockLoadEntry[] = loadExos.map((ex) => ({
      exerciseId: ex.id,
      load: String(loads[ex.id] ?? '').trim(),
    }))
    const noteTrim = note.trim()
    if (!hasUnit) {
      onConfirm({ value: 'ok', note: noteTrim || null, loads: loadEntries })
      return
    }
    if (completed) {
      onConfirm({ value: 'ok', note: noteTrim || null, loads: loadEntries })
      return
    }
    if (noteOnly) {
      if (!noteTrim) return
      onConfirm({ value: noteTrim, note: noteTrim, loads: loadEntries })
      return
    }
    const valueTrim = value.trim()
    if (!valueTrim) return
    onConfirm({ value: valueTrim, note: noteTrim || null, loads: loadEntries })
  }

  const canSubmit = (() => {
    if (missingLoadNames().length) return false
    if (!hasUnit) return true
    if (completed) return true
    if (noteOnly) return Boolean(note.trim())
    return Boolean(value.trim())
  })()

  const fieldClass =
    'h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-[16px] font-semibold text-[color:var(--fg)] outline-none focus:border-[var(--brand)]'
  const areaClass =
    'min-h-[5.5rem] w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[16px] font-medium text-[color:var(--fg)] outline-none focus:border-[var(--brand)]'

  if (typeof document === 'undefined') return null

  const themeAttr =
    typeof document !== 'undefined'
      ? document.querySelector('[data-theme]')?.getAttribute('data-theme')
      : null

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center px-4 py-[max(1rem,env(safe-area-inset-top))] pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.75rem))]"
      role="dialog"
      aria-modal="true"
      aria-label="Résultat du bloc"
      data-theme={themeAttr || undefined}
      style={clientPortalBrandStyle(primaryColor)}
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
        aria-label="Fermer"
        onClick={onCancel}
      />
      <form
        onSubmit={submit}
        className="no-scrollbar relative z-10 max-h-[min(72dvh,36rem)] w-full max-w-sm overflow-y-auto overscroll-contain rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-md"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
              Fin de bloc
            </p>
            <h3 className="text-lg font-extrabold text-[color:var(--fg)]">{block.title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg px-2 py-1 text-sm font-bold text-[color:var(--muted)] hover:bg-[var(--accent)]"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 grid gap-3">
          {hasUnit ? (
            completed ? (
              <div className="rounded-xl bg-emerald-500/10 px-3 py-2.5 text-sm font-semibold text-emerald-200 ring-1 ring-emerald-500/25">
                Bloc effectué
              </div>
            ) : (
              <div className="rounded-xl bg-[var(--accent)]/50 px-3 py-2 text-xs text-[color:var(--muted)] ring-1 ring-[var(--border)]">
                <p className="font-bold uppercase tracking-wide">Demandé par ton coach</p>
                <p className="mt-1 font-semibold text-[color:var(--fg)]">{label}</p>
              </div>
            )
          ) : null}

          {loadExos.length ? (
            <div className="grid gap-2">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">
                <SoftIconKettlebell size={16} />
                Charges utilisées
              </p>
              {loadExos.map((ex) => (
                <label key={ex.id} className="grid gap-1 text-sm">
                  <span className="font-semibold text-[color:var(--fg)]">{ex.name}</span>
                  <input
                    value={loads[ex.id] ?? ''}
                    onChange={(e) =>
                      setLoads((prev) => ({ ...prev, [ex.id]: e.target.value }))
                    }
                    inputMode="decimal"
                    placeholder={ex.load_text?.trim() || 'ex. 60'}
                    className={fieldClass}
                    style={{ caretColor: primaryColor }}
                    required
                  />
                </label>
              ))}
            </div>
          ) : null}

          {hasUnit && !completed && !noteOnly && mode === 'list' && options.length ? (
            <label className="grid gap-1 text-sm">
              <span className="font-semibold text-[color:var(--fg)]">{label}</span>
              <select
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className={fieldClass}
                required
                autoFocus={!loadExos.length}
              >
                <option value="" disabled>
                  Choisir…
                </option>
                {options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          {hasUnit && !completed && !noteOnly && !(mode === 'list' && options.length) ? (
            <label className="grid gap-1 text-sm">
              <span className="font-semibold text-[color:var(--fg)]">
                {label}
                {block.expected_result_short_label &&
                block.expected_result_short_label !== label ? (
                  <span className="ml-1 font-normal text-[color:var(--muted)]">
                    ({block.expected_result_short_label})
                  </span>
                ) : null}
              </span>
              <input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                inputMode={
                  mode === 'number' ||
                  mode === 'time' ||
                  ['rounds', 'reps', 'load_kg', 'distance_m', 'cal', 'rpe', 'time_min', 'time_s', 'rest_s'].includes(
                    unitKeyOf(block),
                  )
                    ? 'decimal'
                    : 'text'
                }
                placeholder={valuePlaceholder(block, mode)}
                className={fieldClass}
                style={{ caretColor: primaryColor }}
                required
                autoFocus={!loadExos.length}
              />
            </label>
          ) : null}

          {hasUnit ? (
            <label className="grid gap-1 text-sm">
              <span className="font-semibold text-[color:var(--fg)]">
                {noteOnly ? 'Note' : 'Ajouter une note'}
                {noteOnly ? (
                  <span className="ml-1 text-[color:var(--muted)]">(requise)</span>
                ) : (
                  <span className="ml-1 font-normal text-[color:var(--muted)]">(optionnel)</span>
                )}
              </span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={noteOnly ? 'Ta note…' : 'Optionnel'}
                className={areaClass}
                style={{ caretColor: primaryColor }}
                required={noteOnly}
                autoFocus={noteOnly && !loadExos.length}
              />
            </label>
          ) : null}

          {missingHint ? (
            <p className="text-sm font-semibold text-red-400" role="alert">
              {missingHint}
            </p>
          ) : null}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[var(--border)] bg-[var(--accent)]/40 px-3 py-3 text-sm font-bold text-[color:var(--fg)]"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={!canSubmit}
            className="rounded-xl px-3 py-3 text-sm font-bold on-brand shadow-da-sm disabled:opacity-50"
            style={{ backgroundColor: primaryColor }}
          >
            Valider
          </button>
        </div>
      </form>
    </div>,
    document.body,
  )
}
