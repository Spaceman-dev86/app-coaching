import {
  formatLoadLabel,
  type ItemRunStatus,
  type SessionRunRealized,
  type SessionRunSnapshot,
  type SessionRunStyle,
  type SnapshotBlock,
  type SnapshotExercise,
  type SnapshotItem,
} from '@/src/lib/client-portal/sessionRuns'

export type ComplianceLevel = 'conforme' | 'adapte' | 'non_fait' | 'neutre'

export type RunCompositionDemandLine = {
  text: string
  coachNote?: string | null
}

/** Une ligne réalisée : métrique série ou note (même format S#) */
export type RunCompositionRealizedRow = {
  kind: 'set' | 'note' | 'status'
  text: string
}

export type RunCompositionRealizedLine = {
  /** Résumé si pas de sets (Fait / Non fait…) */
  summary: string | null
  rows: RunCompositionRealizedRow[]
  level: ComplianceLevel
  /** true si le coach n’avait rien prescrit (RX vide). */
  noDemand: boolean
}

export type RunCompositionExerciseView = {
  id: string
  kind: 'exercise'
  name: string
  demand: RunCompositionDemandLine
  realized: RunCompositionRealizedLine
  /** Snapshot ids for historique deep-links. */
  exerciseId: string | null
}

export type RunCompositionBlockExerciseView = {
  id: string
  name: string
  demand: RunCompositionDemandLine
  realized: RunCompositionRealizedLine
}

export type RunCompositionBlockView = {
  id: string
  kind: 'block'
  title: string
  type: string
  coachNotes: string | null
  level: ComplianceLevel
  exercises: RunCompositionBlockExerciseView[]
  blockNote: string | null
}

export type RunCompositionItemView = RunCompositionExerciseView | RunCompositionBlockView

/** Aliases utilisés par la fiche plan coach (mêmes shapes). */
export type PlanFicheDemandLine = RunCompositionDemandLine
export type PlanFicheRealizedRow = RunCompositionRealizedRow
export type PlanFicheRealizedLine = RunCompositionRealizedLine
export type PlanFicheExerciseView = RunCompositionExerciseView
export type PlanFicheBlockExerciseView = RunCompositionBlockExerciseView
export type PlanFicheBlockView = RunCompositionBlockView
export type PlanFicheItemView = RunCompositionItemView

function formatDemandExercise(item: SnapshotExercise): string {
  if (item.rx_lines?.length) return item.rx_lines.join('\n')
  const rx =
    item.sets != null && item.sets !== '' && item.reps != null && item.reps !== ''
      ? `${item.sets}×${item.reps}`
      : [
          item.sets != null && item.sets !== '' ? `${item.sets} sér.` : null,
          item.reps != null && item.reps !== '' ? `${item.reps} reps` : null,
        ]
          .filter(Boolean)
          .join(' ')
  return [
    rx || null,
    item.load || null,
    item.rpe != null ? `RPE ${item.rpe}` : null,
    item.rest_time ? `repos ${item.rest_time}` : null,
    item.tempo ? `tempo ${item.tempo}` : null,
  ]
    .filter(Boolean)
    .join(' · ')
}

function formatDemandBlockEx(ex: SnapshotBlock['exercises'][number]): string {
  if (ex.rx_lines?.length) return ex.rx_lines.join('\n')
  const rx =
    ex.sets != null && ex.sets !== '' && ex.reps != null && ex.reps !== ''
      ? `${ex.sets}×${ex.reps}`
      : [
          ex.sets != null && ex.sets !== '' ? `${ex.sets} sér.` : null,
          ex.reps != null && ex.reps !== '' ? `${ex.reps} reps` : null,
        ]
          .filter(Boolean)
          .join(' ')
  return [
    rx || null,
    ex.load_text || null,
    ex.rest_seconds != null ? `repos ${ex.rest_seconds}s` : null,
  ]
    .filter(Boolean)
    .join(' · ')
}

function hasDemandText(text: string) {
  return Boolean(text && text !== '—' && text !== 'Non programmé')
}

export function statusToLevel(
  status: ItemRunStatus | undefined,
  isFuture: boolean,
  hasDemand: boolean,
): ComplianceLevel {
  if (isFuture || !status || status === 'pending') return 'neutre'
  if (status === 'non_fait') return 'non_fait'
  if (status === 'partiel') return 'adapte'
  if (status === 'fait') return hasDemand ? 'conforme' : 'neutre'
  return 'neutre'
}

export function styleToLevel(
  style: SessionRunStyle | null,
  isFuture: boolean,
): ComplianceLevel {
  if (isFuture || !style) return 'neutre'
  if (style === 'fait') return 'conforme'
  if (style === 'fait_edite' || style === 'libre' || style === 'en_cours') return 'adapte'
  if (style === 'pas_fait') return 'non_fait'
  return 'neutre'
}

function formatSetMetric(s: {
  reps: string | null
  load: string | null
  rpe: string | null
  done: boolean
  extra?: {
    label: string
    short_label?: string | null
    value: string
  } | null
}) {
  const extra =
    s.extra?.value?.trim()
      ? `${s.extra.short_label?.trim() || s.extra.label}: ${s.extra.value.trim()}`
      : null
  const parts = [
    s.reps ? `${s.reps} reps` : null,
    formatLoadLabel(s.load),
    s.rpe ? `RPE ${s.rpe}` : null,
    extra,
  ].filter(Boolean)
  if (parts.length) return parts.join(' · ')
  return s.done ? 'OK' : '—'
}

