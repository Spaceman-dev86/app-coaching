import Link from 'next/link'

import {
  DemandRealizedStack,
  LevelDot,
} from '@/src/components/sessions/DemandRealizedStack'
import {
  blockFingerprint,
  encodeItemId,
  exerciseTargetId,
} from '@/src/lib/client-portal/historyLand'
import type {
  SessionRunRealized,
  SessionRunSnapshot,
} from '@/src/lib/client-portal/sessionRuns'
import {
  buildRunCompositionItems,
  type RunCompositionBlockView,
  type RunCompositionExerciseView,
} from '@/src/lib/sessions/runCompositionView'

function ExerciseCard({
  item,
  slug,
}: {
  item: RunCompositionExerciseView
  slug: string
}) {
  const targetId = exerciseTargetId(item.exerciseId, item.id)
  const href = `/c/${slug}/historique/${encodeItemId('exercise', targetId)}`

  return (
    <li className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 shadow-da-sm">
      <div className="flex items-center justify-between gap-2">
        <Link
          href={href}
          className="min-w-0 truncate text-sm font-bold text-[color:var(--brand)]"
        >
          {item.name}
        </Link>
        <LevelDot level={item.realized.level} />
      </div>
      <DemandRealizedStack demand={item.demand} realized={item.realized} />
    </li>
  )
}

function BlockCard({
  item,
  slug,
  blockResultPreview,
}: {
  item: RunCompositionBlockView
  slug: string
  blockResultPreview: string | null
}) {
  const href = `/c/${slug}/historique/${encodeItemId(
    'block',
    blockFingerprint(item.title, item.type),
  )}`

  return (
    <li className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 shadow-da-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href={href} className="text-sm font-bold text-[color:var(--brand)]">
          {item.title}
          {item.type ? (
            <span className="ml-2 text-[11px] font-semibold text-[color:var(--muted)]">
              {item.type}
            </span>
          ) : null}
        </Link>
        <LevelDot level={item.level} />
      </div>
      {item.coachNotes ? (
        <p className="mt-1 text-[11px] text-[color:var(--muted)]">{item.coachNotes}</p>
      ) : null}
      {blockResultPreview ? (
        <p className="mt-1 text-xs font-semibold text-[color:var(--fg)]">
          Résultat : {blockResultPreview}
        </p>
      ) : null}
      <ul className="mt-1">
        {item.exercises.map((ex) => (
          <li key={ex.id} className="border-t border-[var(--border)] py-2 first:border-t-0">
            <div className="flex items-center justify-between gap-2">
              <p className="min-w-0 truncate text-sm font-bold text-[color:var(--brand)]">
                {ex.name}
              </p>
              <LevelDot level={ex.realized.level} />
            </div>
            <DemandRealizedStack demand={ex.demand} realized={ex.realized} />
          </li>
        ))}
      </ul>
      {item.blockNote ? (
        <p className="mt-2 text-[11px] italic text-[color:var(--muted)]">{item.blockNote}</p>
      ) : null}
    </li>
  )
}

export function ClientRunHistoryDetail({
  snapshot,
  realized,
  slug,
}: {
  snapshot: SessionRunSnapshot | null
  realized: SessionRunRealized | null
  slug?: string
  /** Conservé pour compat — tokens `--brand` déjà posés sur le shell. */
  primaryColor?: string
}) {
  const portalSlug = slug ?? ''
  const items = buildRunCompositionItems(snapshot, realized, { isFuture: false })

  if (!items.length) {
    return (
      <p className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[color:var(--muted)]">
        Pas de snapshot pour cette séance (run ancienne ou vide).
      </p>
    )
  }

  return (
    <ul className="grid gap-3">
      {items.map((item) => {
        if (item.kind === 'exercise') {
          return <ExerciseCard key={item.id} item={item} slug={portalSlug} />
        }
        const saved = (realized?.block_results ?? []).find((r) => r.block_id === item.id)
        const blockResultPreview =
          saved?.value && String(saved.unit_key ?? '').toLowerCase() !== 'completed'
            ? saved.value
            : null
        return (
          <BlockCard
            key={item.id}
            item={item}
            slug={portalSlug}
            blockResultPreview={blockResultPreview}
          />
        )
      })}
    </ul>
  )
}
