import { randomUUID } from 'crypto'

import { BLOCK_EXERCISE_RX_KEYS, UNIT_SHORT_FALLBACK } from '../catalog/rxPresets'
import type {
  SessionRunSnapshot,
  SnapshotBlock,
  SnapshotBlockExercise,
  SnapshotExercise,
  SnapshotItem,
} from './sessionRuns'
import { emptyRealized } from './sessionRuns'

/** @deprecated — préférer DiyComposerItem */
export type DiyExerciseInput = {
  exerciseId: string | null
  name: string
  sets?: string | null
  reps?: string | null
  restTime?: string | null
  load?: string | null
  rpe?: string | null
  notes?: string | null
  demoMediaUrl?: string | null
  demoMediaPath?: string | null
  tracksExternalLoad?: boolean | null
}

export type DiyRxField = {
  unitId: string
  unitKey: string
  label: string
  shortLabel: string
  value: string
}

export type DiyComposerExercise = {
  key: string
  kind: 'exercise'
  exerciseId: string | null
  name: string
  sets: string | null
  reps: string | null
  /** Repos — forme coach mm:ss (ou secondes legacy). */
  restTime: string | null
  load: string | null
  rpe: string | null
  notes: string | null
  /** Unités coach ajoutées (hors défauts séries/reps/repos/charge). */
  extraRx?: DiyRxField[]
  demoMediaUrl?: string | null
  demoMediaPath?: string | null
  tracksExternalLoad?: boolean | null
}

export type DiyComposerBlockExercise = {
  key: string
  exerciseId: string | null
  name: string
  notes: string | null
  demoMediaUrl?: string | null
  demoMediaPath?: string | null
  tracksExternalLoad?: boolean | null
  /** Rx bloc : reps / kg / cal (+ extras coach). */
  rx: DiyRxField[]
  /** Compat snapshots / forms V1. */
  sets?: string | null
  reps?: string | null
  restSeconds?: string | null
  load?: string | null
}

export type DiyComposerBlock = {
  key: string
  kind: 'block'
  title: string
  notes: string | null
  type: string
  timerNote: string | null
  sourceBlockId: string | null
  exercises: DiyComposerBlockExercise[]
}

export type DiyComposerItem = DiyComposerExercise | DiyComposerBlock

export type DiyUnitOption = {
  id: string
  key: string
  label: string
  shortLabel: string
  coachId: string | null
}

function parseRpe(raw: string | null | undefined): number | null {
  if (raw == null || String(raw).trim() === '') return null
  const n = Number(String(raw).replace(',', '.'))
  return Number.isFinite(n) ? n : null
}

function parseRestSeconds(raw: string | null | undefined): number | null {
  if (raw == null || String(raw).trim() === '') return null
  const n = Number.parseInt(String(raw).trim(), 10)
  return Number.isFinite(n) && n >= 0 ? n : null
}

function rxValue(rx: DiyRxField[] | undefined, key: string): string | null {
  const hit = rx?.find((r) => r.unitKey === key)
  const v = hit?.value?.trim()
  return v || null
}

function rxLinesFromFields(rx: DiyRxField[] | undefined): string[] | undefined {
  if (!rx?.length) return undefined
  const lines = rx
    .map((r) => {
      const v = r.value?.trim()
      if (!v) return null
      return `${r.shortLabel || r.label} · ${v}`
    })
    .filter((x): x is string => Boolean(x))
  return lines.length ? lines : undefined
}

export function shortLabelForUnit(unit: {
  key?: string | null
  label?: string | null
  short_label?: string | null
  shortLabel?: string | null
}): string {
  const short = String(unit.shortLabel ?? unit.short_label ?? '').trim()
  if (short) return short
  const key = String(unit.key ?? '').trim()
  if (key && UNIT_SHORT_FALLBACK[key]) return UNIT_SHORT_FALLBACK[key]
  const label = String(unit.label ?? '').trim()
  if (label) return label.split(/\s+/)[0]?.slice(0, 12) || label
  return key || '—'
}

/** Rx défaut d’un exo dans un bloc (reps · kg · cal). */
export function defaultBlockRx(units: DiyUnitOption[]): DiyRxField[] {
  const out: DiyRxField[] = []
  for (const key of BLOCK_EXERCISE_RX_KEYS) {
    const u =
      units.find((x) => x.key === key && x.coachId == null) ??
      units.find((x) => x.key === key)
    if (!u) continue
    out.push({
      unitId: u.id,
      unitKey: u.key,
      label: u.label,
      shortLabel: u.shortLabel || shortLabelForUnit(u),
      value: '',
    })
  }
  return out
}

