import Link from 'next/link'

import { ClientCoachRdvCalendar } from '../../../../components/client-portal/ClientCoachRdvCalendar'
import { ClientPortalShell } from '../../../../components/client-portal/ClientPortalShell'
import { SoftIconChat, SoftIconDrive } from '../../../../components/design/clientPortalSoftIcons'
import { contrastBrandFg } from '../../../../lib/coach/clientBrandTheme'
import { listClientEvents, rdvDateIso } from '../../../../lib/calendar/rdv'
import { toCoachRdvEvent } from '../../../../lib/client-portal/coachRdv'
import {
  hasPortalModule,
  portalShellProps,
  requireClientPortal,
} from '../../../../lib/client-portal/context'
import { startOfWeekMonday, toIsoDate } from '../../../../lib/client-portal/weekCalendar'
import { createClient } from '../../../../lib/supabase/server'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }> | { slug: string }
}

export default async function ClientCoachPage({ params }: Props) {
  const { slug } = await Promise.resolve(params)
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const ctx = await requireClientPortal(supabase, slug, user?.id)
  const brandFg = contrastBrandFg(ctx.primaryColor)

  const { data: publicProfile } = await supabase
    .from('coach_public_profile')
    .select('public_name, tagline')
    .eq('coach_id', ctx.coachId)
    .maybeSingle()

  const coachName = publicProfile?.public_name?.trim() || ctx.appName
  const coachPhoto = ctx.coachPhotoUrl
  const tagline = publicProfile?.tagline?.trim() || null

  let rdvEvents: Awaited<ReturnType<typeof listClientEvents>> = []
  try {
    rdvEvents = await listClientEvents(supabase, ctx.client.id)
  } catch {
    rdvEvents = []
  }

  const coachRdvEvents = rdvEvents
    .filter((ev) => ['accepted', 'pending', 'requested'].includes(ev.status))
    .map((ev) => {
      const dateIso = rdvDateIso(ev.starts_at)
      if (!dateIso) return null
      return toCoachRdvEvent(ev, dateIso)
    })
    .filter((e): e is NonNullable<typeof e> => Boolean(e))

  const weekStartIso = toIsoDate(startOfWeekMonday(new Date()))
  const canDrive = hasPortalModule(ctx, 'drive')

  return (
    <ClientPortalShell {...portalShellProps(ctx)}>
      <div className="grid gap-5">
        <div className="flex items-center gap-4">
          {coachPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coachPhoto}
              alt=""
              className="h-20 w-20 shrink-0 rounded-full object-cover shadow-da-md ring-2 ring-[var(--border)]"
            />
          ) : (
            <div
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full text-2xl font-extrabold on-brand shadow-da-md"
              style={{ background: ctx.primaryColor, color: brandFg }}
            >
              {coachName.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-extrabold leading-tight" style={{ color: ctx.primaryColor }}>
              {coachName}
            </h1>
            {tagline ? (
              <p className="mt-0.5 text-sm text-[color:var(--muted)]">{tagline}</p>
            ) : (
              <p className="mt-0.5 text-sm text-[color:var(--muted)]">Ton coach</p>
            )}
            <Link
              href={`/c/${ctx.slug}/showroom`}
              className="mt-2 inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-bold shadow-da-sm"
              style={{ color: ctx.primaryColor }}
            >
              Showroom
              <span aria-hidden className="opacity-70">
                ›
              </span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Link
            href={`/c/${ctx.slug}/messages`}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-bold shadow-da-sm on-brand"
            style={{ backgroundColor: ctx.primaryColor, color: brandFg }}
          >
            <SoftIconChat size={22} />
            Messages
          </Link>
          {canDrive ? (
            <Link
              href={`/c/${ctx.slug}/drive`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm font-bold shadow-da-sm"
              style={{ color: ctx.primaryColor }}
            >
              <SoftIconDrive size={22} />
              Drive
            </Link>
          ) : (
            <Link
              href={`/c/${ctx.slug}/home?module=locked`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm font-bold opacity-55 shadow-da-sm"
              style={{ color: ctx.primaryColor }}
            >
              <SoftIconDrive size={22} />
              Drive
            </Link>
          )}
        </div>

        <ClientCoachRdvCalendar
          slug={ctx.slug}
          primaryColor={ctx.primaryColor}
          events={coachRdvEvents}
          initialWeekStartIso={weekStartIso}
        />
      </div>
    </ClientPortalShell>
  )
}
