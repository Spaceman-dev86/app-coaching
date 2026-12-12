'use client'

import { useEffect, useId, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'

import { clientPortalBrandStyle } from '@/src/lib/coach/clientBrandTheme'
import type { SessionRunFeedback } from '../../lib/sessions/runFeedback'

export type SessionFeedbackObjectives = {
  ressenti: boolean
  note: boolean
  difficulty: boolean
}

const RESSENTI_OPTIONS = [
  { value: 'excellent', label: 'Excellent' },
  { value: 'bien', label: 'Bien' },
  { value: 'moyen', label: 'Moyen' },
  { value: 'difficile', label: 'Difficile' },
] as const

/** Affichage gauche→droite : très dur → facile. Valeur : 5 = très dur, 1 = facile. */
const DIFFICULTY_FACES = ['😫', '😕', '😐', '🙂', '😄'] as const

type Props = {
  open: boolean
  objectives: SessionFeedbackObjectives
  primaryColor: string
  pending?: boolean
  onCancel: () => void
  onConfirm: (feedback: SessionRunFeedback) => void
}

export function ClientSessionFeedbackPopup({
  open,
  objectives,
  primaryColor,
  pending = false,
  onCancel,
  onConfirm,
}: Props) {
  const titleId = useId()
  const [ressenti, setRessenti] = useState('')
  const [note, setNote] = useState('')
  const [difficulty, setDifficulty] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setRessenti('')
    setNote('')
    setDifficulty(null)
    setError(null)
  }, [open])

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && !pending) onCancel()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, pending, onCancel])

  if (!open || typeof document === 'undefined') return null

  function submit(e: FormEvent) {
    e.preventDefault()
    if (pending) return
    if (objectives.ressenti && !ressenti.trim()) {
      setError('Choisis ton ressenti.')
      return
    }
    if (objectives.difficulty && (difficulty == null || difficulty < 1 || difficulty > 5)) {
      setError('Indique la difficulté.')
      return
    }
    setError(null)
    onConfirm({
      ressenti: objectives.ressenti ? ressenti.trim() : null,
      note: objectives.note ? note.trim() || null : null,
      difficulty: objectives.difficulty ? difficulty : null,
    })
  }

  const noteClass =
    'min-h-[5rem] w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[16px] font-medium text-[color:var(--fg)] outline-none focus:border-[var(--brand)]'

  const themeAttr = document.querySelector('[data-theme]')?.getAttribute('data-theme')

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center px-4 py-[max(1rem,env(safe-area-inset-top))] pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.75rem))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-theme={themeAttr || undefined}
      style={clientPortalBrandStyle(primaryColor)}
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
        aria-label="Fermer"
        disabled={pending}
        onClick={() => {
          if (!pending) onCancel()
        }}
      />
      <form
        onSubmit={submit}
        className="no-scrollbar relative z-10 max-h-[min(72dvh,36rem)] w-full max-w-sm overflow-y-auto overscroll-contain rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-da-md"
      >
        <h2 id={titleId} className="text-base font-extrabold text-[color:var(--fg)]">
          Comment s’est passée la séance ?
        </h2>
        <p className="mt-1 text-xs text-[color:var(--muted)]">
          Ton coach verra ces retours.
        </p>

        <div className="mt-4 grid gap-4">
          {objectives.ressenti ? (
            <fieldset className="grid gap-2">
              <legend className="text-[10px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                Ressenti
              </legend>
              <div className="grid grid-cols-2 gap-2">
                {RESSENTI_OPTIONS.map((opt) => {
                  const active = ressenti === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={pending}
                      onClick={() => setRessenti(opt.value)}
                      className={`rounded-xl px-3 py-2.5 text-sm font-bold ring-1 transition ${
                        active
                          ? 'on-brand ring-transparent'
                          : 'bg-[var(--accent)]/40 text-[color:var(--fg)] ring-[var(--border)]'
                      }`}
                      style={active ? { backgroundColor: primaryColor } : undefined}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          ) : null}

          {objectives.difficulty ? (
            <fieldset className="grid gap-2">
              <legend className="text-[10px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                Difficulté
              </legend>
              <div className="flex justify-between gap-1">
                {DIFFICULTY_FACES.map((face, i) => {
                  const value = DIFFICULTY_FACES.length - i
                  const active = difficulty === value
                  return (
                    <button
                      key={value}
                      type="button"
                      disabled={pending}
                      onClick={() => setDifficulty(value)}
                      className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ring-1 transition ${
                        active
                          ? 'bg-[var(--brand)]/25 ring-[var(--brand)]'
                          : 'bg-[var(--accent)]/40 ring-[var(--border)]'
                      }`}
                      aria-label={`Difficulté ${value} sur 5`}
                    >
                      {face}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          ) : null}

          {objectives.note ? (
            <label className="grid gap-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                Note (optionnel)
              </span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                disabled={pending}
                rows={3}
                className={noteClass}
                style={{ caretColor: primaryColor }}
                placeholder="Un détail pour ton coach…"
              />
            </label>
          ) : null}

          {error ? <p className="text-sm font-semibold text-red-400">{error}</p> : null}

          <div className="grid gap-2">
            <button
              type="submit"
              disabled={pending}
              className="rounded-xl px-3 py-3 text-sm font-bold on-brand shadow-da-sm disabled:opacity-50"
              style={{ backgroundColor: primaryColor }}
            >
              {pending ? 'Enregistrement…' : 'Valider'}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={onCancel}
              className="rounded-xl border border-[var(--border)] bg-[var(--accent)]/40 px-3 py-2.5 text-xs font-bold text-[color:var(--fg)] disabled:opacity-50"
            >
              Annuler
            </button>
          </div>
        </div>
      </form>
    </div>,
    document.body
  )
}

export function hasAnyFeedbackObjective(o: SessionFeedbackObjectives): boolean {
  return o.ressenti || o.note || o.difficulty
}
