'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'

import {
  clientAppChromeStyle,
  clientCanvasClassName,
  clientPortalBrandStyle,
  clientThemeVars,
  contrastBrandFg,
  deriveSecondaryColor,
  type ClientBgStyle,
  type ClientThemeMode,
} from '@/src/lib/coach/clientBrandTheme'
import { IconDumbbell, IconHome, IconList, IconUser, IconUsers } from '@/src/components/ui/icons'

import { BrandingLiveSync } from './BrandingLiveSync'

const TABS = [
  { href: 'profil', label: 'Profil', Icon: IconUser, ready: true },
  { href: 'historique', label: 'Historique', Icon: IconList, ready: true },
  { href: 'home', label: 'Accueil', Icon: IconHome, ready: true },
  { href: 'seance', label: 'Séance', Icon: IconDumbbell, ready: true },
  { href: 'coach', label: 'Coach', Icon: IconUsers, ready: true },
] as const

const PORTAL_NAV_EVENT = 'client-portal-nav'

/** Démarre la barre du shell (changement de semaine, pas un lien). */
export function beginClientPortalNav() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new Event(PORTAL_NAV_EVENT))
}

function PortalNavReset({ onArrive }: { onArrive: () => void }) {
  const pathname = usePathname()
  const search = useSearchParams().toString()
  useEffect(() => {
    onArrive()
  }, [pathname, search, onArrive])
  return null
}

