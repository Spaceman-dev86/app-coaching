'use client'

import { parseTimerConfig, summarizeTimerConfig } from '../../lib/blocks/timerConfig'
import { buildPreviewExerciseMetaLine } from '../../lib/previewExerciseMeta'
import type {
  SessionRunSnapshot,
  SnapshotBlock,
  SnapshotExercise,
} from '../../lib/client-portal/sessionRuns'
import { ExerciseDemoThumb } from '../exercises/ExerciseDemoThumb'
import { SoftIconDumbbell } from '../design/clientPortalSoftIcons'
import { ClientPortalSoftEmpty } from './ClientPortalSoftEmpty'

type Props = {
  snapshot: SessionRunSnapshot
  primaryColor: string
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
        {notes ? <p className="mt-1 text-xs text-[color:var(--muted)]">{notes}</p> : null}
      </div>
    </li>
  )
}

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

function exerciseMeta(ex: SnapshotExercise): string {
  if (ex.rx_lines?.length) return ex.rx_lines.join(' · ')
  return buildPreviewExerciseMetaLine({
    sets: ex.sets,
    reps: ex.reps,
    restTime: ex.rest_time,
    rpe: ex.rpe,
    tempo: ex.tempo,
    load: ex.load,
  })
}

function blockExMeta(ex: SnapshotBlock['exercises'][number]): string {
  if (ex.rx_lines?.length) return ex.rx_lines.join(' · ')
  return buildPreviewExerciseMetaLine({
    sets: ex.sets,
    reps: ex.reps,
    restSeconds: ex.rest_seconds,
    loadText: ex.load_text,
  })
}

/** Aperçu composition — même DA que la fiche séance coach. */
export function ClientSnapshotPreview({ snapshot, primaryColor }: Props) {
  const items = snapshot.items ?? []

  if (!items.length) {
    return (
      <ClientPortalSoftEmpty Icon={SoftIconDumbbell}>
        Aucun exercice dans cette séance.
      </ClientPortalSoftEmpty>
    )
  }

  return (
    <div className="grid gap-3">
      <p className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
        Composition
      </p>
      <ul className="grid gap-3">
        {items.map((item) => {
          if (item.kind === 'exercise') {
            return (
              <li
                key={item.id}
                className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-da-sm"
              >
                <ul>
                  <ExerciseRow
                    name={item.name?.trim() || 'Exercice'}
                    meta={exerciseMeta(item)}
                    notes={String(item.notes ?? '').trim() || null}
                    demoUrl={item.demo_media_url ?? null}
                    demoPath={item.demo_media_path ?? item.demo_media_url ?? null}
                  />
                </ul>
              </li>
            )
          }

          const title = String(item.title ?? '').trim() || 'Bloc'
          const blockNotes = String(item.notes ?? '').trim()
          const timerLabel = summarizeTimerConfig(parseTimerConfig(item.timer_note))
          const showTimer = Boolean(parseTimerConfig(item.timer_note))

          return (
            <li
              key={item.id}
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
                {showTimer ? (
                  <p className="mt-1 text-[11px] text-[color:var(--muted)]">{timerLabel}</p>
                ) : null}
                {blockNotes ? (
                  <p className="mt-1 text-xs text-[color:var(--muted)]">{blockNotes}</p>
                ) : null}
              </div>
              {!item.exercises?.length ? (
                <p className="px-3.5 py-3 text-xs text-[color:var(--muted)]">
                  Aucun exercice dans ce bloc.
                </p>
              ) : (
                <ul className="grid grid-cols-2 gap-2 p-2.5">
                  {item.exercises.map((ex) => (
                    <BlockExerciseTile
                      key={ex.id}
                      name={ex.name?.trim() || 'Exercice'}
                      meta={blockExMeta(ex)}
                      notes={String(ex.notes ?? '').trim() || null}
                      demoUrl={ex.demo_media_url ?? null}
                      demoPath={ex.demo_media_path ?? ex.demo_media_url ?? null}
                    />
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
