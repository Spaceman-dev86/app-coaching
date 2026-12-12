'use client'

import { useMemo } from 'react'

import { UNIT_SHORT_FALLBACK } from '../../lib/catalog/rxPresets'
import type {
  PreviewBlockExerciseRow,
  PreviewProgramExerciseRow,
  PreviewRxRow,
  PreviewSessionBlockRow,
  PreviewSessionItemRow,
  PreviewSessionRow,
  PreviewUnitRow,
} from '../../lib/fetchProgramPreviewStructure'
import { buildPreviewExerciseMetaLine } from '../../lib/previewExerciseMeta'
import { formatFilledPrescriptionLines } from '../../lib/sessions/blockDetail'
import { ExerciseDemoThumb } from '../exercises/ExerciseDemoThumb'
import { SoftIconDumbbell } from '../design/clientPortalSoftIcons'
import { ClientPortalSoftEmpty } from './ClientPortalSoftEmpty'

type SessionContentItem =
  | { kind: 'exercise'; programExercise: PreviewProgramExerciseRow }
  | { kind: 'block'; block: PreviewSessionBlockRow; exercises: PreviewBlockExerciseRow[] }

type UnitLookup = Map<string, { key: string; label: string; short_label?: string | null }>

type Props = {
  session: PreviewSessionRow
  programExercises: PreviewProgramExerciseRow[]
  sessionItems?: PreviewSessionItemRow[]
  sessionBlocks?: PreviewSessionBlockRow[]
  blockExercises?: PreviewBlockExerciseRow[]
  units?: PreviewUnitRow[]
  primaryColor?: string
}

function buildUnitById(units: PreviewUnitRow[] | undefined): UnitLookup {
  const map: UnitLookup = new Map()
  for (const u of units ?? []) {
    map.set(u.id, {
      key: u.key,
      label: u.label,
      short_label: u.short_label,
    })
  }
  return map
}

function metaFromPrescriptions(
  prescriptions: PreviewRxRow[] | null | undefined,
  unitById: UnitLookup,
): string | null {
  if (!prescriptions?.length || unitById.size === 0) return null
  const lines = formatFilledPrescriptionLines(prescriptions, unitById, UNIT_SHORT_FALLBACK)
  if (!lines.length) return null
  if (lines.length === 1) return lines[0] ?? null
  return lines.map((line, i) => `S${i + 1} · ${line}`).join(' · ')
}

function blockExerciseMetaLine(be: PreviewBlockExerciseRow, unitById: UnitLookup): string {
  return (
    metaFromPrescriptions(be.prescriptions, unitById) ??
    buildPreviewExerciseMetaLine({
      sets: be.sets,
      reps: be.reps,
      restSeconds: be.rest_seconds,
      loadText: be.load_text,
    })
  )
}

function isSessionItemBlockKind(kind: string | null | undefined): boolean {
  const k = String(kind ?? '').trim().toLowerCase()
  return k === 'block' || k === 'session_block' || k === 'bloc' || k === 'circuit' || k === 'crosstraining'
}

function isSessionItemExerciseKind(kind: string | null | undefined): boolean {
  const k = String(kind ?? '').trim().toLowerCase()
  return k === 'exercise' || k === 'program_exercise'
}

function blockTypeLabel(type: string | null | undefined) {
  const t = String(type ?? '').trim().toLowerCase()
  if (t === 'crosstraining' || t === 'crossfit') return 'Crossfit'
  if (t === 'warmup' || t === 'échauffement') return 'Warm-up'
  if (t === 'superset' || t === 'strength' || t === 'powerlifting') return 'Superset'
  if (t === 'circuit') return 'Circuit'
  return null
}

function mediaFor(
  url: string | null | undefined,
  path: string | null | undefined,
): { url: string | null; path: string | null } {
  return {
    url: url?.trim() || null,
    path: path?.trim() || url?.trim() || null,
  }
}

function ExerciseRow({
  name,
  meta,
  notes,
  demoUrl,
  demoPath,
}: {
  name: string
  meta: string
  notes: string | null
  demoUrl: string | null
  demoPath: string | null
}) {
  return (
    <li className="flex items-start gap-3 border-b border-[var(--border)] px-3.5 py-3 last:border-b-0">
      <ExerciseDemoThumb
        url={demoUrl}
        path={demoPath}
        size="md"
        alt={name}
        className="shrink-0"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-[color:var(--fg)]">{name}</p>
        {meta ? (
          <p className="mt-0.5 line-clamp-2 text-[11px] text-[color:var(--muted)]">{meta}</p>
        ) : null}
        {notes ? (
          <p className="mt-1 text-xs text-[color:var(--muted)]">{notes}</p>
        ) : null}
      </div>
    </li>
  )
}

/** 2 par ligne — média discret taille md (identique exo solo), infos coach complètes. */
function BlockExerciseTile({
  name,
  meta,
  notes,
  demoUrl,
  demoPath,
}: {
  name: string
  meta: string
  notes: string | null
  demoUrl: string | null
  demoPath: string | null
}) {
  return (
    <li className="flex min-w-0 items-start gap-2 px-1 py-2">
      <ExerciseDemoThumb
        url={demoUrl}
        path={demoPath}
        size="md"
        alt={name}
        className="shrink-0"
      />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold leading-snug text-[color:var(--fg)]">{name}</p>
        {meta ? (
          <p className="mt-0.5 text-[11px] leading-snug text-[color:var(--muted)]">{meta}</p>
        ) : null}
        {notes ? (
          <p className="mt-1 whitespace-pre-wrap text-[11px] leading-snug text-[color:var(--muted)]">
            {notes}
          </p>
        ) : null}
      </div>
    </li>
  )
}

