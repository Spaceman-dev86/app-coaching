import Link from 'next/link'
import { after } from 'next/server'

import { ClientFitnessPlansSection } from '../../../../components/client-portal/ClientFitnessPlansSection'
import { ClientHomeBookPlansToggle } from '../../../../components/client-portal/ClientHomeBookPlansToggle'
import { ClientHomeFocusSessionCard } from '../../../../components/client-portal/ClientHomeFocusSessionCard'
import { ClientHomeWeekCalendar } from '../../../../components/client-portal/ClientHomeWeekCalendar'
import { ClientNutritionPlansSection } from '../../../../components/client-portal/ClientNutritionPlansSection'
import { ClientPortalSoftLocked } from '../../../../components/client-portal/ClientPortalSoftEmpty'
import { ClientPortalShell } from '../../../../components/client-portal/ClientPortalShell'
import { ClientSessionReceiptOverlay } from '../../../../components/client-portal/ClientSessionReceiptOverlay'
import { loadSessionReceiptPayload } from '../../../../lib/client-portal/loadSessionReceipt'
import {
  formatRdvWhen,
  listClientEvents,
  rdvDateIso,
} from '../../../../lib/calendar/rdv'
import { hasPortalModule, portalShellProps, requireClientPortal } from '../../../../lib/client-portal/context'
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
  localTodayIso,
  orderedPlanSessions,
  pickHomeFocusSession,
  planWeekOrderAtDate,
  sessionDateIsoForPlan,
} from '../../../../lib/client-portal/planSessions'
import { type SessionRunRow, type SessionRunStyle } from '../../../../lib/client-portal/sessionRuns'
import {
  addDays,
  startOfWeekMonday,
  toIsoDate,
  type CalendarSessionDot,
} from '../../../../lib/client-portal/weekCalendar'
import {
  fetchProgramComposition,
  fetchProgramPreviewStructure,
  fetchProgramSchedule,
} from '../../../../lib/fetchProgramPreviewStructure'
import {
  dateIsoForPlanDay,
  listClientNutritionPlans,
  loadDayLogs,
  mealDisplayTitle,
  pickActiveNutritionPlan,
} from '../../../../lib/nutrition/plans'
import { createClient } from '../../../../lib/supabase/server'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }> | { slug: string }
  searchParams?:
    | Promise<{
        plan_error?: string
        plan_started?: string
        book?: string
        nut_error?: string
        nut_started?: string
        module?: string
        recu?: string
      }>
    | {
        plan_error?: string
        plan_started?: string
        book?: string
        nut_error?: string
        nut_started?: string
        module?: string
        recu?: string
      }
}

