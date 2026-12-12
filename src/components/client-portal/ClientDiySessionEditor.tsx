'use client'

import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  useEffect,
  useId,
  useMemo,
  useState,
  useTransition,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'

import { BlockTimerDialog } from '../admin/BlockTimerDialog'
import { ExerciseDemoThumb } from '../exercises/ExerciseDemoThumb'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { Dialog } from '../ui/Dialog'
import { IconGrip, IconOpen } from '../ui/icons'
import {
  deleteDiyDraftAction,
  saveDiyDraftAction,
  startDiySessionAction,
} from '../../app/c/[slug]/seance-actions'
import {
  parseTimerConfig,
  serializeTimerConfig,
  summarizeTimerConfig,
  type BlockTimerConfig,
} from '../../lib/blocks/timerConfig'
import { BLOCK_EXERCISE_RX_KEYS } from '../../lib/catalog/rxPresets'
import type {
  DiyComposerBlock,
  DiyComposerBlockExercise,
  DiyComposerExercise,
  DiyComposerItem,
  DiyRxField,
  DiyUnitOption,
} from '../../lib/client-portal/diySessions'
import { defaultBlockRx } from '../../lib/client-portal/diySessions'
import { contrastBrandFg } from '../../lib/coach/clientBrandTheme'
import {
  formatSecondsToMmSs,
  normalizeFlexibleMmSs,
} from '../../lib/prescription/timeHelpers'

export type LibraryPickRow = {
  id: string
  name: string
  muscle_group: string | null
  coach_id: string | null
  demo_media_path?: string | null
  tracks_external_load?: boolean | null
  description?: string | null
  video_url?: string | null
  named_notes?: { title: string; body: string }[] | null
}

export type BlockPickExercise = {
  exerciseId: string | null
  name: string
  sets: string | null
  reps: string | null
  restSeconds: string | null
  load: string | null
  notes: string | null
  demoMediaPath?: string | null
  tracksExternalLoad?: boolean | null
  cal?: string | null
}

export type BlockPickRow = {
  id: string
  name: string
  notes: string | null
  timerNote: string | null
  coach_id: string | null
  exercises: BlockPickExercise[]
}

type Props = {
  slug: string
  primaryColor: string
  library: LibraryPickRow[]
  blocks: BlockPickRow[]
  units: DiyUnitOption[]
  draftId?: string | null
  initialTitle?: string
  initialItems?: DiyComposerItem[]
  error?: string | null
}

type PickerMode = 'closed' | 'exercise' | 'block' | 'block-inner'
type PickerTab = 'exos' | 'blocs'

function newKey() {
  return `k-${Math.random().toString(36).slice(2, 10)}`
}

/**
 * Traduit une saisie téléphone (90, 1.30, 130, 1:30…) en mm:ss.
 * - avec : . , → minutes:secondes
 * - 3–4 chiffres → mmss (130 → 01:30)
 * - 2 chiffres ≤ 20 → minutes (15 → 15:00) ; sinon secondes (90 → 01:30)
 * - 1 chiffre → minutes (2 → 02:00)
 */
function restToMmSs(raw: string | null | undefined): string {
  return normalizeFlexibleMmSs(raw, 90)
}

function emptyExercise(row?: LibraryPickRow): DiyComposerExercise {
  return {
    key: newKey(),
    kind: 'exercise',
    exerciseId: row?.id ?? null,
    name: row?.name ?? 'Exercice',
    sets: '3',
    reps: '10',
    restTime: '01:30',
    load: null,
    rpe: null,
    notes: null,
    extraRx: [],
    demoMediaPath: row?.demo_media_path ?? null,
    tracksExternalLoad: Boolean(row?.tracks_external_load),
  }
}

function fillBlockRx(
  units: DiyUnitOption[],
  seed?: Partial<Record<(typeof BLOCK_EXERCISE_RX_KEYS)[number], string | null>>,
): DiyRxField[] {
  return defaultBlockRx(units).map((f) => {
    const key = f.unitKey as (typeof BLOCK_EXERCISE_RX_KEYS)[number]
    const v = seed?.[key]
    return { ...f, value: v?.trim() || '' }
  })
}

function emptyBlockExercise(units: DiyUnitOption[], row?: LibraryPickRow): DiyComposerBlockExercise {
  return {
    key: newKey(),
    exerciseId: row?.id ?? null,
    name: row?.name ?? 'Exercice',
    notes: null,
    demoMediaPath: row?.demo_media_path ?? null,
    tracksExternalLoad: Boolean(row?.tracks_external_load),
    rx: fillBlockRx(units),
  }
}

function blockExFromPick(units: DiyUnitOption[], ex: BlockPickExercise): DiyComposerBlockExercise {
  return {
    key: newKey(),
    exerciseId: ex.exerciseId,
    name: ex.name,
    notes: ex.notes,
    demoMediaPath: ex.demoMediaPath ?? null,
    tracksExternalLoad: Boolean(ex.tracksExternalLoad),
    rx: fillBlockRx(units, {
      reps: ex.reps,
      load_kg: ex.load,
      cal: ex.cal ?? null,
    }),
  }
}