export function ClientPortalShell({
  slug,
  primaryColor,
  secondaryColor,
  themeMode = 'dark',
  bgStyle = 'carbon',
  brandingUpdatedAt = null,
  clientAvatarUrl = null,
  coachAvatarUrl = null,
  hideBottomNav = false,
  chatLayout = false,
  children,
  profilBadgeCount,
}: {
  slug: string
  /** Conservé pour le contrat layout / PWA (identité app). */
  appName: string
  primaryColor: string
  secondaryColor?: string | null
  themeMode?: ClientThemeMode
  bgStyle?: ClientBgStyle
  logoUrl?: string | null
  brandingUpdatedAt?: string | null
  /** Photo profil client — onglet Profil si présente. */
  clientAvatarUrl?: string | null
  /** Photo coach — onglet Coach si présente. */
  coachAvatarUrl?: string | null
  /** Fil messages : plein écran sans tab bar portail. */
  hideBottomNav?: boolean
  /** Messages : fond uni + zone chat pleine hauteur (pas de carbone qui dépasse). */
  chatLayout?: boolean
  children: ReactNode
  /** Nombre de bilans non ouverts (pastille onglet Profil). */
  profilBadgeCount?: number
}) {
  const pathname = usePathname() || ''
  const base = `/c/${slug}`
  const [badge, setBadge] = useState(profilBadgeCount ?? 0)
  const [navPending, setNavPending] = useState(false)
  const clearNavPending = useCallback(() => setNavPending(false), [])
  const avatar = clientAvatarUrl?.trim() || null
  const coachAvatar = coachAvatarUrl?.trim() || null

  const secondary = useMemo(
    () => secondaryColor?.trim() || deriveSecondaryColor(primaryColor),
    [secondaryColor, primaryColor]
  )
  const brandFg = useMemo(() => contrastBrandFg(primaryColor), [primaryColor])

  useEffect(() => {
    if (typeof profilBadgeCount === 'number') setBadge(profilBadgeCount)
  }, [profilBadgeCount])

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = (event.target as HTMLElement | null)?.closest?.('a')
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return
      const href = anchor.getAttribute('href')
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return
      let url: URL
      try {
        url = new URL(anchor.href, window.location.href)
      } catch {
        return
      }
      if (url.origin !== window.location.origin) return
      if (url.pathname === window.location.pathname && url.search === window.location.search) return
      setNavPending(true)
    }
    function onProgramNav() {
      setNavPending(true)
    }
    document.addEventListener('click', onClick, true)
    window.addEventListener(PORTAL_NAV_EVENT, onProgramNav)
    return () => {
      document.removeEventListener('click', onClick, true)
      window.removeEventListener(PORTAL_NAV_EVENT, onProgramNav)
    }
  }, [])

  useEffect(() => {
    let alive = true
    fetch(`/api/c/${slug}/unopened-bilans`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { count: 0 }))
      .then((d: { count?: number }) => {
        if (alive && typeof d.count === 'number') setBadge(d.count)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [slug, pathname])

  const surfaceBg = themeMode === 'dark' ? '#161618' : '#ffffff'
  const shellStyle = {
    ...(chatLayout
      ? {
          ...clientThemeVars(themeMode),
          backgroundColor: surfaceBg,
          backgroundImage: 'none',
        }
      : clientAppChromeStyle(themeMode, bgStyle)),
    ...clientPortalBrandStyle(primaryColor, secondary),
    ['--brand-fg']: brandFg,
    ['--icon-solid-fg']: brandFg,
  } as unknown as CSSProperties

  const mutedNav = themeMode === 'dark' ? 'rgba(236,236,240,0.45)' : 'rgba(0,0,0,0.4)'

  const pageBg = chatLayout ? '' : clientCanvasClassName(themeMode, bgStyle)

  return (
    <div
      data-theme={themeMode}
      className={`client-app-canvas flex min-w-0 flex-col overflow-x-hidden text-[color:var(--fg)] ${pageBg} ${
        chatLayout ? 'h-dvh max-h-dvh overflow-hidden' : 'min-h-dvh'
      }`}
      style={shellStyle}
    >
      <Suspense fallback={null}>
        <PortalNavReset onArrive={clearNavPending} />
      </Suspense>
      {navPending ? (
        <div className="shell-nav-progress-track shell-nav-progress-track--page" role="status" aria-label="Chargement">
          <div className="shell-nav-progress-bar" />
        </div>
      ) : null}
      <BrandingLiveSync slug={slug} initialUpdatedAt={brandingUpdatedAt} />

      <main
        className={
          chatLayout
            ? 'relative z-[2] flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-[var(--surface)]'
            : `relative z-[2] mx-auto w-full min-w-0 max-w-lg flex-1 overflow-x-hidden px-4 pt-[max(1.25rem,env(safe-area-inset-top))] ${
                hideBottomNav ? 'pb-5' : 'pb-28'
              }`
        }
      >
        {children}
      </main>

      {!hideBottomNav ? (
        <nav
          className="pointer-events-none fixed inset-x-0 bottom-0 z-[2] max-w-[100vw] px-3"
          style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))' }}
          aria-label="Navigation"
        >
          <ul className="pointer-events-auto mx-auto flex max-w-lg items-stretch justify-between rounded-[1.35rem] border border-[var(--border)] bg-[var(--surface)]/95 px-1.5 py-1.5 shadow-[0_10px_32px_rgba(15,23,42,0.18)] backdrop-blur">
            {TABS.map((tab) => {
              const href = `${base}/${tab.href}`
              const active = pathname === href || pathname.startsWith(href + '/')
              const Icon = tab.Icon
              const tabAvatar =
                tab.href === 'profil' && avatar
                  ? avatar
                  : tab.href === 'coach' && coachAvatar
                    ? coachAvatar
                    : null
              return (
                <li key={tab.href} className="flex-1">
                  <Link
                    href={href}
                    className="relative flex flex-col items-center gap-0.5 rounded-2xl px-1 py-1 text-[10px] font-bold"
                    style={{
                      color: active ? primaryColor : mutedNav,
                      background: active ? `${primaryColor}14` : 'transparent',
                    }}
                  >
                    <span className="relative inline-flex h-6 w-6 items-center justify-center">
                      {tabAvatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={tabAvatar}
                          alt=""
                          className="h-6 w-6 rounded-full object-cover"
                          style={{
                            boxShadow: active
                              ? `0 0 0 2px ${primaryColor}`
                              : '0 0 0 1px rgba(0,0,0,0.12)',
                          }}
                        />
                      ) : (
                        <Icon size={22} />
                      )}
                      {tab.href === 'profil' && badge > 0 ? (
                        <span
                          className="absolute -right-2.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold leading-none text-[var(--brand-fg)]"
                          style={{ backgroundColor: 'var(--brand-secondary)' }}
                        >
                          {badge > 9 ? '9+' : badge}
                        </span>
                      ) : null}
                    </span>
                    {tab.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      ) : null}
    </div>
  )
}
