import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { CSSProperties } from 'react'

import { ClientPortalShell } from '../../../../components/client-portal/ClientPortalShell'
import { PrestationShowroomVignette } from '../../../../components/coach/PrestationShowroomVignette'
import { ShowroomAppCard } from '../../../../components/showroom/ShowroomAppCard'
import { ShowroomTag } from '../../../../components/showroom/ShowroomTag'
import { ShowroomTestimonialsCarousel } from '../../../../components/showroom/ShowroomTestimonialsCarousel'
import { ShowroomInterestCta } from '../../../../components/showroom/ShowroomInterestCta'
import { ShowroomTrackedRef } from '../../../../components/showroom/ShowroomTrackedRef'
import { ShowroomVideoEmbed } from '../../../../components/showroom/ShowroomVideoEmbed'
import { clientPortalLoginPath } from '../../../../lib/client-portal/loginPath'
import { parseAppShowroomFeatures } from '../../../../lib/coach/appShowroomFeatures'
import { parseShowroomTestimonials } from '../../../../lib/coach/showroomTestimonials'
import {
  clientAppChromeStyle,
  clientCanvasClassName,
  contrastBrandFg,
  normalizeBgStyle,
  normalizeThemeMode,
  showroomHeroGradient,
  showroomHeroInk,
} from '../../../../lib/coach/clientBrandTheme'
import { DEFAULT_CLIENT_PRIMARY_COLOR } from '../../../../lib/coach/defaultClientPrimaryColor'
import {
  portalShellProps,
  requireClientPortal,
} from '../../../../lib/client-portal/context'
import { hydrateShowroomOfferCards } from '../../../../lib/prestations/hydrateShowroomOfferCards'
import { parseShowroomTags } from '../../../../lib/prestations/modules'
import {
  resolveDefaultTrackedLink,
  resolveTrackedLinkByRef,
} from '../../../../lib/tracking/recordShowroomRef'
import { withRef } from '../../../../lib/tracking/trackedLinks'
import { createClient } from '../../../../lib/supabase/server'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }> | { slug: string }
  searchParams?:
    | Promise<{ error?: string; ref?: string; open?: string }>
    | { error?: string; ref?: string; open?: string }
}

async function loadShowroomPrestations(
  supabase: Awaited<ReturnType<typeof createClient>>,
  coachId: string
) {
  const prestaCols =
    'id, name, description, price_cents, pricing_type, photo_url, showroom_tags, showroom_popup_tags, video_url, highlight_tag, showroom_eyebrow, showroom_cta_label, showroom_description, showroom_week_id, showroom_photo_is_cover, showroom_video_role, show_program_tags, showroom_hidden_program_tags, program_template_id, nutrition_template_id, drive_folder_id, program_template_ids, nutrition_template_ids, drive_folder_ids'
  const withOrder = await supabase
    .from('prestations')
    .select(`${prestaCols}, showroom_sort_order`)
    .eq('coach_id', coachId)
    .eq('showroom_visible', true)
    .eq('status', 'active')
    .is('deleted_at', null)
    .order('showroom_sort_order', { ascending: true })
    .order('name', { ascending: true })

  let rows = withOrder.data
  if (
    withOrder.error &&
    /showroom_sort_order|schema cache/i.test(withOrder.error.message)
  ) {
    const fallback = await supabase
      .from('prestations')
      .select(prestaCols)
      .eq('coach_id', coachId)
      .eq('showroom_visible', true)
      .eq('status', 'active')
      .is('deleted_at', null)
      .order('name', { ascending: true })
    rows = fallback.data as typeof rows
  }

  return hydrateShowroomOfferCards(
    supabase,
    (rows ?? []) as Parameters<typeof hydrateShowroomOfferCards>[1],
  )
}