function emptyBlock(title = ''): DiyComposerBlock {
  return {
    key: newKey(),
    kind: 'block',
    title,
    notes: null,
    type: 'circuit',
    timerNote: null,
    sourceBlockId: null,
    exercises: [],
  }
}

function blockFromCatalog(units: DiyUnitOption[], row: BlockPickRow): DiyComposerBlock {
  return {
    key: newKey(),
    kind: 'block',
    title: row.name,
    notes: row.notes,
    type: 'circuit',
    timerNote: row.timerNote,
    sourceBlockId: row.id,
    exercises: row.exercises.map((ex) => blockExFromPick(units, ex)),
  }
}

function hasContent(items: DiyComposerItem[]) {
  return items.some((it) => {
    if (it.kind === 'exercise') return Boolean(it.name.trim())
    return it.exercises.some((e) => Boolean(e.name.trim()))
  })
}

function fieldClass() {
  return 'w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1.5 text-xs text-[color:var(--fg)] outline-none focus:ring-1 focus:ring-[color:var(--brand)]'
}

/** Ligne RX compacte (vue fermée) — ignore les champs vides. */
function formatBlockExRxLine(rx: DiyRxField[] | undefined): string {
  if (!rx?.length) return ''
  return rx
    .map((r) => {
      const v = r.value?.trim()
      if (!v) return null
      return `${r.shortLabel || r.label} ${v}`
    })
    .filter((x): x is string => Boolean(x))
    .join(' · ')
}

function AddUnitSelect({
  usedIds,
  coachUnits,
  onAdd,
}: {
  usedIds: Set<string>
  coachUnits: DiyUnitOption[]
  onAdd: (unit: DiyUnitOption) => void
}) {
  const addable = coachUnits.filter((u) => !usedIds.has(u.id))
  if (!addable.length) return null
  return (
    <select
      defaultValue=""
      onChange={(e) => {
        const v = e.target.value
        e.target.value = ''
        const u = addable.find((x) => x.id === v)
        if (u) onAdd(u)
      }}
      className={`${fieldClass()} text-[color:var(--muted)]`}
      aria-label="Ajouter une unité"
    >
      <option value="">+ Unité…</option>
      {addable.map((u) => (
        <option key={u.id} value={u.id}>
          {u.label}
        </option>
      ))}
    </select>
  )
}

function RestTimeInput({
  value,
  onCommit,
}: {
  value: string
  onCommit: (mmss: string) => void
}) {
  const committed = restToMmSs(value)
  const [draft, setDraft] = useState(committed)
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (!focused) setDraft(committed)
  }, [committed, focused])

  function commit(raw: string) {
    const next = normalizeFlexibleMmSs(raw, 90)
    setDraft(next)
    onCommit(next)
  }

  return (
    <input
      value={focused ? draft : committed}
      onFocus={() => {
        setFocused(true)
        setDraft(committed)
      }}
      onChange={(e) => {
        // Téléphone : chiffres / séparateurs seulement
        const raw = e.target.value.replace(/[^\d:.,]/g, '')
        setDraft(raw)
      }}
      onBlur={() => {
        setFocused(false)
        commit(draft)
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Enter') return
        e.preventDefault()
        ;(e.currentTarget as HTMLInputElement).blur()
      }}
      placeholder="mm:ss"
      inputMode="decimal"
      enterKeyHint="done"
      className={`${fieldClass()} tabular-nums`}
      aria-label="Repos"
    />
  )
}

function SessionRxFields({
  sets,
  reps,
  rest,
  load,
  extraRx,
  coachUnits,
  onChange,
  onExtraChange,
}: {
  sets: string
  reps: string
  rest: string
  load: string
  extraRx: DiyRxField[]
  coachUnits: DiyUnitOption[]
  onChange: (patch: { sets?: string; reps?: string; rest?: string; load?: string }) => void
  onExtraChange: (next: DiyRxField[]) => void
}) {
  const usedIds = new Set(extraRx.map((r) => r.unitId).filter(Boolean))

  return (
    <div className="grid gap-2">
      <div className="grid grid-cols-4 gap-1.5">
        <label className="grid gap-0.5">
          <span className="text-[9px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
            Séries
          </span>
          <input
            value={sets}
            onChange={(e) => onChange({ sets: e.target.value })}
            placeholder="3"
            inputMode="numeric"
            className={fieldClass()}
          />
        </label>
        <label className="grid gap-0.5">
          <span className="text-[9px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
            Reps
          </span>
          <input
            value={reps}
            onChange={(e) => onChange({ reps: e.target.value })}
            placeholder="10"
            inputMode="numeric"
            className={fieldClass()}
          />
        </label>
        <label className="grid gap-0.5">
          <span className="text-[9px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
            Charge
          </span>
          <input
            value={load}
            onChange={(e) => onChange({ load: e.target.value })}
            placeholder="—"
            className={fieldClass()}
          />
        </label>
        <label className="grid gap-0.5">
          <span className="text-[9px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
            Repos
          </span>
          <RestTimeInput value={rest} onCommit={(mmss) => onChange({ rest: mmss })} />
        </label>
      </div>

      {extraRx.length ? (
        <div className="grid grid-cols-2 gap-1.5">
          {extraRx.map((r, idx) => (
            <label key={`${r.unitId}-${idx}`} className="grid gap-0.5">
              <span className="flex items-center justify-between gap-1 text-[9px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
                <span className="truncate">{r.shortLabel || r.label}</span>
                <button
                  type="button"
                  onClick={() => onExtraChange(extraRx.filter((_, i) => i !== idx))}
                  className="text-[10px] font-bold text-[color:var(--muted)]"
                  aria-label="Retirer l’unité"
                >
                  ×
                </button>
              </span>
              <input
                value={r.value}
                onChange={(e) =>
                  onExtraChange(extraRx.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x)))
                }
                placeholder="—"
                className={fieldClass()}
              />
            </label>
          ))}
        </div>
      ) : null}

      <AddUnitSelect
        usedIds={usedIds}
        coachUnits={coachUnits}
        onAdd={(u) =>
          onExtraChange([
            ...extraRx,
            {
              unitId: u.id,
              unitKey: u.key,
              label: u.label,
              shortLabel: u.shortLabel,
              value: '',
            },
          ])
        }
      />
    </div>
  )
}

