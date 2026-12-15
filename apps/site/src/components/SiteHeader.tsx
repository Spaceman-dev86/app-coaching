'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { kridLogoMarkBlancUrl, kridLogoSiteUrl } from '@/lib/kridBrand'
import { appUrl } from '@/lib/urls'
import { MonAppFeaturesMenuDesktop, MonAppFeaturesMenuMobile } from './MonAppFeaturesMenu'

const tryFreeButtonClass =
  'inline-flex h-11 items-center justify-center rounded-full bg-gradient-to-r from-[#d6c4e8] to-[#341c44] px-5 text-sm font-extrabold text-white shadow-[0_8px_24px_rgba(52,28,68,0.28)] transition hover:opacity-95'

const linkClass = 'rounded-full px-3 py-2 text-sm font-semibold text-black/80 hover:bg-[#f5f5f5]'

function SiteMark() {
  const src = kridLogoMarkBlancUrl()
  return (
    <span
      className="relative inline-flex h-10 w-10 shrink-0 overflow-hidden rounded-[10px] shadow-[0_6px_16px_rgba(107,63,134,0.35)] sm:h-11 sm:w-11"
      aria-hidden
    >
      <span className="absolute inset-0 bg-[linear-gradient(135deg,#d6c4e8_0%,#9b6bb8_46%,#6b3f86_100%)]" />
      <span className="pointer-events-none absolute inset-x-0 top-0 h-[42%] bg-[linear-gradient(180deg,rgba(255,255,255,0.28),transparent)]" />
      {src ? (
        <span className="absolute inset-[18%]">
          <Image src={src} alt="" fill className="object-contain" sizes="44px" unoptimized />
        </span>
      ) : null}
    </span>
  )
}

function MessageIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={22} height={22} aria-hidden className={className}>
      <path
        fill="currentColor"
        d="M12.1 1.9a9.1 9.1 0 0 1 1.35 18.1 9.05 9.05 0 0 1-5.55-.85l-3.7 1.55a.95.95 0 0 1-1.28-1.2l1.2-3.55A9.1 9.1 0 0 1 12.1 1.9Z"
      />
      <rect x="7.1" y="8.85" width="9.9" height="1.85" rx="0.925" fill="white" />
      <rect x="7.1" y="12.55" width="6.6" height="1.85" rx="0.925" fill="white" />
    </svg>
  )
}

export default function SiteHeader() {
  const pathname = usePathname() || '/'
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    function onPointerDown(e: PointerEvent) {
      const el = menuRef.current
      if (!el) return
      if (e.target instanceof Node && !el.contains(e.target)) setOpen(false)
    }
    if (!open) return
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-[60]">
      <div
        ref={menuRef}
        className="pointer-events-auto mx-auto flex max-w-6xl items-start gap-2.5 px-4 pt-4 sm:px-6 lg:px-8"
      >
        <div className="min-w-0 flex-1">
          {/* Même géométrie card ; fond transparent en haut, blanc + ombre au scroll */}
          <div
            className={[
              'flex h-14 items-center justify-between gap-3 rounded-full px-4 transition-all duration-300 ease-out sm:h-[3.75rem] sm:px-5',
              scrolled
                ? 'bg-white shadow-[0_8px_30px_rgba(52,28,68,0.12)] ring-1 ring-black/5'
                : 'bg-transparent shadow-none ring-0',
            ].join(' ')}
          >
            <Link
              href="/"
              aria-label="Krid — accueil"
              className="inline-flex shrink-0 items-center gap-2"
            >
              <SiteMark />
              {kridLogoSiteUrl() ? (
                <span className="relative h-11 w-[7.5rem] sm:h-12 sm:w-36">
                  <Image
                    src={kridLogoSiteUrl()!}
                    alt="Krid"
                    fill
                    className="object-contain object-left"
                    sizes="144px"
                    unoptimized
                    priority
                  />
                </span>
              ) : (
                <span className="text-base font-extrabold tracking-tight text-[#341c44]">Krid</span>
              )}
            </Link>

            <nav className="hidden items-center gap-0.5 lg:flex">
              <MonAppFeaturesMenuDesktop />
              <Link href="/bibliotheque-exercices-gratuite" className={linkClass}>
                Bibliothèque
              </Link>
              <Link href="/plan-marketing-coaching" className={linkClass}>
                Profil public
              </Link>
              <Link href="/nos-offres" className={linkClass}>
                Nos offres
              </Link>
            </nav>

            <div className="flex items-center gap-2">
              <a
                href={appUrl('/signup?mode=login')}
                className="hidden h-10 items-center justify-center rounded-full bg-[#f3eef7] px-4 text-sm font-extrabold text-[#9b6bb8] ring-1 ring-[#9b6bb8]/20 transition hover:bg-[#9b6bb8]/15 sm:inline-flex"
              >
                Connexion
              </a>
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 lg:hidden"
                aria-label="Menu"
                onClick={() => setOpen((v) => !v)}
              >
                <span className="text-lg">{open ? '×' : '☰'}</span>
              </button>
            </div>
          </div>

          {open ? (
            <div
              className={[
                'mt-2 max-h-[min(80vh,40rem)] overflow-y-auto rounded-[1.75rem] px-4 py-3 lg:hidden',
                scrolled
                  ? 'bg-white shadow-[0_12px_40px_rgba(52,28,68,0.12)] ring-1 ring-black/5'
                  : 'bg-white/95 shadow-[0_12px_40px_rgba(52,28,68,0.08)] ring-1 ring-black/5 backdrop-blur',
              ].join(' ')}
            >
              <nav className="flex flex-col gap-1">
                <MonAppFeaturesMenuMobile onNavigate={() => setOpen(false)} />
                <Link href="/bibliotheque-exercices-gratuite" className={linkClass}>
                  Bibliothèque
                </Link>
                <Link href="/plan-marketing-coaching" className={linkClass}>
                  Profil public
                </Link>
                <Link href="/nos-offres" className={linkClass}>
                  Nos offres
                </Link>
                <Link
                  href="/contact"
                  className="mt-1 inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-[#9b6bb8]"
                >
                  <MessageIcon /> Contact
                </Link>
                <a href={appUrl('/signup?mode=login')} className={`${tryFreeButtonClass} mt-2 w-full`}>
                  Connexion
                </a>
              </nav>
            </div>
          ) : null}
        </div>

        {/* Contact toujours hors barre, même place */}
        <Link
          href="/contact"
          aria-label="Contact"
          title="Contact"
          className={[
            'contact-icon-attn mt-0.5 inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-[#9b6bb8] transition sm:mt-1 sm:h-[3.75rem] sm:w-[3.75rem]',
            scrolled
              ? 'bg-white shadow-[0_8px_30px_rgba(52,28,68,0.12)] ring-1 ring-[#9b6bb8]/25 hover:bg-[#9b6bb8]/10'
              : 'bg-transparent ring-1 ring-[#9b6bb8]/35 hover:bg-[#9b6bb8]/10',
          ].join(' ')}
        >
          <MessageIcon />
        </Link>
      </div>
    </header>
  )
}
