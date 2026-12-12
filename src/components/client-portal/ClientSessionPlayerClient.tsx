'use client'

import { useEffect, useId, useMemo, useState, useTransition } from 'react'
import { flushSync } from 'react-dom'

import {
  abandonSessionRunAsPasFaitAction,
  cancelSessionRunAction,
  finishSessionRunAction,
  saveSessionRunProgressAction,
} from '../../app/c/[slug]/session-run-actions'
import { parseTimerConfig } from '../../lib/blocks/timerConfig'
import {
  allSetsDone,
  ensureExerciseSets,
  formatRestLabel,
  hasPrescriptionFields,
  parseRestSeconds,
  parseSetsCount,
  resolveExerciseStatusFromSets,
  someSetsDone,
  upsertBlockResult,
  type ItemRunStatus,
  type RealizedSet,
  type SessionRunRealized,
  type SessionRunSnapshot,
  type SnapshotBlock,
  type SnapshotBlockExercise,
  type SnapshotExercise,
  type SnapshotItem,
} from '../../lib/client-portal/sessionRuns'
import { contrastBrandFg } from '../../lib/coach/clientBrandTheme'
import { ExerciseDemoThumb } from '../exercises/ExerciseDemoThumb'
import { Dialog } from '../ui/Dialog'
import { IconOpen } from '../ui/icons'
import type { ClientUnitOption } from '../../lib/client-portal/loadClientUnits'
import type { SessionRunFeedback } from '../../lib/sessions/runFeedback'
import { ClientBlockResultPopup } from './ClientBlockResultPopup'
import { ClientRestTimer } from './ClientRestTimer'
import {
  ClientSessionFeedbackPopup,
  hasAnyFeedbackObjective,
  type SessionFeedbackObjectives,
} from './ClientSessionFeedbackPopup'
import { ClientSetInlineRow } from './ClientSetInlineRow'
import { ClientSetLogPopup } from './ClientSetLogPopup'

type Props = {
  slug: string
  sessionId: string
  runId: string
  primaryColor: string
  snapshot: SessionRunSnapshot
  initialRealized: SessionRunRealized
  /** Unités coach + plateforme pour « autre unité » en validation série. */
  units?: ClientUnitOption[]
  /** Override redirect after save/finish (ex. run libre). */
  returnTo?: string
  /** Champs feedback coach (sessions.objective_*). Défaut : tous on. */
  feedbackObjectives?: SessionFeedbackObjectives
}

type ActivePanel =
  | { kind: 'exercise'; itemId: string }
  | { kind: 'block'; itemId: string }
  | null

function statusLabel(status: ItemRunStatus) {
  if (status === 'fait') return 'Fait'
  if (status === 'partiel') return 'Partiel'
  if (status === 'non_fait') return 'Non fait'
  return 'À faire'
}

function statusClass(status: ItemRunStatus) {
  if (status === 'fait') return 'bg-emerald-500/15 text-emerald-200 ring-emerald-500/30'
  if (status === 'partiel') return 'bg-sky-500/15 text-sky-200 ring-sky-500/30'
  if (status === 'non_fait') return 'bg-amber-500/15 text-amber-200 ring-amber-500/30'
  return 'bg-[var(--accent)] text-[color:var(--muted)] ring-[var(--border)]'
}

const cardClass =
  'rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-da-sm'
const secondaryBtnClass =
  'rounded-xl border border-[var(--border)] bg-[var(--accent)]/40 px-3 py-2.5 text-xs font-bold text-[color:var(--fg)] transition hover:border-[var(--brand)]/40 disabled:opacity-50'
const primaryBtnClass =
  'rounded-xl px-3 py-3 text-sm font-bold on-brand shadow-da-sm disabled:opacity-50'

function metaLine(item: SnapshotItem) {
  if (item.kind === 'block') {
    const n = item.exercises.length
    return `${n} exo${n > 1 ? 's' : ''}${item.type ? ` · ${item.type}` : ''}`
  }
  const parts: string[] = []
  if (item.sets != null && item.sets !== '' && String(item.sets) !== '0') {
    parts.push(`${item.sets} séries`)
  }
  if (item.reps != null && item.reps !== '' && String(item.reps) !== '0') {
    parts.push(`${item.reps} reps`)
  }
  if (item.load) parts.push(String(item.load))
  if (item.rest_time) parts.push(`repos ${item.rest_time}`)
  return parts.join(' · ') || null
}

function blockExerciseMeta(ex: SnapshotBlockExercise): string | null {
  if (ex.rx_lines?.length) return ex.rx_lines.join(' · ')
  const hasSets = ex.sets != null && String(ex.sets).trim() !== '' && String(ex.sets) !== '0'
  const hasReps = ex.reps != null && String(ex.reps).trim() !== '' && String(ex.reps) !== '0'
  const parts = [
    hasSets && hasReps
      ? `${ex.sets}×${ex.reps}`
      : hasReps
        ? `${ex.reps} reps`
        : hasSets
          ? `${ex.sets} séries`
          : null,
    ex.load_text?.trim() || null,
    ex.rest_seconds != null && ex.rest_seconds > 0
      ? `repos ${formatRestLabel(ex.rest_seconds)}`
      : null,
  ].filter(Boolean)
  return parts.length ? parts.join(' · ') : null
}

