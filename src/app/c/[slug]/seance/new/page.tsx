import Link from 'next/link'

import {
  ClientDiySessionEditor,
  type BlockPickRow,
  type LibraryPickRow,
} from '../../../../../components/client-portal/ClientDiySessionEditor'
import { ClientPortalShell } from '../../../../../components/client-portal/ClientPortalShell'
import { portalShellProps, requireClientPortal } from '../../../../../lib/client-portal/context'
import {
  composerItemsFromSnapshot,
  shortLabelForUnit,
  type DiyComposerItem,
  type DiyUnitOption,
} from '../../../../../lib/client-portal/diySessions'
import type { SessionRunSnapshot } from '../../../../../lib/client-portal/sessionRuns'
import { chatDb } from '../../../../../lib/chat/chat'
import { asRx, mapFlatRx } from '../../../../../lib/sessions/materializeProgramSessionSlots'
import { createClient } from '../../../../../lib/supabase/server'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }> | { slug: string }
  searchParams?:
    | Promise<{ error?: string; draft?: string }>
    | { error?: string; draft?: string }
}

export default async function ClientSeanceNewPage({ params, searchParams }: Props) {
  const { slug } = await Promise.resolve(params)
  const q = await Promise.resolve(searchParams ?? {})
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const ctx = await requireClientPortal(supabase, slug, user?.id)

  const [{ data: libraryRaw }, { data: unitsRaw }, { data: blocksRaw }] = await Promise.all([
    supabase
      .from('exercise_library')
      .select(
        'id, name, muscle_group, coach_id, demo_media_path, tracks_external_load, status, description, video_url, named_notes',
      )
      .is('deleted_at', null)
      .or(`coach_id.is.null,coach_id.eq.${ctx.coachId}`)
      .order('name', { ascending: true })
      .limit(300),
    supabase
      .from('units')
      .select('id, key, label, short_label, coach_id')
      .is('deleted_at', null)
      .or(`coach_id.is.null,coach_id.eq.${ctx.coachId}`)
      .order('label', { ascending: true }),
    supabase
      .from('block_library')
      .select(
        'id, name, notes, timer_note, coach_id, status, hub_visible, block_library_exercises(id, position, exercise_id, prescriptions, exercise_library(id, name, demo_media_path, tracks_external_load))',
      )
      .is('deleted_at', null)
      .eq('status', 'published')
      .or(`coach_id.is.null,coach_id.eq.${ctx.coachId}`)
      .order('name', { ascending: true })
      .limit(120),
  ])

  const library: LibraryPickRow[] = ((libraryRaw ?? []) as Array<{
    id: string
    name: string
    muscle_group: string | null
    coach_id: string | null
    demo_media_path: string | null
    tracks_external_load?: boolean | null
    status: string | null
    description: string | null
    video_url: string | null
    named_notes: unknown
  }>)
    .filter((ex) => !ex.status || ex.status === 'published')
    .map((ex) => ({
      id: ex.id,
      name: ex.name,
      muscle_group: ex.muscle_group,
      coach_id: ex.coach_id,
      demo_media_path: ex.demo_media_path,
      tracks_external_load: Boolean(ex.tracks_external_load),
      description: ex.description,
      video_url: ex.video_url,
      named_notes: Array.isArray(ex.named_notes)
        ? (ex.named_notes as { title: string; body: string }[])
        : null,
    }))

  const units: DiyUnitOption[] = ((unitsRaw ?? []) as Array<{
    id: string
    key: string
    label: string
    short_label: string | null
    coach_id: string | null
  }>).map((u) => ({
    id: u.id,
    key: u.key,
    label: u.label,
    shortLabel: shortLabelForUnit(u),
    coachId: u.coach_id,
  }))

  const unitKeyById = new Map(units.map((u) => [u.id, u.key]))

  type BleRow = {
    id: string
    position: number
    exercise_id: string
    prescriptions: unknown
    exercise_library?:
      | {
          id: string
          name: string | null
          demo_media_path: string | null
          tracks_external_load?: boolean | null
        }
      | {
          id: string
          name: string | null
          demo_media_path: string | null
          tracks_external_load?: boolean | null
        }[]
      | null
  }

  const blocks: BlockPickRow[] = ((blocksRaw ?? []) as Array<{
    id: string
    name: string
    notes: string | null
    timer_note: string | null
    coach_id: string | null
    status: string | null
    hub_visible?: boolean | null
    block_library_exercises?: BleRow[] | null
  }>)
    .filter((b) => b.hub_visible !== false)
    .map((b) => {
      const linked = (b.block_library_exercises ?? [])
        .slice()
        .sort((a, c) => (a.position ?? 0) - (c.position ?? 0))
      return {
        id: b.id,
        name: b.name,
        notes: b.notes,
        timerNote: b.timer_note,
        coach_id: b.coach_id,
        exercises: linked.map((ble) => {
          const join = Array.isArray(ble.exercise_library)
            ? ble.exercise_library[0]
            : ble.exercise_library
          const flat = mapFlatRx(asRx(ble.prescriptions), unitKeyById)
          const byKey: Record<string, string> = {}
          for (const p of asRx(ble.prescriptions)) {
            const key = unitKeyById.get(String(p.unit_id ?? ''))
            if (!key) continue
            const val = String(p.value ?? '').trim()
            if (val) byKey[key] = val
          }
          return {
            exerciseId: ble.exercise_id ?? join?.id ?? null,
            name: join?.name?.trim() || 'Exercice',
            sets: flat.sets != null ? String(flat.sets) : null,
            reps: flat.reps ?? byKey.reps ?? null,
            restSeconds: flat.rest_time ?? null,
            load: flat.load ?? byKey.load_kg ?? null,
            notes: flat.notes,
            cal: byKey.cal ?? null,
            demoMediaPath: join?.demo_media_path ?? null,
            tracksExternalLoad: Boolean(join?.tracks_external_load),
          }
        }),
      }
    })
    .filter((b) => b.exercises.length > 0)

  let draftId: string | null = q.draft?.trim() || null
  let initialTitle = ''
  let initialItems: DiyComposerItem[] = []

  if (draftId) {
    const db = chatDb(supabase)
    const { data: draft } = await db
      .from('client_diy_sessions')
      .select('id, title, snapshot')
      .eq('id', draftId)
      .eq('client_id', ctx.client.id)
      .is('deleted_at', null)
      .maybeSingle()
    if (draft) {
      initialTitle = draft.title ?? ''
      initialItems = composerItemsFromSnapshot(draft.snapshot as SessionRunSnapshot)
    } else {
      draftId = null
    }
  }

  return (
    <ClientPortalShell {...portalShellProps(ctx)}>
      <div className="mb-3">
        <Link
          href={`/c/${ctx.slug}/seance?tab=mes`}
          className="w-fit text-xs font-bold text-[color:var(--muted)] hover:text-[color:var(--fg)]"
        >
          ← Mes séances
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold" style={{ color: ctx.primaryColor }}>
          {draftId ? 'Modifier la séance' : 'Nouvelle séance'}
        </h1>
        <p className="mt-1 text-sm text-[color:var(--muted)]">
          Compose ta séance · enregistrée dans Mes séances
        </p>
      </div>

      <ClientDiySessionEditor
        slug={ctx.slug}
        primaryColor={ctx.primaryColor}
        library={library}
        blocks={blocks}
        units={units}
        draftId={draftId}
        initialTitle={initialTitle}
        initialItems={initialItems}
        error={q.error ?? null}
      />
    </ClientPortalShell>
  )
}