function normalizeBlockExercise(ex: DiyComposerBlockExercise): DiyComposerBlockExercise {
  if (ex.rx?.length) return ex
  const rx: DiyRxField[] = []
  if (ex.reps != null && String(ex.reps).trim() !== '') {
    rx.push({
      unitId: '',
      unitKey: 'reps',
      label: 'Reps',
      shortLabel: 'Reps',
      value: String(ex.reps),
    })
  }
  if (ex.load != null && String(ex.load).trim() !== '') {
    rx.push({
      unitId: '',
      unitKey: 'load_kg',
      label: 'Charge',
      shortLabel: 'Kg',
      value: String(ex.load),
    })
  }
  return { ...ex, rx }
}

export function buildDiySnapshotFromComposer(
  title: string,
  items: DiyComposerItem[],
  sessionKey?: string,
): SessionRunSnapshot {
  const snapshotItems: SnapshotItem[] = items.map((item) => {
    if (item.kind === 'block') {
      const exercises: SnapshotBlockExercise[] = item.exercises.map((raw) => {
        const ex = normalizeBlockExercise(raw)
        const reps = rxValue(ex.rx, 'reps') ?? (ex.reps?.trim() || null)
        const load = rxValue(ex.rx, 'load_kg') ?? (ex.load?.trim() || null)
        const cal = rxValue(ex.rx, 'cal')
        const rest = parseRestSeconds(rxValue(ex.rx, 'rest_s') ?? ex.restSeconds)
        const setsRaw = rxValue(ex.rx, 'sets') ?? (ex.sets?.trim() || null)
        const noteParts = [ex.notes?.trim() || null, cal ? `Cal ${cal}` : null].filter(Boolean)
        return {
          id: randomUUID(),
          name: ex.name.trim() || 'Exercice',
          exercise_id: ex.exerciseId,
          sets: setsRaw,
          reps,
          load_text: load,
          rest_seconds: rest,
          notes: noteParts.length ? noteParts.join(' · ') : null,
          rx_lines: rxLinesFromFields(ex.rx),
          demo_media_url: ex.demoMediaUrl ?? null,
          demo_media_path: ex.demoMediaPath ?? null,
          tracks_external_load: Boolean(ex.tracksExternalLoad),
        } satisfies SnapshotBlockExercise
      })
      const block: SnapshotBlock = {
        id: randomUUID(),
        kind: 'block',
        title: item.title.trim() || 'Bloc',
        type: item.type?.trim() || 'circuit',
        notes: item.notes?.trim() || null,
        timer_note: item.timerNote?.trim() || null,
        exercises,
      }
      return block
    }

    const extraLines = rxLinesFromFields(item.extraRx)
    const exercise: SnapshotExercise = {
      id: randomUUID(),
      kind: 'exercise',
      name: item.name.trim() || 'Exercice',
      exercise_id: item.exerciseId,
      sets: item.sets?.trim() || null,
      reps: item.reps?.trim() || null,
      rest_time: item.restTime?.trim() || null,
      rpe: parseRpe(item.rpe),
      load: item.load?.trim() || null,
      tempo: null,
      notes: item.notes?.trim() || null,
      rx_lines: extraLines,
      demo_media_url: item.demoMediaUrl ?? null,
      demo_media_path: item.demoMediaPath ?? null,
      tracks_external_load: Boolean(item.tracksExternalLoad),
    }
    return exercise
  })

  return {
    version: 1,
    session_id: sessionKey || randomUUID(),
    title: title.trim() || 'Séance libre',
    items: snapshotItems,
  }
}

/** Compat V1 : liste plate d’exos. */
export function buildDiySnapshot(
  title: string,
  exercises: DiyExerciseInput[],
  sessionKey?: string,
): SessionRunSnapshot {
  const items: DiyComposerItem[] = exercises.map((ex) => ({
    key: randomUUID(),
    kind: 'exercise' as const,
    exerciseId: ex.exerciseId,
    name: ex.name,
    sets: ex.sets?.trim() || null,
    reps: ex.reps?.trim() || null,
    restTime: ex.restTime?.trim() || null,
    load: ex.load?.trim() || null,
    rpe: ex.rpe?.trim() || null,
    notes: ex.notes?.trim() || null,
    demoMediaUrl: ex.demoMediaUrl ?? null,
    demoMediaPath: ex.demoMediaPath ?? null,
    tracksExternalLoad: ex.tracksExternalLoad ?? null,
  }))
  return buildDiySnapshotFromComposer(title, items, sessionKey)
}