export function ClientSessionPreviewClient(props: Props) {
  const primaryColor = props.primaryColor ?? 'var(--brand)'
  const sessionItems = props.sessionItems ?? []
  const sessionBlocks = props.sessionBlocks ?? []
  const blockExercises = props.blockExercises ?? []
  const unitById = useMemo(() => buildUnitById(props.units), [props.units])

  const programExerciseById = useMemo(() => {
    const map = new Map<string, PreviewProgramExerciseRow>()
    for (const pe of props.programExercises) map.set(pe.id, pe)
    return map
  }, [props.programExercises])

  const blockById = useMemo(() => {
    const map = new Map<string, PreviewSessionBlockRow>()
    for (const b of sessionBlocks) map.set(b.id, b)
    return map
  }, [sessionBlocks])

  const blockExercisesByBlockId = useMemo(() => {
    const map: Record<string, PreviewBlockExerciseRow[]> = {}
    for (const be of blockExercises) {
      const key = String(be.session_block_id)
      if (!map[key]) map[key] = []
      map[key].push(be)
    }
    for (const k of Object.keys(map)) {
      map[k].sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    }
    return map
  }, [blockExercises])

  const sessionItemsForSession = useMemo(() => {
    return sessionItems
      .filter((item) => item.session_id === props.session.id)
      .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
  }, [sessionItems, props.session.id])

  const exercisesForSession = useMemo(() => {
    return props.programExercises
      .filter((pe) => pe.session_id === props.session.id)
      .sort((a, b) => (a.exercise_order ?? 0) - (b.exercise_order ?? 0))
  }, [props.programExercises, props.session.id])

  const contentItems = useMemo((): SessionContentItem[] => {
    if (sessionItemsForSession.length === 0) {
      return exercisesForSession.map((pe) => ({ kind: 'exercise' as const, programExercise: pe }))
    }

    const out: SessionContentItem[] = []
    for (const item of sessionItemsForSession) {
      if (isSessionItemExerciseKind(item.kind) && item.program_exercise_id) {
        const pe = programExerciseById.get(String(item.program_exercise_id))
        if (pe) out.push({ kind: 'exercise', programExercise: pe })
        continue
      }
      if (isSessionItemBlockKind(item.kind) && item.session_block_id) {
        const blockId = String(item.session_block_id)
        const block = blockById.get(blockId)
        if (block) {
          out.push({
            kind: 'block',
            block,
            exercises: blockExercisesByBlockId[blockId] ?? [],
          })
        }
      }
    }
    return out
  }, [
    sessionItemsForSession,
    exercisesForSession,
    programExerciseById,
    blockById,
    blockExercisesByBlockId,
  ])

  if (!contentItems.length) {
    return (
      <ClientPortalSoftEmpty Icon={SoftIconDumbbell}>
        Aucun exercice dans cette séance. Ton coach peut encore compléter le programme.
      </ClientPortalSoftEmpty>
    )
  }

  return (
    <div className="grid gap-3">
      <p className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
        Composition
      </p>
      <ul className="grid gap-3">
        {contentItems.map((item) => {
          if (item.kind === 'exercise') {
            const pe = item.programExercise
            const name = pe.exercise_library?.name ?? pe.name ?? 'Exercice'
            const meta = buildPreviewExerciseMetaLine({
              sets: pe.sets,
              reps: pe.reps,
              restTime: pe.rest_time,
              rpe: pe.rpe,
              tempo: pe.tempo,
              load: pe.load,
            })
            const media = mediaFor(pe.demo_media_url, pe.exercise_library?.demo_media_path)
            return (
              <li
                key={pe.id}
                className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-da-sm"
              >
                <ul>
                  <ExerciseRow
                    name={name}
                    meta={meta}
                    notes={String(pe.notes ?? '').trim() || null}
                    demoUrl={media.url}
                    demoPath={media.path}
                  />
                </ul>
              </li>
            )
          }

          const title =
            String(item.block.title ?? '').trim() ||
            blockTypeLabel(item.block.type) ||
            'Bloc'
          const blockNotes = String(item.block.notes ?? '').trim()

          return (
            <li
              key={item.block.id}
              className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-da-sm"
            >
              <div className="border-b border-[var(--border)] px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className="rounded-md px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide on-brand"
                    style={{ backgroundColor: primaryColor }}
                  >
                    Bloc
                  </span>
                  <p className="min-w-0 truncate text-sm font-semibold text-[color:var(--fg)]">
                    {title}
                  </p>
                </div>
                {blockNotes ? (
                  <p className="mt-1 text-xs text-[color:var(--muted)]">{blockNotes}</p>
                ) : null}
              </div>
              {item.exercises.length === 0 ? (
                <p className="px-3.5 py-3 text-xs text-[color:var(--muted)]">
                  Aucun exercice dans ce bloc.
                </p>
              ) : (
                <ul className="grid grid-cols-2 gap-2 p-2.5">
                  {item.exercises.map((be) => {
                    const name = be.exercise_library?.name ?? be.exercise_name ?? 'Exercice'
                    const meta = blockExerciseMetaLine(be, unitById)
                    const media = mediaFor(
                      be.demo_media_url,
                      be.exercise_library?.demo_media_path,
                    )
                    return (
                      <BlockExerciseTile
                        key={be.id}
                        name={name}
                        meta={meta}
                        notes={String(be.notes ?? '').trim() || null}
                        demoUrl={media.url}
                        demoPath={media.path}
                      />
                    )
                  })}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
