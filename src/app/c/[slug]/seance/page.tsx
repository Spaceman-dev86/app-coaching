import Link from 'next/link'
import { after } from 'next/server'

import { ClientPortalSoftEmpty } from '../../../../components/client-portal/ClientPortalSoftEmpty'
import { ClientPortalShell } from '../../../../components/client-portal/ClientPortalShell'
import { ClientProgramUpcomingList } from '../../../../components/client-portal/ClientProgramUpcomingList'
import { ClientProgramWeekBanner } from '../../../../components/client-portal/ClientProgramWeekBanner'
import {
  ClientSeanceTabs,
  type SeanceTabId,
} from '../../../../components/client-portal/ClientSeanceTabs'
import type { SessionListEntry } from '../../../../components/client-portal/ClientProgramSessionsList'
import { SoftIconDumbbell } from '../../../../components/design/clientPortalSoftIcons'
import { ClientDiyDraftCards } from '../../../../components/client-portal/ClientDiyDraftCards'
import { ClientExercisesHub } from '../../../../components/client-portal/ClientExercisesHub'
import { contrastBrandFg } from '../../../../lib/coach/clientBrandTheme'
import { portalShellProps, requireClientPortal } from '../../../../lib/client-portal/context'
import {
  isActivePlanStatus,
  pickActiveFitnessPlan,
  planProgramTitle,
  type ClientFitnessPlanRow,
} from '../../../../lib/client-portal/fitnessPlans'
import {
  reconcileCalendarPlanPasFait,
  weekPasFaitDeadlineIso,
} from '../../../../lib/client-portal/calendarPlanTiming'
import {
  buildSessionOutline,
  compareSessionListByDisplayDate,
  localTodayIso,
  orderedPlanSessions,
  planWeekOrderAtDate,
  runRealizationDateIso,
  sessionDateIsoForPlan,
  sessionListDisplayDateIso,
  sessionListSortDateIso,
} from '../../../../lib/client-portal/planSessions'
import { countDiySnapshotParts } from '../../../../lib/client-portal/diySessions'
import type { SessionRunSnapshot } from '../../../../lib/client-portal/sessionRuns'
import { chatDb } from '../../../../lib/chat/chat'
import {
  fetchProgramComposition,
  fetchProgramPreviewStructure,
  fetchProgramSchedule,
} from '../../../../lib/fetchProgramPreviewStructure'
import { createClient } from '../../../../lib/supabase/server'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }> | { slug: string }
  searchParams?:
    | Promise<{ error?: string; tab?: string; week?: string }>
    | { error?: string; tab?: string; week?: string }
}

function parseTab(raw: string | undefined): SeanceTabId {
  if (raw === 'mes' || raw === 'exercices') return raw
  return 'programme'
}

type ExerciseListRow = {
  id: string
  name: string
  muscle_group: string | null
  exercise_type: string | null
  demo_media_path: string | null
  status: string | null
  coach_id: string | null
  description: string | null
  video_url: string | null
  named_notes: unknown
}