function OffersList({
  slug,
  brand,
  secondaryColor,
  themeMode,
  bgStyle,
  appName,
  logoUrl,
  prestations,
  openPrestaId,
  interestCheckout,
  effectiveRef,
}: {
  slug: string
  brand: string
  secondaryColor?: string | null
  themeMode: ReturnType<typeof normalizeThemeMode>
  bgStyle: ReturnType<typeof normalizeBgStyle>
  appName: string
  logoUrl: string | null
  prestations: Awaited<ReturnType<typeof loadShowroomPrestations>>
  openPrestaId: string | null
  interestCheckout: boolean
  effectiveRef: string | null
}) {
  if (!prestations.length) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-10 text-center text-sm text-[color:var(--muted)]">
        Aucune offre publiée pour le moment.
      </div>
    )
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {prestations.map((p) => (
        <li key={p.id}>
          <PrestationShowroomVignette
            name={p.name}
            description={p.description}
            showroomDescription={p.showroom_description}
            priceCents={p.price_cents}
            pricingType={p.pricing_type}
            photoUrl={p.photo_url}
            videoUrl={p.video_url}
            photoIsCover={p.showroom_photo_is_cover}
            videoRole={p.showroom_video_role}
            eyebrow={p.showroom_eyebrow}
            ctaLabel={p.showroom_cta_label || 'Découvrir'}
            tags={p.showroom_tags}
            popupTags={p.showroom_popup_tags}
            included={p.included}
            weekPreview={p.weekPreview}
            brandColor={brand}
            secondaryColor={secondaryColor}
            themeMode={themeMode}
            bgStyle={bgStyle}
            appName={appName}
            logoUrl={logoUrl}
            sheetMode="portal"
            aspectClassName="aspect-[16/10]"
            defaultOpen={openPrestaId === p.id}
            ctaHref={
              interestCheckout
                ? withRef(`/c/${slug}/showroom/${p.id}/interesse`, effectiveRef)
                : withRef(`/c/${slug}/showroom/${p.id}`, effectiveRef)
            }
          />
        </li>
      ))}
    </ul>
  )
}

