import Link from 'next/link'

import {
  ClientActivityRings,
  type ActivityRingMetric,
} from '../../../../components/client-portal/ClientActivityRings'
import { ClientPortalPrestaCard } from '../../../../components/client-portal/ClientPortalPrestaCard'
import { ClientPortalShell } from '../../../../components/client-portal/ClientPortalShell'
import { SoftIconBell, SoftIconProfil } from '../../../../components/design/clientPortalSoftIcons'
import { contrastBrandFg } from '../../../../lib/coach/clientBrandTheme'
import { portalShellProps, requireClientPortal } from '../../../../lib/client-portal/context'
import { loadGrantFitnessProgress } from '../../../../lib/client-portal/grantProgress'
import { loadClientProfilStats } from '../../../../lib/client-portal/profilStats'
import { parseModules } from '../../../../lib/prestations/modules'
import { createClient } from '../../../../lib/supabase/server'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }> | { slug: string }
}

const WEEKLY_SESSION_GOAL = 3

export default async function ClientProfilPage({ params }: Props) {
  const { slug } = await Promise.resolve(params)
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const ctx = await requireClientPortal(supabase, slug, user?.id, { user })
  const brandFg = contrastBrandFg(ctx.primaryColor)
  const [stats, activeGrantsRes] = await Promise.all([
    loadClientProfilStats(supabase, ctx.client.id),
    supabase
      .from('client_grants')
      .select(
        'id, status, modules, starts_at, prestation_id, prestations(id, name, pricing_type, photo_url, program_template_id, program_template_ids)',
      )
      .eq('client_id', ctx.client.id)
      .eq('coach_id', ctx.coachId)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(3),
  ])
  const avatar = ctx.client.avatar_url?.trim() || null

  const name =
    [ctx.client.first_name, ctx.client.last_name].filter(Boolean).join(' ').trim() ||
    ctx.client.email

  const activeGrants = activeGrantsRes.data ?? []
  const primaryGrant = activeGrants[0] ?? null

  let programDone = stats.sessionsDone
  let programTotal = Math.max(stats.sessionsDone, WEEKLY_SESSION_GOAL * 4)

  if (primaryGrant) {
    const prestaRaw = primaryGrant.prestations as
      | {
          id?: string
          name?: string
          pricing_type?: string
          photo_url?: string | null
          program_template_id?: string | null
          program_template_ids?: unknown
        }
      | {
          id?: string
          name?: string
          pricing_type?: string
          photo_url?: string | null
          program_template_id?: string | null
          program_template_ids?: unknown
        }[]
      | null
    const presta = Array.isArray(prestaRaw) ? prestaRaw[0] : prestaRaw
    const mods = parseModules(primaryGrant.modules)
    const progress = await loadGrantFitnessProgress(supabase, {
      clientId: ctx.client.id,
      grantId: primaryGrant.id,
      prestation: presta,
      fallbackActivePlans: mods.includes('fitness'),
    })
    if (progress.sessionsTotal > 0) {
      programDone = progress.sessionsDone
      programTotal = progress.sessionsTotal
    }
  }

  const bilansGoal = Math.max(stats.bilansOpen, 1)
  const bilansDone = stats.bilansOpen > 0 ? 0 : 1

  const ringMetrics: [ActivityRingMetric, ActivityRingMetric, ActivityRingMetric] = [
    {
      id: 'semaine',
      label: 'Semaine',
      value: stats.sessionsThisWeek,
      goal: WEEKLY_SESSION_GOAL,
      unit: 'SÉANCES',
      color: '#ff2d55',
      href: `/c/${ctx.slug}/historique?tab=seance`,
    },
    {
      id: 'programme',
      label: 'Programme',
      value: programDone,
      goal: programTotal,
      unit: 'SÉANCES',
      color: '#30d158',
      href: `/c/${ctx.slug}/seance`,
    },
    {
      id: 'bilans',
      label: 'Bilans',
      value: bilansDone,
      goal: bilansGoal,
      unit: stats.bilansOpen > 0 ? 'À FAIRE' : 'À JOUR',
      color: '#64d2ff',
      href: `/c/${ctx.slug}/profil/bilans`,
    },
  ]

  const links = [
    {
      href: `/c/${ctx.slug}/profil/bilans`,
      title: 'Bilans',
      subtitle: 'À remplir · historique',
      badge: stats.bilansOpen,
      Icon: SoftIconBell,
    },
  ]

  return (
    <ClientPortalShell {...portalShellProps(ctx)} profilBadgeCount={stats.bilansOpen}>
      <div className="grid gap-5">
        <div className="flex items-center gap-4">
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatar}
              alt=""
              className="h-20 w-20 shrink-0 rounded-full object-cover shadow-da-md ring-2 ring-[var(--border)]"
            />
          ) : (
            <div
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full text-2xl font-extrabold on-brand shadow-da-md"
              style={{ background: ctx.primaryColor, color: brandFg }}
            >
              {name.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-extrabold leading-tight" style={{ color: ctx.primaryColor }}>
              {name}
            </h1>
            <p className="mt-0.5 truncate text-sm text-[color:var(--muted)]">{ctx.client.email}</p>
            <Link
              href={`/c/${ctx.slug}/profil/infos`}
              className="mt-2 inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-bold shadow-da-sm"
              style={{ color: ctx.primaryColor }}
            >
              <SoftIconProfil size={16} />
              Infos client
              <span aria-hidden className="opacity-70">
                ›
              </span>
            </Link>
          </div>
        </div>

        <ClientActivityRings metrics={ringMetrics} title="Infos client" />

        {activeGrants.length ? (
          <ul className="grid gap-3">
            {activeGrants.map((g) => {
              const p = g.prestations as
                | {
                    id?: string
                    name?: string
                    pricing_type?: string
                    photo_url?: string | null
                  }
                | {
                    id?: string
                    name?: string
                    pricing_type?: string
                    photo_url?: string | null
                  }[]
                | null
              const presta = Array.isArray(p) ? p[0] : p
              const mods = parseModules(g.modules)
              return (
                <li key={g.id}>
                  <ClientPortalPrestaCard
                    name={presta?.name ?? 'Prestation'}
                    photoUrl={presta?.photo_url}
                    modules={mods}
                    href={`/c/${ctx.slug}/profil/prestations/${g.id}`}
                    primaryColor={ctx.primaryColor}
                    brandFg={brandFg}
                    ctaLabel="Voir"
                    priceLabel="Accès actif"
                    meta={
                      <>
                        {presta?.pricing_type === 'renewable' ? 'Mensuel' : 'Unique'}
                        {g.starts_at
                          ? ` · depuis ${new Date(g.starts_at).toLocaleDateString('fr-FR')}`
                          : ''}
                      </>
                    }
                  />
                </li>
              )
            })}
          </ul>
        ) : (
          <Link
            href={`/c/${ctx.slug}/showroom`}
            className="block rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-4 py-5 text-center shadow-da-sm"
          >
            <p className="text-sm font-semibold text-[color:var(--fg)]">Aucune presta en cours</p>
            <p className="mt-1 text-xs text-[color:var(--muted)]">
              Voir le showroom pour découvrir les offres →
            </p>
          </Link>
        )}

        <ul className="grid gap-3">
          {links.map((link) => {
            const Icon = link.Icon
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-da-sm"
                >
                  <Icon size={30} />
                  <div className="min-w-0 flex-1">
                    <p
                      className="flex items-center gap-2 font-bold"
                      style={{ color: ctx.primaryColor }}
                    >
                      {link.title}
                      {link.badge && link.badge > 0 ? (
                        <span className="rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {link.badge}
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-[color:var(--muted)]">{link.subtitle}</p>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>

        <p className="text-center text-xs text-[color:var(--muted)]">
          Sur téléphone, tu resteras connecté. Si tu dois réinstaller l’app, demande le lien à ton
          coach.
        </p>
      </div>
    </ClientPortalShell>
  )
}