function BlockRxFields({
  rx,
  coachUnits,
  onChange,
}: {
  rx: DiyRxField[]
  coachUnits: DiyUnitOption[]
  onChange: (next: DiyRxField[]) => void
}) {
  const usedIds = new Set(rx.map((r) => r.unitId).filter(Boolean))

  function updateAt(idx: number, value: string) {
    onChange(rx.map((r, i) => (i === idx ? { ...r, value } : r)))
  }

  function removeAt(idx: number) {
    const row = rx[idx]
    if (!row) return
    const isDefault = (BLOCK_EXERCISE_RX_KEYS as readonly string[]).includes(row.unitKey)
    if (isDefault) return
    onChange(rx.filter((_, i) => i !== idx))
  }

  return (
    <div className="grid gap-1.5">
      <div className="grid grid-cols-3 gap-1.5">
        {rx.map((r, idx) => {
          const isDefault = (BLOCK_EXERCISE_RX_KEYS as readonly string[]).includes(r.unitKey)
          return (
            <label key={`${r.unitId || r.unitKey}-${idx}`} className="grid gap-0.5">
              <span className="flex items-center justify-between gap-1 text-[9px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
                <span className="truncate">{r.shortLabel || r.label}</span>
                {!isDefault ? (
                  <button
                    type="button"
                    onClick={() => removeAt(idx)}
                    className="text-[10px] font-bold text-[color:var(--muted)]"
                    aria-label="Retirer l’unité"
                  >
                    ×
                  </button>
                ) : null}
              </span>
              <input
                value={r.value}
                onChange={(e) => updateAt(idx, e.target.value)}
                placeholder="—"
                className={fieldClass()}
              />
            </label>
          )
        })}
      </div>
      <AddUnitSelect
        usedIds={usedIds}
        coachUnits={coachUnits}
        onAdd={(u) =>
          onChange([
            ...rx,
            {
              unitId: u.id,
              unitKey: u.key,
              label: u.label,
              shortLabel: u.shortLabel,
              value: '',
            },
          ])
        }
      />
    </div>
  )
}

function DragHandle({ listeners, attributes }: { listeners: object; attributes: object }) {
  return (
    <button
      type="button"
      className="mt-0.5 touch-none rounded-md p-1 text-[color:var(--muted)]"
      aria-label="Réordonner"
      {...attributes}
      {...listeners}
    >
      <IconGrip size={16} />
    </button>
  )
}

function SortableShell({
  id,
  children,
  className,
}: {
  id: string
  children: (opts: {
    handle: ReactNode
    style: CSSProperties
    isDragging: boolean
  }) => ReactNode
  className?: string
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  })
  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.7 : 1,
  }
  return (
    <li ref={setNodeRef} style={style} className={className}>
      {children({
        handle: <DragHandle listeners={listeners ?? {}} attributes={attributes} />,
        style,
        isDragging,
      })}
    </li>
  )
}