export default async function CoachShowroomPage({ params, searchParams }: Props) {
  const { slug } = await Promise.resolve(params)
  const q = await Promise.resolve(searchParams ?? {})
  const refCode = typeof q.ref === 'string' && q.ref.trim() ? q.ref.trim() : null
  const openPrestaId = typeof q.open === 'string' && q.open.trim() ? q.open.trim() : null
  const supabase = await createClient()
  const [{ data: userData }, { data: branding }] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from('coach_branding')
      .select(
        'coach_id, slug, app_name, logo_url, pwa_icon_url, primary_color, secondary_color, theme_mode, bg_style, app_showroom_pitch',
      )
      .eq('slug', slug)
      .maybeSingle(),
  ])
  const user = userData.user

  if (!branding) notFound()

  let linkedClient = false
  if (user) {
    const { data: linked } = await supabase
      .from('clients')
      .select('id')
      .eq('user_id', user.id)
      .eq('coach_id', branding.coach_id)
      .is('deleted_at', null)
      .maybeSingle()
    linkedClient = Boolean(linked)
  }

  const brand = branding.primary_color?.trim() || DEFAULT_CLIENT_PRIMARY_COLOR
  const brandFg = contrastBrandFg(brand)
  const themeMode = normalizeThemeMode(branding.theme_mode)
  const bgStyle = normalizeBgStyle(branding.bg_style)
  const appName = branding.app_name?.trim() || 'Krid'
  const appLogo =
    branding.logo_url?.trim() ||
    (branding as { pwa_icon_url?: string | null }).pwa_icon_url?.trim() ||
    null
  const secondaryColor = (branding as { secondary_color?: string | null }).secondary_color

  /** Client lié = in-app : uniquement Mes offres dans le shell portail. */
  if (linkedClient) {
    const ctx = await requireClientPortal(supabase, slug, user?.id)
    const prestations = await loadShowroomPrestations(supabase, branding.coach_id)

    return (
      <ClientPortalShell {...portalShellProps(ctx)}>
        <div className="grid gap-5">
          {q.error === 'not_your_coach' ? (
            <div className="rounded-xl border border-amber-200/40 bg-amber-950/40 px-4 py-3 text-sm text-amber-100">
              Ce compte n’est pas rattaché à ce coach. Demande une invitation ou choisis une offre.
            </div>
          ) : null}

          <div>
            <h1
              className="text-2xl font-extrabold tracking-tight sm:text-3xl"
              style={{ color: ctx.primaryColor }}
            >
              Mes offres
            </h1>
            <p className="mt-1 text-sm text-[color:var(--muted)]">
              Accès à l’app · ouvre une offre pour voir le détail.
            </p>
          </div>

          <OffersList
            slug={slug}
            brand={brand}
            secondaryColor={secondaryColor}
            themeMode={themeMode}
            bgStyle={bgStyle}
            appName={appName}
            logoUrl={appLogo}
            prestations={prestations}
            openPrestaId={openPrestaId}
            interestCheckout={false}
            effectiveRef={null}
          />
        </div>
      </ClientPortalShell>
    )
  }

  const { data: contactRow } = await supabase
    .from('coach_branding')
    .select('interest_discuss_title, interest_discuss_body')
    .eq('coach_id', branding.coach_id)
    .maybeSingle()

  const contactExtra = contactRow as {
    interest_discuss_title?: string | null
    interest_discuss_body?: string | null
  } | null

  const interestDiscussTitle = contactExtra?.interest_discuss_title ?? null
  const interestDiscussBody = contactExtra?.interest_discuss_body ?? null

  const trackedLink = refCode
    ? await resolveTrackedLinkByRef(branding.coach_id, refCode)
    : await resolveDefaultTrackedLink(branding.coach_id)
  const effectiveRef = refCode ?? trackedLink?.code ?? null

  const { data: publicProfile } = await supabase
    .from('coach_public_profile')
    .select('public_name, tagline, bio, photo_url, cover_url')
    .eq('coach_id', branding.coach_id)
    .maybeSingle()

  const { data: videoRow, error: videoSelectError } = await supabase
    .from('coach_public_profile')
    .select('video_url')
    .eq('coach_id', branding.coach_id)
    .maybeSingle()

  const { data: testiRow, error: testiSelectError } = await supabase
    .from('coach_public_profile')
    .select('showroom_testimonials')
    .eq('coach_id', branding.coach_id)
    .maybeSingle()

  const { data: headerTagsRow, error: headerTagsSelectError } = await supabase
    .from('coach_public_profile')
    .select('showroom_header_tags')
    .eq('coach_id', branding.coach_id)
    .maybeSingle()

  const { data: featuresRow, error: featuresSelectError } = await supabase
    .from('coach_branding')
    .select('app_showroom_features')
    .eq('coach_id', branding.coach_id)
    .maybeSingle()

  const prestations = await loadShowroomPrestations(supabase, branding.coach_id)

  const pageBg = clientCanvasClassName(themeMode, bgStyle)
  const displayName = publicProfile?.public_name?.trim() || appName
  const tagline = publicProfile?.tagline?.trim() || null
  const bio = publicProfile?.bio?.trim() || null
  const photoUrl = publicProfile?.photo_url?.trim() || null
  const heroInk = showroomHeroInk(themeMode)
  const videoUrl =
    !videoSelectError &&
    typeof (videoRow as { video_url?: string | null } | null)?.video_url === 'string'
      ? String((videoRow as { video_url?: string | null }).video_url ?? '').trim() || null
      : null
  const testimonials = !testiSelectError
    ? parseShowroomTestimonials(
        (testiRow as { showroom_testimonials?: unknown } | null)?.showroom_testimonials,
      )
    : []
  const headerTags = !headerTagsSelectError
    ? parseShowroomTags(
        (headerTagsRow as { showroom_header_tags?: unknown } | null)?.showroom_header_tags,
      )
    : []
  const appPitch =
    (branding as { app_showroom_pitch?: string | null }).app_showroom_pitch?.trim() || null
  const appFeatures = !featuresSelectError
    ? parseAppShowroomFeatures(
        (featuresRow as { app_showroom_features?: unknown } | null)?.app_showroom_features,
      )
    : []
  const shellStyle = {
    ...clientAppChromeStyle(themeMode, bgStyle),
    ['--brand']: brand,
    ['--brand-fg']: brandFg,
  } as CSSProperties

  return (
    <main
      data-theme={themeMode}
      className={`client-app-canvas min-h-screen text-[color:var(--fg)] ${pageBg}`}
      style={shellStyle}
    >
      <ShowroomTrackedRef coachId={branding.coach_id} refCode={refCode} brand={brand} />

      <header className="relative z-[2] overflow-hidden">
        <div
          className="absolute inset-0"
          style={{ background: showroomHeroGradient(brand, themeMode) }}
        />
        <div className="relative mx-auto flex max-w-3xl items-end justify-between gap-3 px-4 pb-6 pt-10 md:px-6 md:pb-8 md:pt-14">
          <div className="flex min-w-0 items-end gap-3" style={{ color: heroInk.color }}>
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoUrl}
                alt=""
                className={`h-14 w-14 shrink-0 rounded-full object-cover object-[center_8%] ring-2 shadow-md sm:h-16 sm:w-16 ${heroInk.ringClass}`}
              />
            ) : (
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-bold ring-2 shadow-md sm:h-16 sm:w-16 ${heroInk.ringClass}`}
                style={{ background: brand, color: brandFg }}
              >
                {displayName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 pb-0.5">
              <p
                className="text-[10px] font-semibold uppercase tracking-[0.16em]"
                style={{ color: heroInk.muted }}
              >
                Showroom
              </p>
              <p className="truncate text-lg font-bold sm:text-xl">{displayName}</p>
              {tagline ? (
                <p className="truncate text-sm" style={{ color: heroInk.muted }}>
                  {tagline}
                </p>
              ) : null}
            </div>
          </div>
          <Link
            href={clientPortalLoginPath(slug, withRef(`/c/${slug}/showroom`, refCode))}
            className={
              themeMode === 'light'
                ? 'shrink-0 rounded-lg border border-black/15 bg-white/80 px-3 py-2 text-sm font-bold text-[#1a1a1e]'
                : 'shrink-0 rounded-lg border border-white/35 bg-white/15 px-3 py-2 text-sm font-bold text-white backdrop-blur-sm'
            }
          >
            Connexion
          </Link>
        </div>
      </header>

      <div className="relative z-[2] mx-auto grid max-w-3xl gap-6 px-4 py-8 md:px-6">
        {q.error === 'not_your_coach' ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            Ce compte n’est pas rattaché à ce coach. Demande une invitation ou choisis une offre.
          </div>
        ) : null}

        {headerTags.length ? (
          <div className="flex flex-wrap gap-2">
            {headerTags.map((tag) => (
              <ShowroomTag key={tag} brandColor={brand} tone="solid" size="lg">
                {tag}
              </ShowroomTag>
            ))}
          </div>
        ) : null}

        {bio ? (
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-[color:var(--muted)]">
            {bio}
          </p>
        ) : null}

        {videoUrl ? <ShowroomVideoEmbed url={videoUrl} title={`Vidéo ${displayName}`} /> : null}

        <ShowroomAppCard
          appName={appName}
          pitch={appPitch}
          features={appFeatures}
          logoUrl={appLogo}
          brand={brand}
          brandFg={brandFg}
        />

        {testimonials.length ? (
          <div>
            <h2 className="mb-3 text-2xl font-extrabold tracking-tight text-[color:var(--fg)] sm:text-3xl">
              Témoignages
            </h2>
            <ShowroomTestimonialsCarousel items={testimonials} />
          </div>
        ) : null}

        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[color:var(--fg)] sm:text-3xl">
            Mes offres
          </h2>
          <p className="mt-1 text-sm text-[color:var(--muted)]">
            Accès à l’app · ouvre une offre pour voir le détail.
          </p>
        </div>

        <OffersList
          slug={slug}
          brand={brand}
          secondaryColor={secondaryColor}
          themeMode={themeMode}
          bgStyle={bgStyle}
          appName={appName}
          logoUrl={appLogo}
          prestations={prestations}
          openPrestaId={openPrestaId}
          interestCheckout
          effectiveRef={effectiveRef}
        />

        <ShowroomInterestCta
          coachId={branding.coach_id}
          refCode={effectiveRef}
          brand={brand}
          brandFg={brandFg}
          discussTitle={interestDiscussTitle}
          discussBody={interestDiscussBody}
        />

        <p className="text-center text-xs text-[color:var(--muted)]">
          Propulsé par Krid ·{' '}
          <Link href="/" className="underline">
            Accueil
          </Link>
        </p>
      </div>
    </main>
  )
}