export default async function ClientHomePage({ params, searchParams }: Props) {
  const { slug } = await Promise.resolve(params)
  const q = await Promise.resolve(searchParams ?? {})
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const ctx = await requireClientPortal(supabase, slug, user?.id, { user })

  const displayEmail = user?.email ?? ctx.client.email
  const returnTo = `/c/${ctx.slug}/home`

  const { data: profileRow } = user?.id
    ? await supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle()
    : { data: null }

  if (user?.id && !ctx.client.first_name?.trim() && profileRow?.full_name?.trim()) {
    const parts = profileRow.full_name.trim().split(/\s+/)
    const fn = parts[0] ?? null
    const ln = parts.slice(1).join(' ') || null
    if (fn) {
      await supabase
        .from('clients')
        .update({
          first_name: fn,
          last_name: ln ?? ctx.client.last_name,
          updated_at: new Date().toISOString(),
        })
        .eq('id', ctx.client.id)
      ctx.client.first_name = fn
      if (ln) ctx.client.last_name = ln
    }
  }

  const [fitnessPlansRes, runsRes, nutritionPlansResult, rdvResult] = await Promise.all([
    supabase
      .from('client_fitness_plans')
      .select(
        'id, status, is_calendar, start_date, source_program_id, created_at, programs:source_program_id(id, title, description, is_calendar)'
      )
      .eq('client_id', ctx.client.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('session_runs')
      .select(
        'id, title, style, source_session_id, scheduled_date, actual_date, started_at, finished_at, source, plan_id'
      )
      .eq('client_id', ctx.client.id)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(100),
    listClientNutritionPlans(supabase, ctx.client.id).catch(
      () => [] as Awaited<ReturnType<typeof listClientNutritionPlans>>,
    ),
    listClientEvents(supabase, ctx.client.id)
      .then((events) => ({ events, error: null as string | null }))
      .catch((e: unknown) => ({
        events: [] as Awaited<ReturnType<typeof listClientEvents>>,
        error: e instanceof Error ? e.message : 'Erreur RDV',
      })),
  ])

  const fitnessPlans = (fitnessPlansRes.data ?? []) as unknown as ClientFitnessPlanRow[]
  const activePlan = pickActiveFitnessPlan(fitnessPlans)
  const planStarted = isActivePlanStatus(activePlan?.status ?? '')
  const runs = (runsRes.data ?? []) as unknown as SessionRunRow[]
  const nutritionPlans = nutritionPlansResult
  const rdvEvents = rdvResult.events
  const rdvLoadError = rdvResult.error

  const programSchedule =
    activePlan?.source_program_id && planStarted && hasPortalModule(ctx, 'fitness')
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
          console.error('[home] reconcile pas_fait', err)
        })
    })
  }

  const weekLabelBySessionId = new Map<string, string>()
  const pasFaitWeekIds = new Set<string>()
  if (programSchedule) {
    const weekById = new Map(programSchedule.weeks.map((w) => [w.id, w]))
    for (const session of programSchedule.sessions) {
      const week = weekById.get(session.week_id)
      if (!week) continue
      weekLabelBySessionId.set(
        session.id,
        week.title?.trim() || `Semaine ${(week.week_order ?? 0) + 1}`,
      )
    }
    if (activePlan?.is_calendar && activePlan.start_date) {
      const todayIso = localTodayIso()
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
  }

  const weekStart = startOfWeekMonday(new Date())
  const visibleFrom = toIsoDate(weekStart)
  const visibleTo = toIsoDate(addDays(weekStart, 6))
  const outlineIds = new Set<string>()
  if (programSchedule && activePlan?.start_date && activePlan.is_calendar) {
    for (const { session, week } of orderedPlanSessions(
      programSchedule.weeks,
      programSchedule.sessions,
    )) {
      const dateIso = sessionDateIsoForPlan({
        startDate: activePlan.start_date,
        isCalendar: true,
        weekOrder: week.week_order ?? 0,
        sessionOrder: session.session_order ?? 0,
      })
      if (dateIso && dateIso >= visibleFrom && dateIso <= visibleTo) outlineIds.add(session.id)
    }
  }
  for (const run of runs) {
    const dateIso =
      run.style === 'pas_fait'
        ? run.scheduled_date || run.actual_date
        : run.actual_date || run.scheduled_date
    if (!run.source_session_id || !dateIso) continue
    if (dateIso >= visibleFrom && dateIso <= visibleTo) outlineIds.add(run.source_session_id)
  }

  let homeFocusSlots: ReturnType<typeof pickHomeFocusSession> = null
  if (activePlan && planStarted && programSchedule && !activePlan.is_calendar) {
    homeFocusSlots = pickHomeFocusSession({
      weeks: programSchedule.weeks,
      sessions: programSchedule.sessions,
      structure: {
        sessionItems: [],
        sessionBlocks: [],
        programExercises: [],
        blockExercises: [],
        units: [],
      },
      startDate: activePlan.start_date,
      isCalendar: false,
      planId: activePlan.id,
      runs: runs.map((r) => ({
        id: r.id,
        style: r.style,
        source_session_id: r.source_session_id,
        plan_id: r.plan_id,
      })),
    })
    if (homeFocusSlots) outlineIds.add(homeFocusSlots.session.id)
  }

  const activeNutPlan = pickActiveNutritionPlan(nutritionPlans)
  const nutLogRange =
    activeNutPlan?.start_date && activeNutPlan.snapshot
      ? {
          fromIso: dateIsoForPlanDay(activeNutPlan.start_date, 0, 0),
          toIso: dateIsoForPlanDay(
            activeNutPlan.start_date,
            6,
            Math.max(0, (activeNutPlan.snapshot.weeks.length || 1) - 1),
          ),
        }
      : null

  const [composition, nutLogs, receiptPayload] = await Promise.all([
    outlineIds.size
      ? fetchProgramComposition(supabase, [...outlineIds], {
          signMedia: false,
          hydrateLibrary: false,
        })
      : Promise.resolve(null),
    nutLogRange && activeNutPlan
      ? loadDayLogs(supabase, activeNutPlan.id, nutLogRange.fromIso, nutLogRange.toIso).catch(
          () => [] as Awaited<ReturnType<typeof loadDayLogs>>,
        )
      : Promise.resolve([] as Awaited<ReturnType<typeof loadDayLogs>>),
    q.recu ? loadSessionReceiptPayload(supabase, ctx, q.recu) : Promise.resolve(null),
  ])

  if (homeFocusSlots && composition) {
    homeFocusSlots = {
      ...homeFocusSlots,
      outline: buildSessionOutline(homeFocusSlots.session.id, composition),
    }
  }

  function sessionMetaFor(sessionId: string | null | undefined) {
    if (!sessionId) return undefined
    return {
      outline: composition ? buildSessionOutline(sessionId, composition) : [],
      weekLabel: weekLabelBySessionId.get(sessionId) ?? null,
    }
  }

  const sessionDots = runs
    .map((run): CalendarSessionDot | null => {
      // pas_fait reste sur le jour programmé (scheduled), pas le jour d’action
      const dateIso =
        run.style === 'pas_fait'
          ? run.scheduled_date || run.actual_date
          : run.actual_date || run.scheduled_date
      if (!dateIso) return null
      const href = run.source_session_id
        ? `/c/${ctx.slug}/programme/seance/${run.source_session_id}${
            run.style === 'en_cours' ? `?run=${run.id}` : ''
          }`
        : `/c/${ctx.slug}/seance`
      return {
        id: run.id,
        title: run.title?.trim() || 'Séance',
        style: run.style as SessionRunStyle,
        href,
        dateIso,
        kind: 'session',
        outlineSessionId: run.source_session_id,
        sessionMeta: sessionMetaFor(run.source_session_id),
      }
    })
    .filter((d): d is CalendarSessionDot => Boolean(d))

  const dots: CalendarSessionDot[] = [...sessionDots]

  if (programSchedule && activePlan?.start_date && activePlan.is_calendar) {
    const coveredSessionIds = new Set(
      runs
        .filter((r) => r.source_session_id && (r.actual_date || r.scheduled_date))
        .map((r) => r.source_session_id as string),
    )
    for (const { session, week } of orderedPlanSessions(
      programSchedule.weeks,
      programSchedule.sessions,
    )) {
      if (coveredSessionIds.has(session.id)) continue
      const dateIso = sessionDateIsoForPlan({
        startDate: activePlan.start_date,
        isCalendar: true,
        weekOrder: week.week_order ?? 0,
        sessionOrder: session.session_order ?? 0,
      })
      if (!dateIso) continue
      dots.push({
        id: `planned-${session.id}`,
        title: session.title?.trim() || 'Séance',
        style: pasFaitWeekIds.has(week.id) ? 'pas_fait' : 'todo',
        href: `/c/${ctx.slug}/programme/seance/${session.id}`,
        dateIso,
        kind: 'session',
        outlineSessionId: session.id,
        sessionMeta: {
          outline: composition ? buildSessionOutline(session.id, composition) : [],
          weekLabel: week.title?.trim() || `Semaine ${(week.week_order ?? 0) + 1}`,
        },
      })
    }
  }

  for (const ev of rdvEvents) {
    if (ev.status !== 'accepted' && ev.status !== 'pending' && ev.status !== 'requested') continue
    const dateIso = rdvDateIso(ev.starts_at)
    if (!dateIso) continue
    dots.push({
      id: `rdv-${ev.id}`,
      title: ev.title?.trim() || formatRdvWhen(ev.starts_at),
      style: ev.status === 'accepted' ? 'rdv' : 'rdv_pending',
      href: `/c/${ctx.slug}/coach`,
      dateIso,
      kind: 'rdv',
      rdvMeta: {
        startsAt: ev.starts_at,
        endsAt: ev.ends_at,
        modality: ev.modality,
        location: ev.location,
        status: ev.status,
        notes: ev.notes,
        clientMessage: ev.client_message,
      },
    })
  }

  if (activeNutPlan?.start_date && activeNutPlan.snapshot) {
    const start = activeNutPlan.start_date
    const logs = nutLogs
    const validatedByDay = new Map<string, Record<string, boolean>>()
    for (const log of logs) {
      validatedByDay.set(log.day_date, (log.meals_validated as Record<string, boolean>) ?? {})
    }

    for (const week of activeNutPlan.snapshot.weeks) {
      for (const day of week.days) {
        const dateIso = dateIsoForPlanDay(start, day.day_index, week.week_index)
        const validated = validatedByDay.get(dateIso) ?? {}
        for (const meal of day.meals) {
          const done = Boolean(validated[meal.id])
          dots.push({
            id: `meal-${activeNutPlan.id}-${meal.id}-${dateIso}`,
            title: mealDisplayTitle(meal),
            style: done ? 'meal_done' : 'meal',
            href: `/c/${ctx.slug}/home`,
            dateIso,
            kind: 'meal',
            mealMeta: {
              planId: activeNutPlan.id,
              mealId: meal.id,
              dayDate: dateIso,
              validated: done,
            },
          })
        }
      }
    }
  }

  const activeProgramTitle =
    activePlan && planStarted ? planProgramTitle(activePlan) : null
  let activeProgramWeekLabel: string | null = null
  if (
    activePlan?.is_calendar &&
    activePlan.start_date &&
    programSchedule?.weeks.length
  ) {
    const maxWeekOrder = Math.max(...programSchedule.weeks.map((w) => w.week_order ?? 0), 0)
    const weekOrder = planWeekOrderAtDate(activePlan.start_date, localTodayIso(), maxWeekOrder)
    const week = programSchedule.weeks.find((w) => (w.week_order ?? 0) === weekOrder)
    activeProgramWeekLabel =
      week?.title?.trim() || `Semaine ${weekOrder + 1}`
  }

  const firstName = ctx.client.first_name?.trim() || null
  const lastName = ctx.client.last_name?.trim() || null
  const fullName =
    [firstName, lastName].filter(Boolean).join(' ').trim() ||
    profileRow?.full_name?.trim() ||
    ''
  const greetName =
    firstName ||
    fullName.split(/\s+/).filter(Boolean)[0] ||
    (displayEmail.includes('@') ? displayEmail.split('@')[0] : null) ||
    'toi'

  const weekStartIso = visibleFrom
  const waitingNutPlans = nutritionPlans.filter((p) => p.status === 'waiting')
  const waitingFitnessPlans = fitnessPlans.filter((p) => p.status === 'waiting')
  const hasWaitingPlan =
    waitingNutPlans.length > 0 ||
    waitingFitnessPlans.length > 0 ||
    (Boolean(activePlan) && !planStarted)

  const showBook =
    q.book === '1' ||
    q.plan_started === '1' ||
    Boolean(q.plan_error) ||
    q.nut_started === '1' ||
    Boolean(q.nut_error) ||
    hasWaitingPlan

  const bookDefaultOpen =
    q.book === '1' ||
    q.plan_started === '1' ||
    Boolean(q.plan_error) ||
    q.nut_started === '1' ||
    Boolean(q.nut_error)

  const waitingPlanCount = waitingFitnessPlans.length + waitingNutPlans.length

  const todayLabel = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <ClientPortalShell
      {...portalShellProps(ctx)}
      hideBottomNav={Boolean(receiptPayload)}
    >
      {receiptPayload ? <ClientSessionReceiptOverlay payload={receiptPayload} /> : null}
      <div className="grid min-w-0 gap-5 overflow-x-hidden">
        {q.module === 'locked' ? (
          <ClientPortalSoftLocked>
            Cette fonctionnalité n’est pas incluse dans tes accès actuels. Voir les offres sur le{' '}
            <Link href={`/c/${ctx.slug}/showroom`} className="font-semibold underline">
              showroom
            </Link>
            .
          </ClientPortalSoftLocked>
        ) : null}

        {showBook ? (
          <ClientHomeBookPlansToggle
            primaryColor={ctx.primaryColor}
            defaultOpen={bookDefaultOpen}
            waitingCount={waitingPlanCount}
            title={
              <>
                <h1 className="text-2xl font-extrabold" style={{ color: ctx.primaryColor }}>
                  Bonjour {greetName}
                </h1>
                <p className="mt-1 text-sm capitalize text-[color:var(--muted)]">
                  Aujourd’hui · {todayLabel}
                </p>
              </>
            }
          >
            <div className="grid gap-4">
              <ClientFitnessPlansSection
                slug={ctx.slug}
                primaryColor={ctx.primaryColor}
                plans={
                  hasPortalModule(ctx, 'fitness')
                    ? fitnessPlans.filter((p) => p.status !== 'done')
                    : []
                }
                returnTo={returnTo}
                planError={q.plan_error}
                planStarted={q.plan_started === '1'}
              />
              {hasPortalModule(ctx, 'nutrition') ? (
                <ClientNutritionPlansSection
                  slug={ctx.slug}
                  primaryColor={ctx.primaryColor}
                  plans={nutritionPlans}
                  returnTo={returnTo}
                  nutError={q.nut_error}
                  nutStarted={q.nut_started === '1'}
                />
              ) : null}
            </div>
          </ClientHomeBookPlansToggle>
        ) : (
          <div>
            <h1 className="text-2xl font-extrabold" style={{ color: ctx.primaryColor }}>
              Bonjour {greetName}
            </h1>
            <p className="mt-1 text-sm capitalize text-[color:var(--muted)]">
              Aujourd’hui · {todayLabel}
            </p>
          </div>
        )}

        {rdvLoadError ? (
          <div className="rounded-xl border border-amber-500/30 bg-amber-950/40 px-4 py-3 text-sm text-amber-100">
            Calendrier RDV : {rdvLoadError}
          </div>
        ) : null}

        <ClientHomeWeekCalendar
          slug={ctx.slug}
          primaryColor={ctx.primaryColor}
          dots={dots}
          initialWeekStartIso={weekStartIso}
          activeProgramTitle={activeProgramTitle}
          activeProgramWeekLabel={activeProgramWeekLabel}
        />

        {homeFocusSlots ? (
          <ClientHomeFocusSessionCard
            slug={ctx.slug}
            primaryColor={ctx.primaryColor}
            focus={homeFocusSlots}
          />
        ) : null}
      </div>
    </ClientPortalShell>
  )
}
