'use client'

import { useMemo, useRef, type CSSProperties } from 'react'

import PhoneMockupFrameClient from '@/src/components/PhoneMockupFrameClient'
import { IosStatusBar } from '@/src/components/client-portal/IosStatusBar'
import { ShowroomTag } from '@/src/components/showroom/ShowroomTag'
import {
  clientAppChromeStyle,
  clientCanvasClassName,
  contrastBrandFg,
  deriveSecondaryColor,
  normalizeBgStyle,
  normalizeThemeMode,
  showroomHeroGradient,
  showroomHeroInk,
  type ClientBgStyle,
  type ClientThemeMode,
} from '@/src/lib/coach/clientBrandTheme'
import { DEFAULT_CLIENT_PRIMARY_COLOR } from '@/src/lib/coach/defaultClientPrimaryColor'
import type { ShowroomWeekPreview } from '@/src/lib/prestations/loadShowroomWeekPreview'
import type { IncludedContentItem } from '@/src/lib/prestations/showroomPresentation'

import { PrestationShowroomVignette } from './PrestationShowroomVignette'

const RENDU_IPHONE_FRAME = '/mockups/mockup_vide.png'

type Props = {
  /** Header showroom (même source que /profile showroom). */
  publicName?: string | null
  tagline?: string | null
  coachPhotoUrl?: string | null
  /** Conservé pour les appelants. Le hero n’affiche plus la cover, seulement le dégradé. */
  coverUrl?: string | null
  headerTags?: string[]
  appName?: string | null
  logoUrl?: string | null
  name: string
  description?: string | null
  showroomDescription?: string | null
  priceCents: number
  pricingType: string
  photoUrl: string | null
  videoUrl?: string | null
  photoIsCover?: boolean
  videoRole?: 'cover' | 'inline' | null
  eyebrow?: string | null
  ctaLabel?: string | null
  tags: string[]
  popupTags?: string[]
  included?: IncludedContentItem[]
  weekPreview?: ShowroomWeekPreview | null
  /** Force l’ouverture de la fiche (changement semaine éditeur). */
  openSignal?: number
  /** Ouvre la fiche au mount (ex. après changement de semaine). */
  defaultOpen?: boolean
  brandColor?: string | null
  secondaryColor?: string | null
  themeMode?: ClientThemeMode | string | null
  bgStyle?: ClientBgStyle | string | null
}

/** Mockup iPhone = header showroom live + cette offre. */
export function PrestationShowroomPhonePreview({
  publicName,
  tagline,
  coachPhotoUrl,
  headerTags = [],
  appName,
  logoUrl,
  brandColor,
  secondaryColor,
  themeMode: themeModeRaw,
  bgStyle: bgStyleRaw,
  openSignal = 0,
  defaultOpen = false,
  ...vignetteProps
}: Props) {
  const sheetHostRef = useRef<HTMLDivElement>(null)
  const brand = brandColor?.trim() || DEFAULT_CLIENT_PRIMARY_COLOR
  const secondary = secondaryColor?.trim() || deriveSecondaryColor(brand)
  const brandFg = contrastBrandFg(brand)
  const themeMode = normalizeThemeMode(themeModeRaw)
  const bgStyle = normalizeBgStyle(bgStyleRaw)
  const appLabel = appName?.trim() || 'Krid'
  const coach = publicName?.trim() || appLabel
  const letter = coach.slice(0, 1).toUpperCase()
  const taglineText = tagline?.trim() || ''
  const heroInk = showroomHeroInk(themeMode)
  const statusOnBrand = brandFg === '#ffffff'

  const shellStyle = useMemo(
    () =>
      ({
        ...clientAppChromeStyle(themeMode, bgStyle),
        ['--brand']: brand,
        ['--brand-secondary']: secondary,
        ['--brand-fg']: brandFg,
      }) as CSSProperties,
    [themeMode, bgStyle, brand, secondary, brandFg],
  )

  const pageBg = clientCanvasClassName(themeMode, bgStyle)

  return (
    <PhoneMockupFrameClient
      ariaLabel="Aperçu showroom"
      frameSrc={RENDU_IPHONE_FRAME}
      frameOnTop
      scrollable={false}
      className="pointer-events-none max-w-[280px] sm:max-w-[300px]"
      viewportStyle={{ top: '2.8%', bottom: '2.8%', left: '5.2%', right: '5.2%', ...shellStyle }}
      viewportClassName={`client-app-canvas ${pageBg} !rounded-[12%]`}
    >
      <div
        data-theme={themeMode}
        className={`client-app-canvas relative h-full min-h-0 overflow-hidden text-[color:var(--fg)] ${pageBg}`}
        style={shellStyle}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[6] pt-[0.58rem] pb-1">
          <IosStatusBar
            light={statusOnBrand}
            className="!pl-[1.35rem] !pr-[1.15rem] !text-[10px] shadow-da-sm"
          />
        </div>

        <div className="no-scrollbar absolute inset-0 z-[2] overflow-y-auto overflow-x-hidden">
          {/* Header = même DA que le showroom (/profile) */}
          <div className="relative h-[6.4rem] overflow-hidden">
            <div
              className="absolute inset-0"
              style={{ background: showroomHeroGradient(brand, themeMode) }}
            />
            <div className="relative z-[1] flex h-full items-end gap-2 px-3 pb-2 pt-6">
              {coachPhotoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={coachPhotoUrl}
                  alt=""
                  className={`h-8 w-8 shrink-0 rounded-full object-cover object-[center_8%] ring-2 ${heroInk.ringClass}`}
                />
              ) : (
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ring-2 ${heroInk.ringClass}`}
                  style={{ background: brand, color: brandFg }}
                >
                  {letter}
                </div>
              )}
              <div className="min-w-0" style={{ color: heroInk.color }}>
                <p className="truncate text-[11px] font-bold">{coach}</p>
                {taglineText ? (
                  <p className="truncate text-[9px]" style={{ color: heroInk.muted }}>
                    {taglineText}
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="relative z-[1] px-3 py-3">
            {headerTags.length ? (
              <div className="mb-2.5 flex flex-wrap gap-1">
                {headerTags.slice(0, 8).map((tag) => (
                  <ShowroomTag key={tag} brandColor={brand} tone="solid" size="sm">
                    {tag}
                  </ShowroomTag>
                ))}
              </div>
            ) : null}

            <p className="text-[13px] font-extrabold tracking-tight text-[color:var(--fg)]">
              Mes offres
            </p>
            <div className="pointer-events-auto mx-auto mt-1.5 w-full">
              <PrestationShowroomVignette
                {...vignetteProps}
                openSignal={openSignal}
                defaultOpen={defaultOpen}
                appName={appLabel}
                logoUrl={logoUrl}
                brandColor={brand}
                secondaryColor={secondary}
                themeMode={themeMode}
                bgStyle={bgStyle}
                previewMode
                sheetMode="phone"
                sheetContainerRef={sheetHostRef}
                aspectClassName="aspect-[16/10]"
              />
            </div>
          </div>
        </div>

        <div
          ref={sheetHostRef}
          className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
        />
      </div>
    </PhoneMockupFrameClient>
  )
}