export default async function ClientSeancePage({ params, searchParams }: Props) {
  const { slug } = await Promise.resolve(params)
  const q = await Promise.resolve(searchParams ?? {})
  const tab = parseTab(typeof q.tab === 'string' ? q.tab : undefined)

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const ctx = await requireClientPortal(supabase, slug, user?.id, { user })
  const brandFg = contrastBrandFg(ctx.primaryColor)

  const db = chatDb(supabase)
  const [fitnessPlansRes, enCoursRes, draftsRes, exercisesRes] = await Promise.all([
    supabase
      .from('client_fitness_plans')
      .select(
        'id, status, is_calendar, start_date, source_program_id, created_at, programs:source_program_id(id, title, description, is_calendar)'
      )
      .eq('client_id', ctx.client.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('session_runs')
      .select('id, title, source, source_session_id')
      .eq('client_id', ctx.client.id)
      .eq('style', 'en_cours')
      .is('deleted_at', null)
      .maybeSingle(),
    tab === 'mes'
      ? db
          .from('client_diy_sessions')
          .select('id, title, updated_at, snapshot')
          .eq('client_id', ctx.client.id)
          .is('deleted_at', null)
          .order('updated_at', { ascending: false })
          .limit(40)
      : Promise.resolve({ data: [] as Array<{
          id: string
          title: string
          updated_at: string
          snapshot: SessionRunSnapshot | null
        }> }),
    tab === 'exercices'
      ? supabase
          .from('exercise_library')
          .select(
            'id, name, muscle_group, exercise_type, demo_media_path, status, coach_id, description, video_url, named_notes',
          )
          .is('deleted_at', null)
          .or(`coach_id.is.null,coach_id.eq.${ctx.coachId}`)
          .order('name', { ascending: true })
          .limit(500)
      : Promise.resolve({ data: [] as ExerciseListRow[] }),
  ])

  const fitnessPlans = (fitnessPlansRes.data ?? []) as unknown as ClientFitnessPlanRow[]
  const activePlan = pickActiveFitnessPlan(fitnessPlans)
  const planStarted = isActivePlanStatus(activePlan?.status ?? '')
  const enCours = enCoursRes.data

  const programSchedule = activePlan?.source_program_id
    ? await fetchProgramSchedule(supabase, activePlan.source_program_id)
    : null

  if (
    activePlan &&
    planStarted &&
    activePlan.is_calendar &&
    activePlan.start_date &&
    activePlan.source_program_id &&
    programSchedule
  ) {
    const planForReconcile = {
      id: activePlan.id,
      client_id: ctx.client.id,
      coach_id: ctx.coachId,
      start_date: activePlan.start_date,
      is_calendar: true as const,
      source_program_id: activePlan.source_program_id,
      status: activePlan.status,
    }
    after(() => {
      void fetchProgramPreviewStructure(supabase, planForReconcile.source_program_id, {
        signMedia: false,
      })
        .then((structure) =>
          reconcileCalendarPlanPasFait(supabase, {
            plan: planForReconcile,
            structure,
          }),
        )
        .catch((err) => {
          console.error('[seance] reconcile pas_fait', err)
        })
    })
  }

  const programSessionIds = programSchedule?.sessions.map((s) => s.id) ?? []
  const { data: planRunsRaw } =
    programSessionIds.length > 0
      ? await supabase
          .from('session_runs')
          .select('id, style, source_session_id, plan_id, actual_date, finished_at, scheduled_date')
          .eq('client_id', ctx.client.id)
          .in('source_session_id', programSessionIds)
          .is('deleted_at', null)
          .limit(200)
      : {
          data: [] as Array<{
            id: string
            style: string
            source_session_id: string | null
            plan_id: string | null
            actual_date: string | null
            finished_at: string | null
            scheduled_date: string | null
          }>,
        }

  const planRuns = (planRunsRaw ?? []) as Array<{
    id: string
    style: string
    source_session_id: string | null
    plan_id: string | null
    actual_date: string | null
    finished_at: string | null
    scheduled_date: string | null
  }>

  const drafts = (draftsRes.data ?? []) as Array<{
    id: string
    title: string
    updated_at: string
    snapshot: SessionRunSnapshot | null
  }>

  const exercises = ((exercisesRes.data ?? []) as ExerciseListRow[]).filter(
    (ex) => !ex.status || ex.status === 'published',
  )

  const resumeHref = enCours
    ? enCours.source === 'libre' || !enCours.source_session_id
      ? `/c/${ctx.slug}/seance/run/${enCours.id}`
      : `/c/${ctx.slug}/programme/seance/${enCours.source_session_id}?run=${enCours.id}`
    : null

  const programTitle = activePlan ? planProgramTitle(activePlan) : null

  const runBySession = new Map<string, (typeof planRuns)[number]>()
  for (const run of planRuns) {
    if (!run.source_session_id) continue
    const prev = runBySession.get(run.source_session_id)
    if (!prev || run.style === 'en_cours') runBySession.set(run.source_session_id, run)
  }

  const weekGroups: Array<{
    week: NonNullable<typeof programSchedule>['weeks'][number]
    entries: SessionListEntry[]
  }> = []

  const todayIso = localTodayIso()
  const pasFaitWeekIds = new Set<string>()
  if (activePlan?.is_calendar && activePlan.start_date && programSchedule) {
    const sessionsByWeek = new Map<string, typeof programSchedule.sessions>()
    for (const session of programSchedule.sessions) {
      const list = sessionsByWeek.get(session.week_id) ?? []
      list.push(session)
      sessionsByWeek.set(session.week_id, list)
    }
    for (const week of programSchedule.weeks) {
      const deadline = weekPasFaitDeadlineIso({
        startDate: activePlan.start_date,
        weekOrder: week.week_order ?? 0,
        sessions: sessionsByWeek.get(week.id) ?? [],
      })
      if (deadline && todayIso > deadline) pasFaitWeekIds.add(week.id)
    }
  }

  const weekParam = typeof q.week === 'string' ? q.week : undefined
  const scheduleWeekIds = new Set(programSchedule?.weeks.map((w) => w.id) ?? [])
  let selectedWeekId = weekParam && scheduleWeekIds.has(weekParam) ? weekParam : null

  if (!selectedWeekId && activePlan && programSchedule?.weeks.length) {
    if (activePlan.start_date && activePlan.is_calendar) {
      const maxWeek = Math.max(...programSchedule.weeks.map((w) => w.week_order ?? 0), 0)
      const order = planWeekOrderAtDate(activePlan.start_date, todayIso, maxWeek)
      selectedWeekId =
        programSchedule.weeks.find((w) => (w.week_order ?? 0) === order)?.id ?? null
    }
    if (!selectedWeekId) {
      const orderedForPick = orderedPlanSessions(programSchedule.weeks, programSchedule.sessions)
      const withOpen = orderedForPick.find(({ session }) => {
        const run = runBySession.get(session.id)
        if (!run) return true
        return run.style === 'en_cours' || run.style === 'pas_fait'
      })
      selectedWeekId = withOpen?.week.id ?? programSchedule.weeks[0]?.id ?? null
    }
  }

  const selectedSessionIds =
    programSchedule?.sessions.filter((s) => s.week_id === selectedWeekId).map((s) => s.id) ?? []
  const composition =
    tab === 'programme' && selectedSessionIds.length
      ? await fetchProgramComposition(supabase, selectedSessionIds, {
          signMedia: false,
          hydrateLibrary: false,
        })
      : null

  if (activePlan && programSchedule) {
    const ordered = orderedPlanSessions(programSchedule.weeks, programSchedule.sessions)
    const byWeek = new Map<string, SessionListEntry[]>()
    const weekById = new Map(programSchedule.weeks.map((w) => [w.id, w]))

    for (const { session, week } of ordered) {
      const run = runBySession.get(session.id) ?? null
      const status: SessionListEntry['status'] =
        run?.style === 'en_cours'
          ? 'en_cours'
          : run?.style === 'pas_fait'
            ? 'pas_fait'
            : run
              ? 'done'
              : pasFaitWeekIds.has(week.id)
                ? 'pas_fait'
                : 'todo'

      const plannedIso = sessionDateIsoForPlan({
        startDate: activePlan.start_date,
        isCalendar: activePlan.is_calendar,
        weekOrder: week.week_order ?? 0,
        sessionOrder: session.session_order ?? 0,
      })
      const realizedIso = runRealizationDateIso(run)
      const dateIso = sessionListDisplayDateIso({
        status,
        plannedIso,
        realizedIso,
      })
      const sortIso = sessionListSortDateIso({
        status,
        plannedIso,
        realizedIso,
      })

      const entry: SessionListEntry = {
        session,
        outline:
          composition && week.id === selectedWeekId
            ? buildSessionOutline(session.id, composition)
            : [],
        status,
        runId: run?.style === 'en_cours' ? run.id : null,
        dateIso,
        sortIso,
      }

      const list = byWeek.get(week.id) ?? []
      list.push(entry)
      byWeek.set(week.id, list)
    }

    const sortedWeeks = programSchedule.weeks
      .slice()
      .sort((a, b) => (a.week_order ?? 0) - (b.week_order ?? 0))

    for (const week of sortedWeeks) {
      const entries = (byWeek.get(week.id) ?? []).slice().sort((a, b) =>
        compareSessionListByDisplayDate(
          {
            displayIso: a.sortIso ?? a.dateIso,
            sessionOrder: a.session.session_order ?? 0,
          },
          {
            displayIso: b.sortIso ?? b.dateIso,
            sessionOrder: b.session.session_order ?? 0,
          },
        ),
      )
      weekGroups.push({
        week: weekById.get(week.id) ?? week,
        entries,
      })
    }
  }

  const selectedGroup =
    weekGroups.find((g) => g.week.id === selectedWeekId) ?? weekGroups[0] ?? null
  const selectedWeekLabel = selectedGroup
    ? selectedGroup.week.title?.trim() ||
      `Semaine ${(selectedGroup.week.week_order ?? 0) + 1}`
    : ''

  const subtitle =
    tab === 'programme'
      ? 'Séances coach à venir'
      : tab === 'mes'
        ? 'Tes séances à refaire ou modifier'
        : 'Les exos personnalisés de ton coach'

  return (
    <ClientPortalShell {...portalShellProps(ctx)}>
      <div className="grid gap-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold" style={{ color: ctx.primaryColor }}>
              Séance
            </h1>
            <p className="mt-1 text-sm text-[color:var(--muted)]">{subtitle}</p>
          </div>
          <Link
            href={`/c/${ctx.slug}/seance/new`}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl font-bold shadow-da-sm on-brand"
            style={{ backgroundColor: ctx.primaryColor, color: brandFg }}
            aria-label="Créer une séance"
            title="Créer une séance"
          >
            +
          </Link>
        </div>

        {q.error ? (
          <div className="rounded-xl border border-red-200/40 bg-red-950/40 px-4 py-3 text-sm text-red-100">
            {q.error}
          </div>
        ) : null}

        {enCours && resumeHref ? (
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
            <div className="flex items-start gap-3">
              <SoftIconDumbbell size={30} />
              <div className="min-w-0 flex-1">
                <h2 className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                  Séance en cours
                </h2>
                <p className="mt-1 font-semibold text-[color:var(--fg)]">
                  {enCours.title?.trim() || 'Séance'}
                  {enCours.source === 'libre' ? (
                    <span style={{ color: ctx.primaryColor }}> · libre</span>
                  ) : null}
                </p>
                <Link
                  href={resumeHref}
                  className="mt-2 inline-block text-sm font-bold"
                  style={{ color: ctx.primaryColor }}
                >
                  Reprendre →
                </Link>
              </div>
            </div>
          </section>
        ) : null}

        <ClientSeanceTabs
          slug={ctx.slug}
          primaryColor={ctx.primaryColor}
          brandFg={brandFg}
          active={tab}
        />

        {tab === 'programme' ? (
          activePlan && programSchedule ? (
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
              <div className="flex items-center gap-3">
                <SoftIconDumbbell size={28} className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                    Programme
                  </p>
                  <h2
                    className="truncate text-lg font-extrabold leading-tight"
                    style={{ color: ctx.primaryColor }}
                  >
                    {programTitle}
                  </h2>
                </div>
              </div>

              {!planStarted ? (
                <p className="mt-3 text-sm text-[color:var(--muted)]">
                  <Link
                    href={`/c/${ctx.slug}/home`}
                    className="font-semibold underline"
                    style={{ color: ctx.primaryColor }}
                  >
                    Démarre le plan
                  </Link>{' '}
                  depuis l’accueil pour ouvrir les séances.
                </p>
              ) : null}

              <ClientProgramWeekBanner
                slug={ctx.slug}
                primaryColor={ctx.primaryColor}
                weeks={weekGroups.map((g) => g.week)}
                selectedWeekId={selectedGroup?.week.id ?? ''}
              />

              {selectedGroup ? (
                <ClientProgramUpcomingList
                  key={selectedGroup.week.id}
                  slug={ctx.slug}
                  primaryColor={ctx.primaryColor}
                  weekLabel={selectedWeekLabel}
                  entries={selectedGroup.entries}
                  planStarted={planStarted}
                />
              ) : (
                <p className="mt-3 text-sm text-[color:var(--muted)]">
                  Aucune séance sur ce programme.
                </p>
              )}
            </section>
          ) : (
            <ClientPortalSoftEmpty Icon={SoftIconDumbbell}>
              Aucun programme actif. Crée une séance avec +.
            </ClientPortalSoftEmpty>
          )
        ) : null}

        {tab === 'mes' ? (
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
            {drafts.length ? (
              <ClientDiyDraftCards
                slug={ctx.slug}
                primaryColor={ctx.primaryColor}
                drafts={drafts.map((d) => {
                  const parts = countDiySnapshotParts(d.snapshot)
                  const bits: string[] = []
                  if (parts.blocks)
                    bits.push(`${parts.blocks} bloc${parts.blocks !== 1 ? 's' : ''}`)
                  if (parts.exercises)
                    bits.push(`${parts.exercises} exo${parts.exercises !== 1 ? 's' : ''}`)
                  const meta = [
                    bits.join(' · ') || null,
                    d.updated_at
                      ? new Date(d.updated_at).toLocaleDateString('fr-FR')
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')
                  return {
                    id: d.id,
                    title: d.title?.trim() || 'Séance libre',
                    meta,
                  }
                })}
              />
            ) : (
              <ClientPortalSoftEmpty Icon={SoftIconDumbbell} className="py-6">
                Pas encore de séance. Appuie sur + pour en créer une — tu pourras la refaire
                après. Les séances jouées sont dans Historique.
              </ClientPortalSoftEmpty>
            )}
          </section>
        ) : null}

        {tab === 'exercices' ? (
          <ClientExercisesHub
            exercises={exercises.map((ex) => ({
              id: ex.id,
              name: ex.name,
              muscle_group: ex.muscle_group,
              exercise_type: ex.exercise_type,
              demo_media_path: ex.demo_media_path,
              coach_id: ex.coach_id,
              description: ex.description,
              video_url: ex.video_url,
              named_notes: Array.isArray(ex.named_notes)
                ? (ex.named_notes as { title: string; body: string }[])
                : null,
            }))}
            primaryColor={ctx.primaryColor}
          />
        ) : null}
      </div>
    </ClientPortalShell>
  )
}