function realizedExerciseLine(
  item: SnapshotExercise,
  realized: SessionRunRealized | null,
  isFuture: boolean,
): RunCompositionRealizedLine {
  const entry = realized?.items?.[item.id]
  const demand = formatDemandExercise(item)
  const noDemand = !hasDemandText(demand)
  const level = statusToLevel(entry?.status, isFuture, !noDemand)
  const rows: RunCompositionRealizedRow[] = []

  const sets = entry?.sets ?? []
  const usefulSets = sets.filter(
    (s) => s.done || s.reps || s.load || s.note || s.rpe || s.extra?.value?.trim(),
  )
  if (usefulSets.length) {
    usefulSets.forEach((s, i) => {
      const n = i + 1
      rows.push({ kind: 'set', text: `S${n} · ${formatSetMetric(s)}` })
      if (s.note?.trim()) {
        rows.push({ kind: 'note', text: s.note.trim() })
      }
    })
    let finalLevel = level
    if (!noDemand && entry?.status === 'fait') {
      const edited = usefulSets.some((s) => {
        const demandReps = item.reps != null ? String(item.reps) : null
        const demandLoad = item.load != null ? String(item.load) : null
        return (
          (demandReps && s.reps && s.reps !== demandReps) ||
          (demandLoad && s.load && s.load !== demandLoad)
        )
      })
      if (edited) finalLevel = 'adapte'
    }
    if (entry?.note?.trim()) {
      rows.push({ kind: 'note', text: entry.note.trim() })
    }
    return { summary: null, rows, level: finalLevel, noDemand }
  }

  if (entry?.note?.trim()) {
    rows.push({ kind: 'note', text: entry.note.trim() })
  }

  if (isFuture || !entry || entry.status === 'pending') {
    return { summary: null, rows, level: 'neutre', noDemand }
  }
  if (entry.status === 'non_fait') {
    return { summary: 'Non fait', rows, level: 'non_fait', noDemand }
  }
  if (entry.status === 'fait') {
    return {
      summary: noDemand ? 'Fait (rien de prescrit)' : 'Fait',
      rows,
      level,
      noDemand,
    }
  }
  return { summary: 'Partiel', rows, level: 'adapte', noDemand }
}

/** Map snapshot + realized → vue composition (programmé / réalisé). */
export function buildRunCompositionItems(
  snapshot: SessionRunSnapshot | null,
  realized: SessionRunRealized | null,
  opts?: { isFuture?: boolean },
): RunCompositionItemView[] {
  const isFuture = opts?.isFuture ?? false
  if (!snapshot?.items?.length) return []

  return snapshot.items.map((item: SnapshotItem) => {
    if (item.kind === 'exercise') {
      const demandText = formatDemandExercise(item)
      return {
        id: item.id,
        kind: 'exercise' as const,
        name: item.name,
        exerciseId: item.exercise_id,
        demand: {
          text: demandText || 'Non programmé',
          coachNote: item.notes,
        },
        realized: realizedExerciseLine(item, realized, isFuture),
      }
    }

    const block = item as SnapshotBlock
    const entry = realized?.items?.[block.id]
    const exercises = block.exercises.map((ex) => {
      const demandText = formatDemandBlockEx(ex)
      const noDemand = !hasDemandText(demandText || 'Non programmé')
      const st = entry?.blockExercises?.[ex.id]?.status
      const level = statusToLevel(st, isFuture, !noDemand)
      let summary: string | null = null
      if (!isFuture && st === 'fait') summary = noDemand ? 'Fait (rien de prescrit)' : 'Fait'
      else if (!isFuture && st === 'partiel') summary = 'Partiel'
      else if (!isFuture && st === 'non_fait') summary = 'Non fait'
      return {
        id: ex.id,
        name: ex.name,
        demand: {
          text: demandText || 'Non programmé',
          coachNote: ex.notes,
        },
        realized: {
          summary,
          rows: [] as RunCompositionRealizedRow[],
          level,
          noDemand,
        },
      }
    })

    const levels = exercises.map((e) => e.realized.level)
    const blockHasDemand = exercises.some((e) => !e.realized.noDemand)
    let blockLevel: ComplianceLevel = statusToLevel(entry?.status, isFuture, blockHasDemand)
    if (blockLevel === 'neutre' && !isFuture && levels.length) {
      if (levels.every((l) => l === 'conforme')) blockLevel = 'conforme'
      else if (
        levels.some((l) => l === 'non_fait') &&
        levels.every((l) => l === 'non_fait' || l === 'neutre')
      )
        blockLevel = 'non_fait'
      else if (levels.some((l) => l === 'adapte' || l === 'conforme' || l === 'non_fait'))
        blockLevel = 'adapte'
    }

    return {
      id: block.id,
      kind: 'block' as const,
      title: block.title,
      type: block.type,
      coachNotes: block.notes,
      level: blockLevel,
      exercises,
      blockNote: entry?.note?.trim() || null,
    }
  })
}

export function complianceLabel(level: ComplianceLevel): string {
  if (level === 'conforme') return 'conforme'
  if (level === 'adapte') return 'adapté'
  if (level === 'non_fait') return 'non fait'
  return ''
}

/** Pastilles conformité — tokens DA (--status-* = feedback success/warning/danger). */
export function complianceDotClass(level: ComplianceLevel): string {
  if (level === 'conforme') return 'bg-[var(--status-ok)]'
  if (level === 'adapte') return 'bg-[var(--status-warn)]'
  if (level === 'non_fait') return 'bg-[var(--status-bad)]'
  return 'bg-transparent'
}

export function complianceTextClass(level: ComplianceLevel): string {
  if (level === 'conforme') return 'text-[var(--status-ok)]'
  if (level === 'adapte') return 'text-[var(--status-warn)]'
  if (level === 'non_fait') return 'text-[var(--status-bad)]'
  return 'text-[color:var(--muted)]'
}