export function ClientDiySessionEditor({
  slug,
  primaryColor,
  library,
  blocks,
  units,
  draftId,
  initialTitle = '',
  initialItems = [],
  error,
}: Props) {
  const [title, setTitle] = useState(initialTitle)
  const [items, setItems] = useState<DiyComposerItem[]>(() =>
    initialItems.map((it) => {
      if (it.kind === 'block') {
        return {
          ...it,
          key: it.key || newKey(),
          exercises: it.exercises.map((e) => ({
            ...e,
            key: e.key || newKey(),
            rx: e.rx?.length ? e.rx : fillBlockRx(units, { reps: e.reps, load_kg: e.load, cal: null }),
          })),
        }
      }
      return { ...it, key: it.key || newKey() }
    }),
  )
  const [picker, setPicker] = useState<PickerMode>('closed')
  const [pickerTab, setPickerTab] = useState<PickerTab>('exos')
  const [targetBlockKey, setTargetBlockKey] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [muscle, setMuscle] = useState('all')
  /** true = édition (RX / DnD / notes) ; fermé = résumé détaillé toujours visible. */
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [timerBlockKey, setTimerBlockKey] = useState<string | null>(null)
  const [aboutExo, setAboutExo] = useState<LibraryPickRow | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [pending, startTransition] = useTransition()
  const [mounted, setMounted] = useState(false)
  const aboutTitleId = useId()

  useEffect(() => setMounted(true), [])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  )

  const coachUnits = useMemo(
    () => units.filter((u) => u.coachId != null),
    [units],
  )

  const muscleOptions = useMemo(() => {
    const set = new Set<string>()
    for (const ex of library) {
      const m = ex.muscle_group?.trim()
      if (m) set.add(m)
    }
    return [...set].sort((a, b) => a.localeCompare(b, 'fr'))
  }, [library])

  const filteredExos = useMemo(() => {
    const q = query.trim().toLowerCase()
    return library
      .filter((e) => {
        if (muscle !== 'all' && (e.muscle_group?.trim() || '') !== muscle) return false
        if (!q) return true
        return e.name.toLowerCase().includes(q) || (e.muscle_group ?? '').toLowerCase().includes(q)
      })
      .slice(0, 50)
  }, [library, query, muscle])

  const filteredBlocks = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return blocks.slice(0, 40)
    return blocks.filter((b) => b.name.toLowerCase().includes(q)).slice(0, 40)
  }, [blocks, query])

  const itemIds = useMemo(() => items.map((it) => it.key), [items])

  const timerBlock = items.find(
    (it): it is DiyComposerBlock => it.kind === 'block' && it.key === timerBlockKey,
  )
  const timerInitial: BlockTimerConfig | null = timerBlock
    ? parseTimerConfig(timerBlock.timerNote)
    : null

  function openPicker(mode: PickerMode, blockKey?: string) {
    setTargetBlockKey(blockKey ?? null)
    setQuery('')
    setMuscle('all')
    if (mode === 'block') setPickerTab('blocs')
    else setPickerTab('exos')
    setPicker(mode)
  }

  function closePicker() {
    setPicker('closed')
    setTargetBlockKey(null)
    setQuery('')
    setMuscle('all')
  }

  function removeItem(key: string) {
    setItems((prev) => prev.filter((it) => it.key !== key))
  }

  function updateExercise(key: string, patch: Partial<DiyComposerExercise>) {
    setItems((prev) =>
      prev.map((it) => (it.kind === 'exercise' && it.key === key ? { ...it, ...patch } : it)),
    )
  }

  function updateBlock(key: string, patch: Partial<DiyComposerBlock>) {
    setItems((prev) =>
      prev.map((it) => (it.kind === 'block' && it.key === key ? { ...it, ...patch } : it)),
    )
  }

  function updateBlockExercise(
    blockKey: string,
    exKey: string,
    patch: Partial<DiyComposerBlockExercise>,
  ) {
    setItems((prev) =>
      prev.map((it) => {
        if (it.kind !== 'block' || it.key !== blockKey) return it
        return {
          ...it,
          exercises: it.exercises.map((e) => (e.key === exKey ? { ...e, ...patch } : e)),
        }
      }),
    )
  }

  function removeBlockExercise(blockKey: string, exKey: string) {
    setItems((prev) =>
      prev.map((it) => {
        if (it.kind !== 'block' || it.key !== blockKey) return it
        return { ...it, exercises: it.exercises.filter((e) => e.key !== exKey) }
      }),
    )
  }

  function addExerciseFromLibrary(row: LibraryPickRow) {
    if (picker === 'block-inner' && targetBlockKey) {
      setItems((prev) =>
        prev.map((it) => {
          if (it.kind !== 'block' || it.key !== targetBlockKey) return it
          return { ...it, exercises: [...it.exercises, emptyBlockExercise(units, row)] }
        }),
      )
      setExpanded((e) => ({ ...e, [targetBlockKey]: true }))
    } else {
      setItems((prev) => [...prev, emptyExercise(row)])
    }
    closePicker()
  }

  function addBlockFromCatalog(row: BlockPickRow) {
    const block = blockFromCatalog(units, row)
    setItems((prev) => [...prev, block])
    // Fermé par défaut : résumé exos/RX/timer déjà visible (comme coach).
    setExpanded((e) => ({ ...e, [block.key]: false }))
    closePicker()
  }

  function createEmptyBlock() {
    const block = emptyBlock('')
    setItems((prev) => [...prev, block])
    setExpanded((e) => ({ ...e, [block.key]: true }))
    closePicker()
  }

  function toggleBlockOpen(key: string) {
    setExpanded((e) => ({ ...e, [key]: !e[key] }))
  }

  function onTopDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    setItems((prev) => {
      const oldIndex = prev.findIndex((it) => it.key === active.id)
      const newIndex = prev.findIndex((it) => it.key === over.id)
      if (oldIndex < 0 || newIndex < 0) return prev
      return arrayMove(prev, oldIndex, newIndex)
    })
  }

  function onBlockExDragEnd(blockKey: string, event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    setItems((prev) =>
      prev.map((it) => {
        if (it.kind !== 'block' || it.key !== blockKey) return it
        const oldIndex = it.exercises.findIndex((e) => e.key === active.id)
        const newIndex = it.exercises.findIndex((e) => e.key === over.id)
        if (oldIndex < 0 || newIndex < 0) return it
        return { ...it, exercises: arrayMove(it.exercises, oldIndex, newIndex) }
      }),
    )
  }

  function submit(action: 'draft' | 'start') {
    if (!hasContent(items)) return
    const fd = new FormData()
    fd.set('slug', slug)
    fd.set('title', title || 'Séance libre')
    fd.set('composition_json', JSON.stringify(items))
    if (draftId) fd.set('draft_id', draftId)
    startTransition(() => {
      if (action === 'draft') void saveDiyDraftAction(fd)
      else void startDiySessionAction(fd)
    })
  }

  function confirmDeleteDraft() {
    if (!draftId) return
    const fd = new FormData()
    fd.set('slug', slug)
    fd.set('draft_id', draftId)
    setConfirmDelete(false)
    startTransition(() => {
      void deleteDiyDraftAction(fd)
    })
  }

  const canSubmit = hasContent(items) && !pending
  const showPicker = picker !== 'closed'
  const showBlockTab = picker === 'block' || picker === 'exercise'
  const showExoList = picker === 'block-inner' || pickerTab === 'exos'

  return (
    <div className="grid gap-4 pb-[calc(9.5rem+env(safe-area-inset-bottom))]">
      {error ? (
        <div className="rounded-xl border border-red-200/40 bg-red-950/40 px-4 py-3 text-sm text-red-100">
          {error}
        </div>
      ) : null}

      <label className="grid gap-1">
        <span className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
          Titre
        </span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Séance libre"
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[color:var(--fg)] outline-none focus:ring-2"
          style={{ ['--tw-ring-color' as string]: primaryColor }}
        />
      </label>

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
        <h2 className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
          Composition ({items.length})
        </h2>

        {!items.length ? (
          <p className="mt-3 text-sm text-[color:var(--muted)]">
            Ajoute des exercices ou crée un bloc.
          </p>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onTopDragEnd}>
            <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
              <ul className="mt-3 grid gap-3">
                {items.map((it) =>
                  it.kind === 'exercise' ? (
                    <SortableShell key={it.key} id={it.key} className="list-none">
                      {({ handle }) => (
                        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/40 p-3">
                          <div className="flex items-start gap-1">
                            {handle}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className="font-semibold text-[color:var(--fg)]">{it.name}</p>
                                <button
                                  type="button"
                                  onClick={() => removeItem(it.key)}
                                  className="rounded-md px-1.5 py-0.5 text-xs font-bold text-[color:var(--muted)]"
                                >
                                  ×
                                </button>
                              </div>
                              <div className="mt-2">
                                <SessionRxFields
                                  sets={it.sets ?? ''}
                                  reps={it.reps ?? ''}
                                  rest={it.restTime ?? ''}
                                  load={it.load ?? ''}
                                  extraRx={it.extraRx ?? []}
                                  coachUnits={coachUnits}
                                  onChange={(p) =>
                                    updateExercise(it.key, {
                                      sets: p.sets ?? it.sets,
                                      reps: p.reps ?? it.reps,
                                      restTime: p.rest ?? it.restTime,
                                      load: p.load ?? it.load,
                                    })
                                  }
                                  onExtraChange={(next) =>
                                    updateExercise(it.key, { extraRx: next })
                                  }
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </SortableShell>
                  ) : (
                    <SortableShell key={it.key} id={it.key} className="list-none">
                      {({ handle }) => {
                        const isOpen = Boolean(expanded[it.key])
                        const timerCfg = parseTimerConfig(it.timerNote)
                        const timerSummary = summarizeTimerConfig(timerCfg)
                        const notesTrim = it.notes?.trim() ?? ''
                        return (
                          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/40 p-3">
                            <div className="flex items-start gap-1">
                              {handle}
                              <div className="min-w-0 flex-1">
                                {/* En-tête : 1 seul titre + actions */}
                                <div className="flex items-start gap-2">
                                  <div className="min-w-0 flex-1">
                                    <div className="flex min-w-0 items-center gap-2">
                                      <span
                                        className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold"
                                        style={{
                                          backgroundColor: `${primaryColor}33`,
                                          color: primaryColor,
                                        }}
                                      >
                                        Bloc
                                      </span>
                                      <input
                                        value={it.title}
                                        onChange={(e) =>
                                          updateBlock(it.key, { title: e.target.value })
                                        }
                                        autoFocus={isOpen && !it.title.trim()}
                                        placeholder="Nom du bloc"
                                        aria-label="Titre du bloc"
                                        className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm font-semibold text-[color:var(--fg)] outline-none placeholder:text-[color:var(--muted)]"
                                      />
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => setTimerBlockKey(it.key)}
                                      className="mt-1 truncate text-left text-[11px] text-[color:var(--muted)]"
                                    >
                                      {timerCfg ? timerSummary : 'Minuteur · configurer'}
                                    </button>
                                    {isOpen ? (
                                      <textarea
                                        value={it.notes ?? ''}
                                        onChange={(e) =>
                                          updateBlock(it.key, {
                                            notes: e.target.value || null,
                                          })
                                        }
                                        rows={2}
                                        placeholder="Notes / consignes…"
                                        className={`${fieldClass()} mt-1.5 resize-none`}
                                      />
                                    ) : notesTrim ? (
                                      <p className="mt-0.5 line-clamp-2 text-[11px] text-[color:var(--muted)]">
                                        {notesTrim}
                                      </p>
                                    ) : null}
                                  </div>
                                  <div className="flex shrink-0 items-center gap-0.5 pt-0.5">
                                    <button
                                      type="button"
                                      onClick={() => toggleBlockOpen(it.key)}
                                      className="rounded-md px-1.5 py-0.5 text-[11px] font-bold text-[color:var(--muted)]"
                                      aria-expanded={isOpen}
                                      aria-label={isOpen ? 'Replier le bloc' : 'Éditer le bloc'}
                                      title={isOpen ? 'Replier' : 'Éditer'}
                                    >
                                      {isOpen ? '▾' : '▸'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => removeItem(it.key)}
                                      className="rounded-md px-1.5 py-0.5 text-xs font-bold text-[color:var(--muted)]"
                                    >
                                      ×
                                    </button>
                                  </div>
                                </div>

                                {/* Exos : résumé toujours visible ; édition si ouvert */}
                                {it.exercises.length ? (
                                  isOpen ? (
                                    <div className="mt-2 grid gap-2 border-t border-[var(--border)]/70 pt-2">
                                      <DndContext
                                        sensors={sensors}
                                        collisionDetection={closestCenter}
                                        onDragEnd={(ev) => onBlockExDragEnd(it.key, ev)}
                                      >
                                        <SortableContext
                                          items={it.exercises.map((e) => e.key)}
                                          strategy={verticalListSortingStrategy}
                                        >
                                          <ul className="grid gap-2">
                                            {it.exercises.map((ex) => (
                                              <SortableShell
                                                key={ex.key}
                                                id={ex.key}
                                                className="list-none"
                                              >
                                                {({ handle: exHandle }) => (
                                                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5">
                                                    <div className="flex items-start gap-1">
                                                      {exHandle}
                                                      <div className="min-w-0 flex-1">
                                                        <div className="flex items-center justify-between gap-2">
                                                          <p className="truncate text-sm font-medium text-[color:var(--fg)]">
                                                            {ex.name}
                                                          </p>
                                                          <button
                                                            type="button"
                                                            onClick={() =>
                                                              removeBlockExercise(it.key, ex.key)
                                                            }
                                                            className="text-xs font-bold text-[color:var(--muted)]"
                                                          >
                                                            ×
                                                          </button>
                                                        </div>
                                                        <div className="mt-1.5">
                                                          <BlockRxFields
                                                            rx={ex.rx}
                                                            coachUnits={coachUnits}
                                                            onChange={(next) =>
                                                              updateBlockExercise(
                                                                it.key,
                                                                ex.key,
                                                                { rx: next },
                                                              )
                                                            }
                                                          />
                                                        </div>
                                                      </div>
                                                    </div>
                                                  </div>
                                                )}
                                              </SortableShell>
                                            ))}
                                          </ul>
                                        </SortableContext>
                                      </DndContext>
                                      <button
                                        type="button"
                                        onClick={() => openPicker('block-inner', it.key)}
                                        className="rounded-lg border border-dashed border-[var(--border)] px-3 py-2 text-xs font-bold"
                                        style={{ color: primaryColor }}
                                      >
                                        Ajouter un exo
                                      </button>
                                    </div>
                                  ) : (
                                    <ul className="mt-2 space-y-1 border-t border-[var(--border)]/70 pt-2">
                                      {it.exercises.map((ex) => {
                                        const rxLine = formatBlockExRxLine(ex.rx)
                                        return (
                                          <li key={ex.key} className="min-w-0">
                                            <p className="truncate text-[12px] font-semibold text-[color:var(--fg)]">
                                              {ex.name}
                                            </p>
                                            {rxLine ? (
                                              <p className="truncate text-[11px] text-[color:var(--muted)]">
                                                {rxLine}
                                              </p>
                                            ) : null}
                                          </li>
                                        )
                                      })}
                                    </ul>
                                  )
                                ) : isOpen ? (
                                  <div className="mt-2 border-t border-[var(--border)]/70 pt-2">
                                    <button
                                      type="button"
                                      onClick={() => openPicker('block-inner', it.key)}
                                      className="w-full rounded-lg border border-dashed border-[var(--border)] px-3 py-2 text-xs font-bold"
                                      style={{ color: primaryColor }}
                                    >
                                      Ajouter un exo
                                    </button>
                                  </div>
                                ) : (
                                  <p className="mt-2 border-t border-[var(--border)]/70 pt-2 text-[11px] text-[color:var(--muted)]">
                                    Aucun exercice · ▸ pour éditer
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      }}
                    </SortableShell>
                  ),
                )}
              </ul>
            </SortableContext>
          </DndContext>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => openPicker('exercise')}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/50 px-3 py-2.5 text-sm font-bold text-[color:var(--fg)]"
          >
            + Exercice
          </button>
          <button
            type="button"
            onClick={() => openPicker('block')}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/50 px-3 py-2.5 text-sm font-bold text-[color:var(--fg)]"
          >
            + Bloc
          </button>
        </div>
      </section>

      {mounted
        ? createPortal(
            <div className="pointer-events-none fixed inset-x-0 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-[9998] px-4">
              <div className="pointer-events-auto mx-auto flex max-w-lg gap-2">
                {draftId ? (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => setConfirmDelete(true)}
                    className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)]/95 text-lg font-bold text-[color:var(--muted)] shadow-da-sm backdrop-blur disabled:opacity-40"
                    aria-label="Supprimer la séance"
                    title="Supprimer"
                  >
                    ×
                  </button>
                ) : null}
                <button
                  type="button"
                  disabled={!canSubmit}
                  onClick={() => submit('draft')}
                  className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)]/95 px-3 py-2.5 text-sm font-bold text-[color:var(--fg)] shadow-da-sm backdrop-blur disabled:opacity-40"
                >
                  {pending ? '…' : 'Enregistrer'}
                </button>
                <button
                  type="button"
                  disabled={!canSubmit}
                  onClick={() => submit('start')}
                  className="flex-1 rounded-xl px-3 py-2.5 text-sm font-bold on-brand shadow-da-sm disabled:opacity-40"
                  style={{ backgroundColor: primaryColor }}
                >
                  {pending ? '…' : 'Démarrer'}
                </button>
              </div>
            </div>,
            document.body,
          )
        : null}

      <ConfirmDialog
        open={confirmDelete}
        title="Supprimer la séance ?"
        message="Cette séance sera supprimée de Mes séances. L’historique des fois où tu l’as faite reste intact."
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        brandColor={primaryColor}
        brandFg={contrastBrandFg(primaryColor)}
        onConfirm={confirmDeleteDraft}
        onCancel={() => setConfirmDelete(false)}
      />

      {mounted && showPicker
        ? createPortal(
            <div
              className="fixed inset-0 z-[9999] flex flex-col justify-end bg-black/50"
              data-theme={
                document.querySelector('[data-theme]')?.getAttribute('data-theme') || undefined
              }
            >
              <button
                type="button"
                className="min-h-0 flex-1"
                aria-label="Fermer"
                onClick={closePicker}
              />
              <div
                className="mx-auto flex max-h-[min(88dvh,40rem)] w-full max-w-lg flex-col rounded-t-2xl border border-[var(--border)] bg-[var(--surface)] px-4 pt-3 shadow-da-md"
                style={{
                  ['--brand']: primaryColor,
                  ['--brand-fg']: contrastBrandFg(primaryColor),
                  ['--btn-secondary-fg']: primaryColor,
                  ['--btn-secondary-ring']: `color-mix(in srgb, ${primaryColor} 50%, transparent)`,
                  ['--icon-soft-fg']: primaryColor,
                }}
              >
                <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-[color:var(--fg)]">
                    {picker === 'block-inner'
                      ? 'Ajouter un exo'
                      : picker === 'block'
                        ? 'Ajouter un bloc'
                        : 'Ajouter un exercice'}
                  </h3>
                  <button
                    type="button"
                    onClick={closePicker}
                    className="text-xs font-bold text-[color:var(--muted)]"
                  >
                    Fermer
                  </button>
                </div>

                {showBlockTab ? (
                  <div className="mb-3 flex shrink-0 gap-1 rounded-xl bg-[var(--bg)]/60 p-1">
                    <button
                      type="button"
                      onClick={() => setPickerTab('exos')}
                      className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-bold ${
                        pickerTab === 'exos' ? 'on-brand' : 'text-[color:var(--muted)]'
                      }`}
                      style={pickerTab === 'exos' ? { backgroundColor: primaryColor } : undefined}
                    >
                      Exercices
                    </button>
                    <button
                      type="button"
                      onClick={() => setPickerTab('blocs')}
                      className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-bold ${
                        pickerTab === 'blocs' ? 'on-brand' : 'text-[color:var(--muted)]'
                      }`}
                      style={pickerTab === 'blocs' ? { backgroundColor: primaryColor } : undefined}
                    >
                      Blocs
                    </button>
                  </div>
                ) : null}

                {pickerTab === 'blocs' && picker !== 'block-inner' ? (
                  <button
                    type="button"
                    onClick={createEmptyBlock}
                    className="mb-3 w-full shrink-0 rounded-xl border border-dashed border-[var(--border)] px-3 py-2.5 text-sm font-bold"
                    style={{ color: primaryColor }}
                  >
                    Créer un bloc vide
                  </button>
                ) : null}

                <div className="flex shrink-0 items-center gap-2">
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={showExoList ? 'Rechercher…' : 'Rechercher un bloc…'}
                    className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[16px] text-[color:var(--fg)] outline-none focus:ring-2"
                    style={{ ['--tw-ring-color' as string]: primaryColor }}
                    autoFocus
                  />
                  {showExoList ? (
                    <select
                      value={muscle}
                      onChange={(e) => setMuscle(e.target.value)}
                      aria-label="Filtrer par muscle"
                      className="h-[42px] w-[7.5rem] shrink-0 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-1.5 text-[13px] font-semibold text-[color:var(--fg)] outline-none"
                    >
                      <option value="all">Muscle</option>
                      {muscleOptions.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  ) : null}
                </div>

                <ul className="no-scrollbar mt-3 min-h-0 flex-1 divide-y divide-[var(--border)] overflow-y-auto overscroll-contain pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                  {showExoList
                    ? filteredExos.map((row) => (
                        <li key={row.id}>
                          <div className="flex items-stretch gap-1">
                            <button
                              type="button"
                              onClick={() => addExerciseFromLibrary(row)}
                              className="min-w-0 flex-1 py-2.5 text-left"
                            >
                              <p className="truncate text-sm font-medium text-[color:var(--fg)]">
                                {row.name}
                              </p>
                              {row.muscle_group ? (
                                <p className="text-[10px] text-[color:var(--muted)]">
                                  {row.muscle_group}
                                </p>
                              ) : null}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                setAboutExo(row)
                              }}
                              className="flex shrink-0 items-center px-2 text-[color:var(--muted)]"
                              aria-label={`Fiche ${row.name}`}
                              title="Voir la fiche"
                            >
                              <IconOpen size={16} />
                            </button>
                          </div>
                        </li>
                      ))
                    : filteredBlocks.map((row) => (
                        <li key={row.id}>
                          <button
                            type="button"
                            onClick={() => addBlockFromCatalog(row)}
                            className="flex w-full items-center justify-between gap-2 py-2.5 text-left"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-[color:var(--fg)]">
                                {row.name}
                              </p>
                              <p className="text-[10px] text-[color:var(--muted)]">
                                {row.exercises.length} exo
                                {row.exercises.length !== 1 ? 's' : ''}
                              </p>
                            </div>
                          </button>
                        </li>
                      ))}
                </ul>
              </div>
            </div>,
            document.body,
          )
        : null}

      <BlockTimerDialog
        open={Boolean(timerBlockKey)}
        initial={timerInitial}
        brandColor={primaryColor}
        brandFg={contrastBrandFg(primaryColor)}
        onClose={() => setTimerBlockKey(null)}
        onSave={(cfg) => {
          if (!timerBlockKey) return
          updateBlock(timerBlockKey, {
            timerNote: serializeTimerConfig(cfg) || null,
          })
          setTimerBlockKey(null)
        }}
      />

      <Dialog
        open={Boolean(aboutExo)}
        title={aboutExo?.name ?? 'Exercice'}
        titleId={aboutTitleId}
        onClose={() => setAboutExo(null)}
        maxWidthClass="max-w-sm"
        align="center"
        brandColor={primaryColor}
        brandFg={contrastBrandFg(primaryColor)}
      >
        {aboutExo ? (
          <div className="grid gap-3">
            {aboutExo.demo_media_path ? (
              <div className="overflow-hidden rounded-xl bg-[var(--accent)] ring-1 ring-[var(--border)]">
                <ExerciseDemoThumb
                  path={aboutExo.demo_media_path}
                  size="lg"
                  alt={aboutExo.name}
                  className="!ring-0"
                />
              </div>
            ) : null}
            {aboutExo.muscle_group ? (
              <p className="text-sm font-medium text-[color:var(--fg)]">{aboutExo.muscle_group}</p>
            ) : null}
            {aboutExo.video_url?.trim() ? (
              <a
                href={aboutExo.video_url.trim()}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl px-3 py-2.5 text-sm font-semibold ring-1 ring-[var(--border)]"
                style={{ color: primaryColor }}
              >
                Ouvrir la vidéo
              </a>
            ) : null}
            {aboutExo.description?.trim() ? (
              <div className="rounded-xl bg-[var(--accent)]/40 px-3 py-2.5 ring-1 ring-[var(--border)]">
                <p className="text-[10px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                  Consignes
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-[color:var(--fg)]">
                  {aboutExo.description.trim()}
                </p>
              </div>
            ) : null}
            {aboutExo.named_notes?.length
              ? aboutExo.named_notes.map((note, i) => (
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
            {!(
              aboutExo.muscle_group ||
              aboutExo.video_url?.trim() ||
              aboutExo.description?.trim() ||
              aboutExo.named_notes?.length ||
              aboutExo.demo_media_path
            ) ? (
              <p className="text-sm text-[color:var(--muted)]">Pas de détail supplémentaire.</p>
            ) : null}
          </div>
        ) : null}
      </Dialog>
    </div>
  )
}
