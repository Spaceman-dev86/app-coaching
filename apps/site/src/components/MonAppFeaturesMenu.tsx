'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState } from 'react'

import { MON_APP_FEATURE_GROUPS, resolveFeatureHref } from '../lib/monAppFeatures'

const triggerClass =
  'rounded-full px-3 py-2 text-sm font-semibold text-black/80 hover:bg-[#f5f5f5] inline-flex items-center gap-1'

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      width={14}
      height={14}
      aria-hidden
      className={['transition-transform', open ? 'rotate-180' : ''].join(' ')}
      fill="currentColor"
    >
      <path d="M5.25 7.5L10 12.25 14.75 7.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function MonAppFeaturesMenuDesktop() {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const panelId = useId()
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function clearCloseTimer() {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
  }

  function scheduleClose() {
    clearCloseTimer()
    closeTimer.current = setTimeout(() => setOpen(false), 160)
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    function onPointerDown(e: PointerEvent) {
      const el = rootRef.current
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

  useEffect(() => () => clearCloseTimer(), [])

  return (
    <div
      ref={rootRef}
      className="relative"
      onMouseEnter={() => {
        clearCloseTimer()
        setOpen(true)
      }}
      onMouseLeave={scheduleClose}
    >
      <div className={triggerClass}>
        <Link href="/mon-app" className="hover:text-[#341c44]" onClick={() => setOpen(false)}>
          Mon app
        </Link>
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-full p-0.5 text-black/55 hover:bg-black/5 hover:text-[#341c44]"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label="Voir les fonctionnalités Mon app"
          onClick={(e) => {
            e.preventDefault()
            setOpen((v) => !v)
          }}
        >
          <Chevron open={open} />
        </button>
      </div>

      {open ? (
        <div
          id={panelId}
          role="dialog"
          aria-label="Fonctionnalités Mon app"
          className="absolute left-1/2 top-full z-[70] mt-2 w-[min(92vw,52rem)] -translate-x-[28%] rounded-[1.5rem] border border-black/10 bg-white p-5 shadow-[0_20px_50px_rgba(52,28,68,0.14)]"
        >
          <div className="flex items-start justify-between gap-4 border-b border-black/5 pb-3">
            <div>
              <div className="text-sm font-extrabold text-[#341c44]">Tout ce que fait Mon app</div>
              <p className="mt-0.5 text-xs text-black/50">
                Seules les pages déjà en ligne sont cliquables
              </p>
            </div>
            <Link
              href="/mon-app"
              className="shrink-0 rounded-full bg-[#f8f6fa] px-3 py-1.5 text-xs font-extrabold text-[#9b6bb8] ring-1 ring-black/10 transition hover:bg-[#9b6bb8]/10"
              onClick={() => setOpen(false)}
            >
              Vue d’ensemble →
            </Link>
          </div>

          <div className="mt-4 grid max-h-[min(70vh,28rem)] gap-5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
            {MON_APP_FEATURE_GROUPS.map((group) => (
              <div key={group.id}>
                <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#9b6bb8]">
                  {group.label}
                </div>
                <ul className="mt-2 grid gap-0.5">
                  {group.features.map((feature) => {
                    const href = resolveFeatureHref(feature)
                    return (
                      <li key={feature.slug}>
                        {href ? (
                          <Link
                            href={href}
                            className="block rounded-xl px-2 py-1.5 transition hover:bg-[#f8f6fa]"
                            onClick={() => setOpen(false)}
                          >
                            <div className="text-sm font-semibold text-[#341c44]">{feature.title}</div>
                            <div className="text-[11px] leading-snug text-black/50">{feature.blurb}</div>
                          </Link>
                        ) : (
                          <div className="rounded-xl px-2 py-1.5">
                            <div className="text-sm font-semibold text-[#341c44]/70">{feature.title}</div>
                            <div className="text-[11px] leading-snug text-black/40">{feature.blurb}</div>
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export function MonAppFeaturesMenuMobile({ onNavigate }: { onNavigate?: () => void }) {
  const [open, setOpen] = useState(false)
  const panelId = useId()

  return (
    <div className="rounded-2xl">
      <div className="flex w-full items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-black/80 hover:bg-[#f5f5f5]">
        <Link href="/mon-app" className="flex-1 text-left" onClick={onNavigate}>
          Mon app
        </Link>
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-full p-1 text-black/55"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label="Voir les fonctionnalités Mon app"
          onClick={() => setOpen((v) => !v)}
        >
          <Chevron open={open} />
        </button>
      </div>

      {open ? (
        <div id={panelId} className="mt-1 space-y-3 border-l-2 border-[#9b6bb8]/25 pl-3">
          {MON_APP_FEATURE_GROUPS.map((group) => (
            <div key={group.id}>
              <div className="px-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-black/40">
                {group.label}
              </div>
              <ul className="mt-1">
                {group.features.map((feature) => {
                  const href = resolveFeatureHref(feature)
                  return (
                    <li key={feature.slug}>
                      {href ? (
                        <Link
                          href={href}
                          className="block rounded-xl px-2 py-1.5 text-sm text-black/75 hover:bg-[#f5f5f5]"
                          onClick={onNavigate}
                        >
                          {feature.title}
                        </Link>
                      ) : (
                        <div className="rounded-xl px-2 py-1.5 text-sm text-black/40">{feature.title}</div>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}
