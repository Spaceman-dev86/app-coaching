'use client'

import { useEffect, useId, useState, type CSSProperties, type FormEvent } from 'react'
import { createPortal } from 'react-dom'

import { clientPortalBrandStyle } from '@/src/lib/coach/clientBrandTheme'
import type { RealizedSet, SnapshotExercise } from '../../lib/client-portal/sessionRuns'

type Props = {
  item: SnapshotExercise
  setIndex: number
  initial: RealizedSet
  primaryColor: string
  /** Affiche que le repos tourne déjà derrière (player). */
  restRunning?: boolean
  onConfirm: (set: RealizedSet) => void
  onCancel: () => void
}

export function ClientSetLogPopup({
  item,
  setIndex,
  initial,
  primaryColor,
  restRunning = false,
  onConfirm,
  onCancel,
}: Props) {
  const titleId = useId()
  const [reps, setReps] = useState(initial.reps ?? '')
  const [load, setLoad] = useState(initial.load ?? '')
  const [rpe, setRpe] = useState(initial.rpe ?? '')
  const [note, setNote] = useState(initial.note ?? '')

  useEffect(() => {
    setReps(initial.reps ?? '')
    setLoad(initial.load ?? '')
    setRpe(initial.rpe ?? '')
    setNote(initial.note ?? '')
  }, [initial, setIndex])

  const showReps =
    (item.reps != null && String(item.reps).trim() !== '' && String(item.reps) !== '0') ||
    Boolean(initial.reps)
  const showLoad =
    Boolean(item.load) || Boolean(initial.load) || Boolean(item.tracks_external_load)
  const showRpe = item.rpe != null || Boolean(initial.rpe)

  function submit(e: FormEvent) {
    e.preventDefault()
    onConfirm({
      reps: showReps ? reps.trim() || null : null,
      load: showLoad ? load.trim() || null : null,
      rpe: showRpe ? rpe.trim() || null : null,
      note: note.trim() || null,
      done: true,
    })
  }

  if (typeof document === 'undefined') return null

  const themeAttr = document.querySelector('[data-theme]')?.getAttribute('data-theme')
  const fieldClass =
    'h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-[16px] font-semibold text-[color:var(--fg)] outline-none focus:border-[var(--brand)]'
  const demanded = [
    item.sets != null && item.sets !== '' ? `${item.sets} séries` : null,
    item.reps != null && item.reps !== '' ? `${item.reps} reps` : null,
    item.load ? String(item.load) : null,
    item.rpe != null ? `RPE ${item.rpe}` : null,
    item.rest_time ? `repos ${item.rest_time}` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center px-4 py-[max(1rem,env(safe-area-inset-top))] pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.75rem))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-theme={themeAttr || undefined}
      style={clientPortalBrandStyle(primaryColor) as CSSProperties}
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
        aria-label="Fermer"
        onClick={onCancel}
      />
      <form
        onSubmit={submit}
        className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-md"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
              Série {setIndex + 1}
            </p>
            <h3 id={titleId} className="text-lg font-extrabold text-[color:var(--fg)]">
              {item.name}
            </h3>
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
          <div className="rounded-xl bg-[var(--accent)]/50 px-3 py-2 text-xs text-[color:var(--muted)] ring-1 ring-[var(--border)]">
            <p className="font-bold uppercase tracking-wide">Demandé</p>
            <p className="mt-1 font-semibold text-[color:var(--fg)]">{demanded || '—'}</p>
          </div>

          {restRunning ? (
            <p className="text-[11px] font-semibold text-[color:var(--muted)]">
              Repos en cours en arrière-plan
            </p>
          ) : null}

          <p className="text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
            Réalisé
          </p>

          {showReps ? (
            <label className="grid gap-1 text-sm">
              <span className="font-semibold text-[color:var(--fg)]">Reps</span>
              <input
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                inputMode="numeric"
                className={fieldClass}
                style={{ caretColor: primaryColor }}
                autoFocus
              />
            </label>
          ) : null}

          {showLoad ? (
            <label className="grid gap-1 text-sm">
              <span className="font-semibold text-[color:var(--fg)]">Charge</span>
              <input
                value={load}
                onChange={(e) => setLoad(e.target.value)}
                inputMode="decimal"
                placeholder={item.load ? String(item.load) : 'ex. 60'}
                className={fieldClass}
                style={{ caretColor: primaryColor }}
                autoFocus={!showReps}
              />
            </label>
          ) : null}

          {showRpe ? (
            <label className="grid gap-1 text-sm">
              <span className="font-semibold text-[color:var(--fg)]">RPE</span>
              <input
                value={rpe}
                onChange={(e) => setRpe(e.target.value)}
                inputMode="decimal"
                className={fieldClass}
                style={{ caretColor: primaryColor }}
                autoFocus={!showReps && !showLoad}
              />
            </label>
          ) : null}

          {!showReps && !showLoad && !showRpe ? (
            <p className="text-sm text-[color:var(--muted)]">
              Pas de champs série (exo vidéo / à suivre). Valide pour marquer la série.
            </p>
          ) : null}

          <label className="grid gap-1 text-sm">
            <span className="font-semibold text-[color:var(--fg)]">Note</span>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optionnel"
              className={fieldClass}
              style={{ caretColor: primaryColor }}
            />
          </label>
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
            className="rounded-xl px-3 py-3 text-sm font-bold on-brand shadow-da-sm"
            style={{ backgroundColor: primaryColor }}
          >
            Valider la série
          </button>
        </div>
      </form>
    </div>,
    document.body,
  )
}