function rxFromLegacyFlat(ex: {
  reps?: string | null
  load?: string | null
  sets?: string | null
  restSeconds?: string | null
  notes?: string | null
}): DiyRxField[] {
  const rx: DiyRxField[] = []
  const push = (unitKey: string, shortLabel: string, label: string, value: string | null | undefined) => {
    if (value == null || String(value).trim() === '') return
    rx.push({ unitId: '', unitKey, label, shortLabel, value: String(value) })
  }
  push('reps', 'Reps', 'Reps', ex.reps)
  push('load_kg', 'Kg', 'Charge', ex.load)
  push('sets', 'Séries', 'Séries', ex.sets)
  push('rest_s', 'Repos', 'Repos', ex.restSeconds)
  return rx.length
    ? rx
    : [
        { unitId: '', unitKey: 'reps', label: 'Reps', shortLabel: 'Reps', value: '' },
        { unitId: '', unitKey: 'load_kg', label: 'Charge', shortLabel: 'Kg', value: '' },
        { unitId: '', unitKey: 'cal', label: 'Calories', shortLabel: 'Cal', value: '' },
      ]
}

export function composerItemsFromSnapshot(snapshot: SessionRunSnapshot | null | undefined): DiyComposerItem[] {
  if (!snapshot?.items?.length) return []
  return snapshot.items.map((it) => {
    if (it.kind === 'block') {
      return {
        key: it.id || randomUUID(),
        kind: 'block' as const,
        title: it.title,
        notes: it.notes,
        type: it.type || 'circuit',
        timerNote: it.timer_note ?? null,
        sourceBlockId: null,
        exercises: (it.exercises ?? []).map((ex) => {
          const flat = {
            reps: ex.reps != null ? String(ex.reps) : null,
            load: ex.load_text,
            sets: ex.sets != null ? String(ex.sets) : null,
            restSeconds: ex.rest_seconds != null ? String(ex.rest_seconds) : null,
          }
          return {
            key: ex.id || randomUUID(),
            exerciseId: ex.exercise_id,
            name: ex.name,
            notes: ex.notes,
            demoMediaUrl: ex.demo_media_url ?? null,
            demoMediaPath: ex.demo_media_path ?? null,
            tracksExternalLoad: Boolean(ex.tracks_external_load),
            sets: flat.sets,
            reps: flat.reps,
            restSeconds: flat.restSeconds,
            load: flat.load,
            rx: rxFromLegacyFlat(flat),
          } satisfies DiyComposerBlockExercise
        }),
      } satisfies DiyComposerBlock
    }
    return {
      key: it.id || randomUUID(),
      kind: 'exercise' as const,
      exerciseId: it.exercise_id,
      name: it.name,
      sets: it.sets != null ? String(it.sets) : null,
      reps: it.reps != null ? String(it.reps) : null,
      restTime: it.rest_time,
      load: it.load,
      rpe: it.rpe != null ? String(it.rpe) : null,
      notes: it.notes,
      extraRx: [],
      demoMediaUrl: it.demo_media_url ?? null,
      demoMediaPath: it.demo_media_path ?? null,
      tracksExternalLoad: Boolean(it.tracks_external_load),
    } satisfies DiyComposerExercise
  })
}

export function countDiySnapshotParts(snapshot: SessionRunSnapshot | null | undefined): {
  exercises: number
  blocks: number
} {
  let exercises = 0
  let blocks = 0
  for (const it of snapshot?.items ?? []) {
    if (it.kind === 'block') blocks += 1
    else exercises += 1
  }
  return { exercises, blocks }
}

export function diyEmptyRealized(snapshot: SessionRunSnapshot) {
  return emptyRealized(snapshot)
}

/** Finish style for libre runs: clean → libre · écarts → fait_edite · rien → pas_fait */
export function resolveLibreFinishStyle(
  styleFromRealized: 'fait' | 'fait_edite' | 'pas_fait',
): 'libre' | 'fait_edite' | 'pas_fait' {
  if (styleFromRealized === 'pas_fait') return 'pas_fait'
  if (styleFromRealized === 'fait') return 'libre'
  return 'fait_edite'
}