function blockTimerSeconds(block: SnapshotBlock): number | null {
  const cfg = parseTimerConfig(block.timer_note)
  if (!cfg) return null
  if (cfg.kind === 'countdown') return cfg.duration_seconds > 0 ? cfg.duration_seconds : null
  if (cfg.kind === 'circuit') {
    const cycle = cfg.work_seconds + cfg.rest_seconds
    const total = cfg.rounds * cycle
    return total > 0 ? total : null
  }
  return null
}

function blockTimerLabel(block: SnapshotBlock): string {
  const cfg = parseTimerConfig(block.timer_note)
  if (!cfg) return 'Minuteur'
  if (cfg.kind === 'countdown') return 'Minuteur'
  if (cfg.kind === 'circuit') return `Circuit · ${cfg.rounds} tours`
  return 'Timer'
}

const DEFAULT_FEEDBACK_OBJECTIVES: SessionFeedbackObjectives = {
  ressenti: true,
  note: true,
  difficulty: true,
}

export function ClientSessionPlayerClient({
  slug,
  sessionId,
  runId,
  primaryColor,
  snapshot,
  initialRealized,
  units = [],
  returnTo,
  feedbackObjectives = DEFAULT_FEEDBACK_OBJECTIVES,
}: Props) {
  const [realized, setRealized] = useState<SessionRunRealized>(() => {
    let next = initialRealized
    for (const item of snapshot.items) {
      if (item.kind === 'exercise') next = ensureExerciseSets(next, item)
    }
    return next
  })
  const [pending, startTransition] = useTransition()
  const [active, setActive] = useState<ActivePanel>(null)
  const [restSeconds, setRestSeconds] = useState<number | null>(null)
  const [restEpoch, setRestEpoch] = useState(0)
  const [logSetIndex, setLogSetIndex] = useState<number | null>(null)
  const [exerciseNoteOpen, setExerciseNoteOpen] = useState(false)
  const [exerciseNoteDraft, setExerciseNoteDraft] = useState('')
  const [saveFlash, setSaveFlash] = useState(false)
  const [statusMenuOpen, setStatusMenuOpen] = useState(false)
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [aboutExercise, setAboutExercise] = useState<
    SnapshotBlockExercise | SnapshotExercise | null
  >(null)
  const [blockResultTarget, setBlockResultTarget] = useState<SnapshotBlock | null>(null)
  const statusDialogTitleId = useId()
  const aboutDialogTitleId = useId()
  const exerciseNoteTitleId = useId()

  const sessionReturnTo =
    returnTo ?? `/c/${slug}/programme/seance/${sessionId}`

  const doneCount = useMemo(() => {
    return Object.values(realized.items).filter(
      (e) => e.status === 'fait' || e.status === 'partiel'
    ).length
  }, [realized])

  const total = snapshot.items.length

  const activeItem = useMemo(() => {
    if (!active) return null
    return snapshot.items.find((i) => i.id === active.itemId) ?? null
  }, [active, snapshot.items])

  const activeExercise = activeItem?.kind === 'exercise' ? activeItem : null
  const activeBlock = activeItem?.kind === 'block' ? activeItem : null

  const activeBlockTimerSeconds = useMemo(() => {
    if (!activeBlock) return null
    return blockTimerSeconds(activeBlock)
  }, [activeBlock])

  useEffect(() => {
    if (!saveFlash) return
    const t = window.setTimeout(() => setSaveFlash(false), 1500)
    return () => window.clearTimeout(t)
  }, [saveFlash])

  function patchItem(itemId: string, patch: Partial<SessionRunRealized['items'][string]>) {
    setRealized((prev) => ({
      ...prev,
      items: {
        ...prev.items,
        [itemId]: {
          ...prev.items[itemId],
          ...patch,
        },
      },
    }))
  }

  function openExercise(item: SnapshotExercise) {
    setRealized((prev) => ensureExerciseSets(prev, item))
    setActive({ kind: 'exercise', itemId: item.id })
    setRestSeconds(null)
    setLogSetIndex(null)
    setExerciseNoteOpen(false)
  }

  function openBlock(item: SnapshotBlock) {
    setActive({ kind: 'block', itemId: item.id })
    setRestSeconds(null)
  }

  function closePanel() {
    setActive(null)
    setRestSeconds(null)
    setLogSetIndex(null)
    setExerciseNoteOpen(false)
  }

  /** Ouvre la popup série et lance le repos en fond tout de suite. */
  function openSetLog(item: SnapshotExercise, setIndex: number) {
    setLogSetIndex(setIndex)
    const rest = parseRestSeconds(item.rest_time)
    if (rest && rest > 0) {
      setRestEpoch((n) => n + 1)
      setRestSeconds(rest)
    }
  }

  /** Revient à la liste déjà positionnée sur l’item (pas d’anim de scroll). */
  function closePanelToItem(itemId: string) {
    flushSync(() => {
      closePanel()
    })
    const el = document.querySelector(`[data-run-item-id="${CSS.escape(itemId)}"]`)
    if (!(el instanceof HTMLElement)) return
    el.scrollIntoView({ block: 'center', behavior: 'auto' })
  }

  function markExerciseFait(itemId: string, note?: string | null) {
    const entry = realized.items[itemId]
    const nextStatus = resolveExerciseStatusFromSets(entry?.sets, 'fait')
    const next: SessionRunRealized = {
      ...realized,
      items: {
        ...realized.items,
        [itemId]: {
          ...entry,
          status: nextStatus === 'pending' ? 'fait' : nextStatus,
          note: note?.trim() || entry?.note || null,
        },
      },
    }
    setRealized(next)
    autosave(next)
    setExerciseNoteOpen(false)
    closePanelToItem(itemId)
  }

  function requestFinishExercise(item: SnapshotExercise) {
    setExerciseNoteDraft(realized.items[item.id]?.note ?? '')
    setExerciseNoteOpen(true)
  }

  function markExerciseNonFait(itemId: string) {
    patchItem(itemId, { status: 'non_fait' })
    closePanelToItem(itemId)
  }

  function confirmSet(item: SnapshotExercise, setIndex: number, setData: RealizedSet) {
    const ensured = ensureExerciseSets(realized, item)
    const entry = ensured.items[item.id]
    const sets = [...(entry.sets ?? [])]
    sets[setIndex] = setData
    const complete = allSetsDone(sets)
    const next: SessionRunRealized = {
      ...ensured,
      items: {
        ...ensured.items,
        [item.id]: {
          ...entry,
          sets,
          status: complete
            ? 'fait'
            : someSetsDone(sets)
              ? 'partiel'
              : entry.status === 'fait'
                ? 'fait'
                : 'pending',
        },
      },
    }
    setRealized(next)
    autosave(next)
    setLogSetIndex(null)
  }

  function toggleBlockExercise(blockId: string, exoId: string) {
    const entry = realized.items[blockId] ?? { status: 'pending' as const }
    const map = { ...(entry.blockExercises ?? {}) }
    const cur = map[exoId]?.status ?? 'pending'
    const nextStatus: ItemRunStatus =
      cur === 'pending' ? 'fait' : cur === 'fait' ? 'non_fait' : 'pending'
    map[exoId] = { status: nextStatus }
    const next: SessionRunRealized = {
      ...realized,
      items: {
        ...realized.items,
        [blockId]: { ...entry, blockExercises: map, status: 'pending' },
      },
    }
    setRealized(next)
    autosave(next)
  }

  function applyFinishBlock(
    block: SnapshotBlock,
    as: 'fait' | 'non_fait',
    base: SessionRunRealized = realized,
  ) {
    const entry = base.items[block.id] ?? { status: 'pending' as const }
    const map = { ...(entry.blockExercises ?? {}) }
    for (const ex of block.exercises) {
      if (!map[ex.id]) map[ex.id] = { status: 'pending' }
      if (map[ex.id].status === 'pending') {
        map[ex.id] = { status: as }
      }
    }
    const allFait =
      block.exercises.length > 0 &&
      block.exercises.every((ex) => map[ex.id]?.status === 'fait')
    const anyFait = Object.values(map).some((e) => e.status === 'fait')
    const next: SessionRunRealized = {
      ...base,
      items: {
        ...base.items,
        [block.id]: {
          ...entry,
          blockExercises: map,
          status: as === 'non_fait' && !anyFait ? 'non_fait' : allFait || anyFait ? 'fait' : 'non_fait',
        },
      },
    }
    setRealized(next)
    autosave(next)
    closePanelToItem(block.id)
  }

  function blockNeedsLoadCapture(block: SnapshotBlock): boolean {
    return block.exercises.some((ex) => Boolean(ex.tracks_external_load) || Boolean(ex.load_text))
  }

  function finishBlock(block: SnapshotBlock, as: 'fait' | 'non_fait' = 'fait') {
    if (as === 'fait' && (block.expected_result_unit_id || blockNeedsLoadCapture(block))) {
      setBlockResultTarget(block)
      return
    }
    applyFinishBlock(block, as)
  }

  function confirmBlockResult(
    block: SnapshotBlock,
    payload: {
      value: string
      note: string | null
      loads: { exerciseId: string; load: string }[]
    },
  ) {
    // Évite le jump viewport (clavier iOS / focus) au retour liste.
    if (typeof document !== 'undefined') {
      const el = document.activeElement
      if (el instanceof HTMLElement) el.blur()
    }
    const entry = realized.items[block.id] ?? { status: 'pending' as const }
    const map = { ...(entry.blockExercises ?? {}) }
    for (const row of payload.loads) {
      const prev = map[row.exerciseId] ?? { status: 'pending' as const }
      map[row.exerciseId] = { ...prev, load: row.load }
    }
    let next: SessionRunRealized = {
      ...realized,
      items: {
        ...realized.items,
        [block.id]: {
          ...entry,
          blockExercises: map,
          note: payload.note,
        },
      },
    }
    if (block.expected_result_unit_id) {
      next = upsertBlockResult(next, {
        block_id: block.id,
        unit_id: block.expected_result_unit_id,
        unit_key: block.expected_result_unit_key ?? null,
        value: payload.value,
        note: payload.note,
      })
    }
    setBlockResultTarget(null)
    applyFinishBlock(block, 'fait', next)
  }

  function persist(action: 'save' | 'finish', feedback?: SessionRunFeedback) {
    const fd = new FormData()
    fd.set('slug', slug)
    fd.set('session_id', sessionId)
    fd.set('run_id', runId)
    fd.set('realized', JSON.stringify(realized))
    if (returnTo) fd.set('return_to', returnTo)
    if (action === 'save') fd.set('stay', '1')
    if (action === 'finish' && feedback) {
      if (feedback.ressenti) fd.set('feedback_ressenti', feedback.ressenti)
      if (feedback.note) fd.set('feedback_note', feedback.note)
      if (feedback.difficulty != null) {
        fd.set('feedback_difficulty', String(feedback.difficulty))
      }
    }
    startTransition(() => {
      if (action === 'save') {
        void saveSessionRunProgressAction(fd).then(() => setSaveFlash(true))
      } else {
        void finishSessionRunAction(fd)
      }
    })
  }

  function requestFinish() {
    if (hasAnyFeedbackObjective(feedbackObjectives)) {
      setFeedbackOpen(true)
      return
    }
    persist('finish')
  }

  /** Autosave silencieux (API) — pas de server action / refresh RSC. */
  function autosave(next: SessionRunRealized) {
    void fetch(`/api/c/${encodeURIComponent(slug)}/session-runs/${encodeURIComponent(runId)}/progress`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ realized: next }),
      keepalive: true,
    }).catch(() => {
      /* silencieux — l’état local reste la source UI */
    })
  }

  const exerciseSets = activeExercise
    ? realized.items[activeExercise.id]?.sets ?? []
    : []

  function applyStatusChoice(choice: 'todo' | 'pas_fait') {
    setStatusMenuOpen(false)
    startTransition(async () => {
      const fd = new FormData()
      fd.set('slug', slug)
      fd.set('run_id', runId)
      fd.set('session_id', sessionId)
      // Remettre / Non fait → Accueil (pas la fiche séance)
      fd.set('return_to', `/c/${slug}/home`)
      if (choice === 'todo') {
        await cancelSessionRunAction(fd)
        return
      }
      fd.set('realized', JSON.stringify(realized))
      await abandonSessionRunAsPasFaitAction(fd)
    })
  }

  return (
    <div className="grid gap-4">
      <button
        type="button"
        onClick={() => setStatusMenuOpen(true)}
        className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-left shadow-da-sm transition hover:border-[var(--brand)]/40"
        aria-haspopup="dialog"
        aria-expanded={statusMenuOpen}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
              Mode run
            </p>
            <p className="text-sm font-semibold text-[color:var(--fg)]">
              {doneCount}/{total} traité{doneCount > 1 ? 's' : ''}
            </p>
          </div>
          <span
            className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide on-brand"
            style={{ backgroundColor: primaryColor }}
          >
            En cours
          </span>
        </div>
        <p className="mt-2 text-xs text-[color:var(--muted)]">
          Touche pour changer le statut · Ordre libre — démarre un exo ou un bloc.
        </p>
      </button>

      <Dialog
        open={statusMenuOpen}
        title="Statut de la séance"
        titleId={statusDialogTitleId}
        onClose={() => setStatusMenuOpen(false)}
        maxWidthClass="max-w-sm"
        align="center"
        brandColor={primaryColor}
        brandFg={contrastBrandFg(primaryColor)}
      >
        <p className="text-sm text-[color:var(--muted)]">
          La séance est <span className="font-semibold text-[color:var(--fg)]">en cours</span>. Tu
          peux l’abandonner pour en démarrer une autre. Pour la marquer{' '}
          <span className="font-semibold text-[color:var(--fg)]">faite</span>, utilise{' '}
          <span className="font-semibold text-[color:var(--fg)]">Terminer la séance</span>.
        </p>
        <div className="mt-4 grid gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={() => applyStatusChoice('todo')}
            className="rounded-xl border border-[var(--border)] bg-[var(--accent)]/40 px-3.5 py-3 text-left transition hover:border-[var(--brand)]/50 disabled:opacity-50"
          >
            <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-[color:var(--fg)]">
              Remettre
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ${statusClass('pending')}`}
              >
                {statusLabel('pending')}
              </span>
            </p>
            <p className="mt-1 text-xs text-[color:var(--muted)]">
              Annule cette ouverture. Tout ce qui a été saisi sera perdu. Tu pourras démarrer une
              autre séance.
            </p>
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => applyStatusChoice('pas_fait')}
            className="rounded-xl border border-[var(--border)] bg-[var(--accent)]/40 px-3.5 py-3 text-left transition hover:border-[var(--brand)]/50 disabled:opacity-50"
          >
            <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-[color:var(--fg)]">
              Marquer
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ${statusClass('non_fait')}`}
              >
                {statusLabel('non_fait')}
              </span>
            </p>
            <p className="mt-1 text-xs text-[color:var(--muted)]">
              Marque la séance en Non fait pour ton coach. Les séries déjà validées sont
              gardées ; le reste passe en Non fait. Tu pourras la refaire plus tard.
            </p>
          </button>
        </div>
      </Dialog>

      {/* Liste items — reste montée (hidden) pour éviter le jump / effet dropdown au closePanel */}
      <ul className={`grid gap-3 ${active ? 'hidden' : ''}`}>
          {snapshot.items.map((item) => {
            const status = realized.items[item.id]?.status ?? 'pending'
            const meta = metaLine(item)
            const setsDone =
              item.kind === 'exercise'
                ? (realized.items[item.id]?.sets ?? []).filter((s) => s.done).length
                : 0
            const setsTotal =
              item.kind === 'exercise' ? parseSetsCount(item.sets) : 0
            if (item.kind === 'exercise') {
              return (
                <li
                  key={item.id}
                  data-run-item-id={item.id}
                  className={`${cardClass} p-3`}
                >
                  <div className="flex gap-3">
                    <div className="relative h-[7.25rem] w-[7.25rem] shrink-0 overflow-hidden rounded-xl bg-[var(--accent)] ring-1 ring-[var(--border)]">
                      <ExerciseDemoThumb
                        url={item.demo_media_url}
                        path={item.demo_media_path ?? item.demo_media_url}
                        size="fill"
                        fit="cover"
                        zoom
                        alt={item.name}
                        className="!h-full !min-h-0 !rounded-none !ring-0"
                      />
                    </div>
                    <div className="flex min-h-[7.25rem] min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <p className="min-w-0 font-semibold leading-snug text-[color:var(--fg)]">
                          {item.name}
                        </p>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ${statusClass(status)}`}
                        >
                          {statusLabel(status)}
                        </span>
                      </div>
                      {meta ? (
                        <p className="mt-1 text-xs leading-snug text-[color:var(--muted)]">
                          {meta}
                        </p>
                      ) : null}
                      {setsTotal > 0 ? (
                        <p className="mt-0.5 text-[11px] text-[color:var(--muted)]">
                          {setsDone}/{setsTotal} séries
                        </p>
                      ) : null}
                      <div className="mt-auto flex flex-wrap items-center justify-end gap-2 pt-2">
                        {status !== 'fait' ? (
                          <button
                            type="button"
                            onClick={() => patchItem(item.id, { status: 'non_fait' })}
                            className={secondaryBtnClass}
                          >
                            Passer
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => openExercise(item)}
                          className="rounded-lg px-3 py-2 text-xs font-bold on-brand"
                          style={{ backgroundColor: primaryColor }}
                        >
                          {status === 'fait' ? 'Revoir' : 'Démarrer'}
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              )
            }

            return (
              <li
                key={item.id}
                data-run-item-id={item.id}
                className={`${cardClass} p-3.5`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[color:var(--fg)]">{item.title}</p>
                    {meta ? (
                      <p className="mt-0.5 text-xs text-[color:var(--muted)]">{meta}</p>
                    ) : null}
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ${statusClass(status)}`}
                  >
                    {statusLabel(status)}
                  </span>
                </div>
                <ul className="mt-2 grid grid-cols-2 gap-2 border-t border-[var(--border)] pt-2">
                  {item.exercises.map((ex) => {
                    const hasSets =
                      ex.sets != null && String(ex.sets).trim() !== '' && String(ex.sets) !== '0'
                    const hasReps =
                      ex.reps != null && String(ex.reps).trim() !== '' && String(ex.reps) !== '0'
                    const flatParts = [
                      hasSets && hasReps
                        ? `${ex.sets}×${ex.reps}`
                        : hasReps
                          ? `${ex.reps} reps`
                          : hasSets
                            ? `${ex.sets} séries`
                            : null,
                      ex.load_text?.trim() || null,
                    ].filter(Boolean)
                    const exMeta =
                      (ex.rx_lines?.length ? ex.rx_lines.join(' · ') : null) ||
                      (flatParts.length ? flatParts.join(' · ') : null)
                    return (
                      <li
                        key={ex.id}
                        className="flex min-w-0 items-start gap-2 text-xs text-[color:var(--muted)]"
                      >
                        <ExerciseDemoThumb
                          url={ex.demo_media_url}
                          path={ex.demo_media_path ?? ex.demo_media_url}
                          size="sm"
                          alt={ex.name}
                        />
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-[color:var(--fg)]">
                            {ex.name}
                          </span>
                          {exMeta ? (
                            <span className="mt-0.5 block line-clamp-2">{exMeta}</span>
                          ) : null}
                        </span>
                      </li>
                    )
                  })}
                </ul>
                <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                  {status !== 'fait' ? (
                    <button
                      type="button"
                      onClick={() => patchItem(item.id, { status: 'non_fait' })}
                      className={secondaryBtnClass}
                    >
                      Passer
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => openBlock(item)}
                    className="rounded-lg px-3 py-2 text-xs font-bold on-brand"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {status === 'fait' ? 'Revoir' : 'Démarrer'}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>

      {!snapshot.items.length ? (
        <p className="text-sm text-[color:var(--muted)]">
          Snapshot vide — ajoute des exercices dans l’éditeur coach puis redémarre une séance.
        </p>
      ) : null}

      {/* Panel exercice */}
      {activeExercise ? (
        <section className={`${cardClass} p-4`}>
          <button
            type="button"
            onClick={() => closePanelToItem(activeExercise.id)}
            className="text-xs font-bold text-[color:var(--muted)] hover:text-[color:var(--fg)]"
          >
            ← Liste
          </button>
          <div className="mt-2 flex items-center gap-2">
            <h2 className="min-w-0 text-xl font-extrabold text-[color:var(--fg)]">
              {activeExercise.name}
            </h2>
            <button
              type="button"
              onClick={() => setAboutExercise(activeExercise)}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[color:var(--muted)]"
              aria-label={`Fiche ${activeExercise.name}`}
            >
              <IconOpen size={16} />
            </button>
          </div>
          {metaLine(activeExercise) ? (
            <p className="mt-1 text-sm text-[color:var(--muted)]">{metaLine(activeExercise)}</p>
          ) : null}
          {activeExercise.notes ? (
            <p className="mt-2 text-sm text-[color:var(--muted)]">{activeExercise.notes}</p>
          ) : null}
          {activeExercise.demo_media_path || activeExercise.demo_media_url ? (
            <div className="mt-3 overflow-hidden rounded-xl bg-[var(--accent)]/40 ring-1 ring-[var(--border)]">
              <ExerciseDemoThumb
                url={activeExercise.demo_media_url}
                path={activeExercise.demo_media_path ?? activeExercise.demo_media_url}
                size="lg"
                fit="cover"
                zoom
                alt={activeExercise.name}
                eager
                className="!ring-0"
              />
            </div>
          ) : null}

          {restSeconds != null ? (
            <div className="mt-4">
              <ClientRestTimer
                key={restEpoch}
                seconds={restSeconds}
                primaryColor={primaryColor}
                onDone={() => setRestSeconds(null)}
                onSkip={() => setRestSeconds(null)}
              />
            </div>
          ) : null}

          {hasPrescriptionFields(activeExercise) || exerciseSets.length > 0 ? (
            <ul className="mt-4 grid gap-2">
              {exerciseSets.map((set, idx) => (
                <ClientSetInlineRow
                  key={idx}
                  item={activeExercise}
                  setIndex={idx}
                  initial={set}
                  primaryColor={primaryColor}
                  disabled={logSetIndex != null}
                  onValidate={() => openSetLog(activeExercise, idx)}
                />
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-[color:var(--muted)]">
              Exo sans séries (vidéo / à suivre) — marque Fait quand c’est bon.
            </p>
          )}

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => markExerciseNonFait(activeExercise.id)}
              className={`min-w-0 flex-1 ${secondaryBtnClass}`}
            >
              Marquer Non fait
            </button>
            <button
              type="button"
              onClick={() => requestFinishExercise(activeExercise)}
              className={`min-w-0 flex-1 ${primaryBtnClass}`}
              style={{ backgroundColor: primaryColor }}
            >
              {exerciseSets.length > 0 &&
              someSetsDone(exerciseSets) &&
              !allSetsDone(exerciseSets)
                ? 'Finir (Partiel)'
                : 'Finir l’exercice'}
            </button>
          </div>
        </section>
      ) : null}

      {/* Panel bloc */}
      {activeBlock ? (
        <section className={`${cardClass} p-4`}>
          <button
            type="button"
            onClick={() => closePanelToItem(activeBlock.id)}
            className="text-xs font-bold text-[color:var(--muted)] hover:text-[color:var(--fg)]"
          >
            ← Liste
          </button>
          <h2 className="mt-2 text-xl font-extrabold text-[color:var(--fg)]">
            {activeBlock.title}
          </h2>
          {activeBlock.objective || activeBlock.expected_result_unit_id ? (
            <p className="mt-1 text-sm font-semibold text-[color:var(--fg)]">
              {activeBlock.expected_result_unit_key === 'completed'
                ? 'À valider : Effectué'
                : activeBlock.expected_result_unit_key === 'note'
                  ? 'Note à saisir'
                  : 'Résultat à saisir'}
              {activeBlock.expected_result_unit_key !== 'completed' &&
              activeBlock.expected_result_unit_key !== 'note' ? (
                <>
                  {' : '}
                  <span className="text-[color:var(--muted)]">
                    {activeBlock.objective?.trim() ||
                      activeBlock.expected_result_short_label?.trim() ||
                      'valeur'}
                  </span>
                </>
              ) : null}
              {(() => {
                const saved = realized.block_results?.find((r) => r.block_id === activeBlock.id)
                if (!saved?.value) return null
                const shown =
                  saved.unit_key === 'completed'
                    ? 'OK'
                    : saved.value
                return (
                  <span className="ml-2 text-emerald-200">
                    · {shown}
                    {saved.note && saved.unit_key !== 'note' ? ` · ${saved.note}` : null}
                  </span>
                )
              })()}
            </p>
          ) : null}
          {activeBlock.notes ? (
            <p className="mt-1 text-sm text-[color:var(--muted)]">{activeBlock.notes}</p>
          ) : null}

          {restSeconds != null ? (
            <div className="mt-4">
              <ClientRestTimer
                seconds={restSeconds}
                primaryColor={primaryColor}
                label={blockTimerLabel(activeBlock)}
                onDone={() => setRestSeconds(null)}
                onSkip={() => setRestSeconds(null)}
              />
            </div>
          ) : activeBlockTimerSeconds != null ? (
            <button
              type="button"
              onClick={() => setRestSeconds(activeBlockTimerSeconds)}
              className="mt-3 w-full rounded-xl border border-[var(--border)] bg-[var(--accent)]/40 px-3 py-3 text-sm font-bold transition hover:border-[var(--brand)]/40"
              style={{ color: primaryColor }}
            >
              Lancer le minuteur ({formatRestLabel(activeBlockTimerSeconds)})
            </button>
          ) : (
            <p className="mt-3 text-xs text-[color:var(--muted)]">
              Aucun minuteur programmé par ton coach pour ce bloc.
            </p>
          )}

          <ul className="mt-4 grid gap-2">
            {activeBlock.exercises.map((ex) => {
              const st =
                realized.items[activeBlock.id]?.blockExercises?.[ex.id]?.status ?? 'pending'
              const meta = blockExerciseMeta(ex)
              return (
                <li
                  key={ex.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--accent)]/30 px-3 py-3"
                >
                  <div className="flex items-start gap-2">
                    <div className="shrink-0">
                      <ExerciseDemoThumb
                        url={ex.demo_media_url}
                        path={ex.demo_media_path ?? ex.demo_media_url}
                        size="md"
                        alt={ex.name}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleBlockExercise(activeBlock.id, ex.id)}
                            className="min-w-0 text-left font-semibold text-[color:var(--fg)]"
                          >
                            {ex.name}
                          </button>
                          <button
                            type="button"
                            onClick={() => setAboutExercise(ex)}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[color:var(--muted)]"
                            aria-label={`Fiche ${ex.name}`}
                          >
                            <IconOpen size={14} />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleBlockExercise(activeBlock.id, ex.id)}
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ${statusClass(st)}`}
                        >
                          {statusLabel(st)}
                        </button>
                      </div>
                      {meta ? (
                        <button
                          type="button"
                          onClick={() => toggleBlockExercise(activeBlock.id, ex.id)}
                          className="mt-0.5 block w-full text-left text-xs text-[color:var(--muted)]"
                        >
                          {meta}
                        </button>
                      ) : null}
                      {ex.notes ? (
                        <p className="mt-1 text-xs text-[color:var(--muted)]">{ex.notes}</p>
                      ) : null}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>

          <div className="mt-4 grid gap-2">
            <button
              type="button"
              onClick={() => finishBlock(activeBlock, 'fait')}
              className={`w-full ${primaryBtnClass}`}
              style={{ backgroundColor: primaryColor }}
            >
              Finir le bloc (Fait)
            </button>
            <button
              type="button"
              onClick={() => finishBlock(activeBlock, 'non_fait')}
              className={`w-full ${secondaryBtnClass}`}
            >
              Marquer Non fait
            </button>
            <p className="text-center text-[11px] text-[color:var(--muted)]">
              Finir = les exos non tapés passent en Fait. Tape un exo pour le marquer individuellement.
            </p>
          </div>
        </section>
      ) : null}

      <Dialog
        open={Boolean(aboutExercise)}
        title={aboutExercise?.name ?? 'Exercice'}
        titleId={aboutDialogTitleId}
        brandColor={primaryColor}
        brandFg={contrastBrandFg(primaryColor)}
        onClose={() => setAboutExercise(null)}
        maxWidthClass="max-w-sm"
        align="center"
      >
        {aboutExercise ? (
          <div className="grid gap-3">
            {(aboutExercise.demo_media_path || aboutExercise.demo_media_url) && (
              <div className="overflow-hidden rounded-xl bg-[var(--accent)] ring-1 ring-[var(--border)]">
                <ExerciseDemoThumb
                  url={aboutExercise.demo_media_url}
                  path={aboutExercise.demo_media_path ?? aboutExercise.demo_media_url}
                  size="lg"
                  alt={aboutExercise.name}
                  className="!ring-0"
                />
              </div>
            )}
            {'kind' in aboutExercise && aboutExercise.kind === 'exercise'
              ? metaLine(aboutExercise)
                ? (
                    <p className="text-sm font-medium text-[color:var(--fg)]">
                      {metaLine(aboutExercise)}
                    </p>
                  )
                : null
              : blockExerciseMeta(aboutExercise as SnapshotBlockExercise)
                ? (
                    <p className="text-sm font-medium text-[color:var(--fg)]">
                      {blockExerciseMeta(aboutExercise as SnapshotBlockExercise)}
                    </p>
                  )
                : null}
            {aboutExercise.video_url?.trim() ? (
              <a
                href={aboutExercise.video_url.trim()}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl px-3 py-2.5 text-sm font-semibold ring-1 ring-[var(--border)]"
                style={{ color: primaryColor }}
              >
                Ouvrir la vidéo
              </a>
            ) : null}
            {aboutExercise.description?.trim() ? (
              <div className="rounded-xl bg-[var(--accent)]/40 px-3 py-2.5 ring-1 ring-[var(--border)]">
                <p className="text-[10px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                  Consignes
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-[color:var(--fg)]">
                  {aboutExercise.description.trim()}
                </p>
              </div>
            ) : null}
            {aboutExercise.named_notes?.length
              ? aboutExercise.named_notes.map((note, i) => (
                  <div
                    key={`${note.title}-${i}`}
                    className="rounded-xl bg-[var(--accent)]/40 px-3 py-2.5 ring-1 ring-[var(--border)]"
                  >
                    <p className="text-[10px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                      {note.title?.trim() || 'Note'}
                    </p>
                    {note.body?.trim() ? (
                      <p className="mt-1 whitespace-pre-wrap text-sm text-[color:var(--fg)]">
                        {note.body.trim()}
                      </p>
                    ) : null}
                  </div>
                ))
              : null}
            {aboutExercise.notes?.trim() ? (
              <div className="rounded-xl bg-[var(--accent)]/40 px-3 py-2.5 ring-1 ring-[var(--border)]">
                <p className="text-[10px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                  Note séance
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-[color:var(--fg)]">
                  {aboutExercise.notes.trim()}
                </p>
              </div>
            ) : null}
            {!(
              ('kind' in aboutExercise && aboutExercise.kind === 'exercise'
                ? metaLine(aboutExercise)
                : blockExerciseMeta(aboutExercise as SnapshotBlockExercise)) ||
              aboutExercise.video_url?.trim() ||
              aboutExercise.description?.trim() ||
              aboutExercise.named_notes?.length ||
              aboutExercise.notes?.trim() ||
              aboutExercise.demo_media_path ||
              aboutExercise.demo_media_url
            ) ? (
              <p className="text-sm text-[color:var(--muted)]">Pas de consigne supplémentaire.</p>
            ) : null}
          </div>
        ) : null}
      </Dialog>

      {activeExercise && logSetIndex != null && exerciseSets[logSetIndex] ? (
        <ClientSetLogPopup
          item={activeExercise}
          setIndex={logSetIndex}
          initial={exerciseSets[logSetIndex]}
          primaryColor={primaryColor}
          units={units}
          restRunning={restSeconds != null}
          onCancel={() => {
            // Annuler / croix = pas de série validée → stop repos démarré à l’ouverture.
            setLogSetIndex(null)
            setRestSeconds(null)
          }}
          onConfirm={(set) => confirmSet(activeExercise, logSetIndex, set)}
        />
      ) : null}

      <Dialog
        open={exerciseNoteOpen && Boolean(activeExercise)}
        title="Finir l’exercice"
        titleId={exerciseNoteTitleId}
        onClose={() => setExerciseNoteOpen(false)}
        maxWidthClass="max-w-sm"
        align="center"
        brandColor={primaryColor}
        brandFg={contrastBrandFg(primaryColor)}
      >
        {activeExercise ? (
          <div className="grid gap-3">
            <p className="text-sm text-[color:var(--muted)]">
              Ajoute une note si tu veux — c’est optionnel.
            </p>
            <label className="grid gap-1 text-sm">
              <span className="font-semibold text-[color:var(--fg)]">
                Note <span className="font-normal text-[color:var(--muted)]">(optionnel)</span>
              </span>
              <textarea
                value={exerciseNoteDraft}
                onChange={(e) => setExerciseNoteDraft(e.target.value)}
                rows={3}
                placeholder="Optionnel"
                className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[16px] font-medium text-[color:var(--fg)] outline-none focus:border-[var(--brand)]"
                style={{ caretColor: primaryColor }}
                autoFocus
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setExerciseNoteOpen(false)}
                className={secondaryBtnClass}
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => markExerciseFait(activeExercise.id, exerciseNoteDraft)}
                className={primaryBtnClass}
                style={{ backgroundColor: primaryColor }}
              >
                Valider
              </button>
            </div>
          </div>
        ) : null}
      </Dialog>

      {blockResultTarget ? (
        <ClientBlockResultPopup
          block={blockResultTarget}
          initialValue={
            realized.block_results?.find((r) => r.block_id === blockResultTarget.id)?.value ??
            null
          }
          initialNote={
            realized.block_results?.find((r) => r.block_id === blockResultTarget.id)?.note ??
            null
          }
          initialLoads={Object.fromEntries(
            Object.entries(realized.items[blockResultTarget.id]?.blockExercises ?? {}).map(
              ([id, row]) => [id, row.load ?? null],
            ),
          )}
          primaryColor={primaryColor}
          onCancel={() => setBlockResultTarget(null)}
          onConfirm={(payload) => confirmBlockResult(blockResultTarget, payload)}
        />
      ) : null}

      <ClientSessionFeedbackPopup
        open={feedbackOpen}
        objectives={feedbackObjectives}
        primaryColor={primaryColor}
        pending={pending}
        onCancel={() => setFeedbackOpen(false)}
        onConfirm={(feedback) => {
          setFeedbackOpen(false)
          persist('finish', feedback)
        }}
      />

      <div className="flex items-center gap-3 pt-1">
        <button
          type="button"
          disabled={pending}
          onClick={() => persist('save')}
          className="shrink-0 px-1 py-2 text-sm font-semibold text-[color:var(--muted)] underline-offset-2 transition hover:text-[color:var(--fg)] hover:underline disabled:opacity-50"
        >
          {pending ? 'Pause…' : saveFlash ? 'En pause' : 'Mettre en pause'}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={requestFinish}
          className={`min-w-0 flex-1 ${primaryBtnClass} !py-3`}
          style={{ backgroundColor: primaryColor }}
        >
          Terminer la séance
        </button>
      </div>
    </div>
  )
}
