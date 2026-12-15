'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import HeroPhoneScene, { HERO_PHONE_SCREEN } from './HeroPhoneScene'

const POINTS = [
  {
    id: 'profil',
    title: 'Profil public',
    text: 'Ta vitrine, tes offres, tes preuves.',
    detail:
      'Une page à partager : photo, offres et témoignages. Tes prospects te découvrent avant de créer un compte.',
    href: '/plan-marketing-coaching',
    link: 'Voir le profil public',
  },
  {
    id: 'biblio',
    title: 'Bibliothèque partagée',
    text: 'Des exercices entre coachs.',
    detail:
      'Des exercices prêts à l’emploi, partagés entre coachs. Tu réutilises, tu contribues, et ton travail te rapporte des avantages dans l’app.',
    href: '/bibliotheque-exercices-gratuite',
    link: 'Voir la bibliothèque',
  },
  {
    id: 'owner',
    title: 'Devenir propriétaire',
    text: 'Ton app, à ton nom.',
    detail:
      'Avec Studio, tu peux détacher l’app de Krid et rester propriétaire de ta marque et de tes données.',
    href: '/mon-app',
    link: 'Voir Mon app',
  },
] as const

type PointId = (typeof POINTS)[number]['id']

const NAV = [
  { id: 'profil', label: 'Profil', icon: 'user' },
  { id: 'historique', label: 'Historique', icon: 'list' },
  { id: 'home', label: 'Accueil', icon: 'home' },
  { id: 'seance', label: 'Séance', icon: 'dumbbell' },
  { id: 'coach', label: 'Coach', icon: 'users' },
] as const

const WEEK = [
  { id: 'l', label: 'Lundi', short: 'L', title: 'Course endurance', detail: 'Footing · 8 km', minutes: '40 min', progress: 'w-1/3' },
  { id: 'ma', label: 'Mardi', short: 'M', title: 'Force bas du corps', detail: 'Squat · Fentes · 4 séries', minutes: '45 min', progress: 'w-2/5' },
  { id: 'me', label: 'Mercredi', short: 'M', title: 'Yoga flow', detail: 'Mobilité · Souplesse', minutes: '30 min', progress: 'w-1/2' },
  { id: 'j', label: 'Jeudi', short: 'J', title: 'Haut du corps', detail: 'Tractions · Pompes', minutes: '35 min', progress: 'w-3/5' },
  { id: 'v', label: 'Vendredi', short: 'V', title: 'HIIT', detail: 'Intervalles · 8 tours', minutes: '25 min', progress: 'w-1/4' },
  { id: 's', label: 'Samedi', short: 'S', title: 'Vélo', detail: 'Sortie longue · 30 km', minutes: '60 min', progress: 'w-1/5' },
  { id: 'd', label: 'Dimanche', short: 'D', title: 'Récupération', detail: 'Marche · Étirements', minutes: '20 min', progress: 'w-1/6' },
] as const

function todayWeekId() {
  const day = new Date().getDay()
  const index = day === 0 ? 6 : day - 1
  return WEEK[index].id
}

function NavIcon({ name }: { name: (typeof NAV)[number]['icon'] }) {
  const common = {
    viewBox: '0 0 24 24',
    width: 14,
    height: 14,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }
  if (name === 'user') {
    return (
      <svg {...common}>
        <path d="M20 21a8 8 0 1 0-16 0" />
        <path d="M12 13a4 4 0 1 0-4-4 4 4 0 0 0 4 4z" />
      </svg>
    )
  }
  if (name === 'list') {
    return (
      <svg {...common}>
        <path d="M8 7h12M8 12h12M8 17h12" />
        <path d="M4 7h.01M4 12h.01M4 17h.01" />
      </svg>
    )
  }
  if (name === 'home') {
    return (
      <svg {...common}>
        <path d="M4 10.5 12 4l8 6.5" />
        <path d="M6 10v9h12v-9" />
      </svg>
    )
  }
  if (name === 'dumbbell') {
    return (
      <svg {...common}>
        <path d="M6 9v6M18 9v6M6 12h12M3 10v4M21 10v4M8 8v8M16 8v8" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 19c0-2.8 2.2-5 6-5s6 2.2 6 5" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M16 19c1.5-.4 3-1.6 3-4" />
    </svg>
  )
}

type Anchor = {
  x1: number
  y1: number
  x2: number
  y2: number
  popupLeft: number
  popupTop: number
  below: boolean
}

/** Mockup iPhone gris, à l’échelle du hero. Cartes statiques, sortie au survol, fiche reliée. */
export default function HeroPhoneMock() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const phoneRef = useRef<HTMLDivElement>(null)
  const outerRef = useRef<HTMLDivElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<Partial<Record<PointId, HTMLButtonElement | null>>>({})
  const [hoverId, setHoverId] = useState<PointId | null>(null)
  const [openId, setOpenId] = useState<PointId | null>(null)
  const [dayId, setDayId] = useState<(typeof WEEK)[number]['id']>(todayWeekId)
  const [anchor, setAnchor] = useState<Anchor | null>(null)
  const [ready, setReady] = useState(false)
  const [pointerOnPhone, setPointerOnPhone] = useState(false)
  const phoneShown = useRef(false)
  const setPhoneRef = useCallback((node: HTMLDivElement | null) => {
    phoneRef.current = node
    if (node && !phoneShown.current) node.style.opacity = '0'
  }, [])
  const faceOn = pointerOnPhone || openId !== null
  const open = POINTS.find((point) => point.id === openId) ?? null
  const day = WEEK.find((item) => item.id === dayId) ?? WEEK[0]

  useEffect(() => {
    setReady(true)
  }, [])

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const phone = phoneRef.current
      if (!phone) return
      const box = phone.getBoundingClientRect()
      const target = event.target
      const onPhone =
        (target instanceof Node && phone.contains(target)) ||
        (event.clientX >= box.left - 12 &&
          event.clientX <= box.right + 12 &&
          event.clientY >= box.top - 12 &&
          event.clientY <= box.bottom + 12)
      setPointerOnPhone(onPhone)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  const measure = useCallback(() => {
    if (!openId) {
      setAnchor(null)
      return
    }
    const wrap = wrapRef.current
    const card = cardRefs.current[openId]
    const phone = phoneRef.current
    const popup = popupRef.current
    if (!wrap || !card || !phone || !popup) return

    const w = wrap.getBoundingClientRect()
    const c = card.getBoundingClientRect()
    const p = phone.getBoundingClientRect()
    const pop = popup.getBoundingClientRect()
    const below = w.width < 460
    const phoneLeft = p.left - w.left
    const popupLeft = below ? phoneLeft : phoneLeft + p.width - 28
    const popupTop = below
      ? p.height + 18
      : Math.max(8, Math.min(c.top - w.top - 12, w.height - pop.height - 8))
    const cardRight = c.right - w.left
    const y1 = c.top - w.top + c.height / 2

    setAnchor({
      x1: below ? cardRight : Math.min(cardRight, popupLeft - 12),
      y1,
      x2: below ? c.left - w.left + c.width / 2 : popupLeft,
      y2: below ? p.height + 18 : y1,
      popupLeft,
      popupTop,
      below,
    })
  }, [openId])

  useLayoutEffect(() => {
    measure()
  }, [measure, hoverId])

  useEffect(() => {
    if (!openId) return
    window.addEventListener('pointermove', measure)
    return () => window.removeEventListener('pointermove', measure)
  }, [openId, measure])

  useEffect(() => {
    if (!openId) return
    function onPointerDown(event: PointerEvent) {
      const target = event.target
      if (!(target instanceof Node)) return
      if (popupRef.current?.contains(target)) return
      const hitCard = Object.values(cardRefs.current).some((node) => node?.contains(target))
      if (hitCard) return
      setOpenId(null)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [openId])

  return (
    <div ref={wrapRef} className="relative h-[540px] w-full">
      <div className="absolute right-0 top-1/2 z-[1] h-[760px] w-[min(100%,440px)] -translate-y-1/2">
        <div aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 z-0 -translate-x-1/2 -translate-y-1/2">
          <div className="hero-ring-pulse h-[880px] w-[880px] rounded-full border-[3px] border-white" />
        </div>
        {ready ? (
          <HeroPhoneScene outerRef={outerRef} screenRef={phoneRef} shownRef={phoneShown} faceOn={faceOn} />
        ) : null}
        <div className="pointer-events-none absolute inset-0" style={{ transformOrigin: '0 0' }}>
          <div ref={outerRef} className="absolute left-0 top-0" style={{ transformStyle: 'preserve-3d' }}>
          <div
            ref={setPhoneRef}
            className="pointer-events-none absolute left-0 top-0"
            style={{ width: HERO_PHONE_SCREEN.width, height: HERO_PHONE_SCREEN.height }}
            onPointerEnter={() => setPointerOnPhone(true)}
            onPointerLeave={(event) => {
              const next = event.relatedTarget
              if (next instanceof Node && event.currentTarget.contains(next)) return
              setPointerOnPhone(false)
            }}
          >
            <div className="hero-phone-screen pointer-events-auto absolute inset-0 z-20 flex flex-col overflow-visible rounded-[2rem] text-[#1a1a1e]">
            <div className="flex items-center justify-between px-3.5 pt-1.5 text-[9px] font-semibold text-[#6b6570]">
              <span>9:41</span>
              <span className="tracking-tight opacity-70">●●●</span>
            </div>

            <div className="px-3 pb-1 pt-2">
              <p className="text-[13px] font-extrabold leading-tight text-[#9b6bb8]">Bonjour</p>
              <p className="text-[10px] text-[#6b6570]">Aujourd’hui · Accueil</p>
            </div>

            <div className="px-2.5 pb-1.5">
              <p className="px-0.5 text-[8px] font-bold uppercase tracking-wide text-[#6b6570]">Semaine 2</p>
              <div className="mt-1 flex justify-between rounded-xl bg-white/80 px-1 py-1 ring-1 ring-black/5">
                {WEEK.map((item) => {
                  const selected = item.id === dayId
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={selected}
                      aria-label={item.label}
                      onClick={() => setDayId(item.id)}
                      className="flex flex-1 flex-col items-center gap-0.5"
                    >
                      <span
                        className={`grid h-4 w-4 place-items-center rounded-full text-[8px] font-extrabold ${
                          selected ? 'bg-[#9b6bb8] text-white' : 'text-[#1a1a1e]'
                        }`}
                      >
                        {item.short}
                      </span>
                      <span className={`h-1 w-1 rounded-full ${selected ? 'bg-[#9b6bb8]' : 'bg-[#d6c4e8]'}`} />
                    </button>
                  )
                })}
              </div>
            </div>

            <ul className="grid gap-1.5 px-2.5">
              {POINTS.map((point) => {
                const slid = hoverId === point.id || openId === point.id
                return (
                  <li key={point.id} className="relative">
                    <motion.button
                      ref={(node) => {
                        cardRefs.current[point.id] = node
                      }}
                      type="button"
                      onMouseEnter={() => {
                        setHoverId(point.id)
                        setPointerOnPhone(true)
                      }}
                      onMouseLeave={() => setHoverId((current) => (current === point.id ? null : current))}
                      onClick={() => setOpenId(point.id)}
                      animate={{ x: slid ? 26 : 0 }}
                      transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                      className={`relative w-full rounded-xl bg-[#d6c4e8] px-2.5 py-2 text-left ring-1 ring-[#9b6bb8]/25 ${
                        slid ? 'z-20 shadow-[0_6px_12px_rgba(17,24,39,0.08)]' : ''
                      }`}
                    >
                      <p className="text-[11px] font-extrabold leading-tight text-[#1a1a1e]">{point.title}</p>
                      <p className="mt-0.5 text-[9px] leading-snug text-[#6b6570]">{point.text}</p>
                    </motion.button>
                  </li>
                )
              })}
            </ul>

            <div className="mx-2.5 mt-1.5 rounded-xl bg-white px-2.5 py-2 ring-1 ring-black/5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[8px] font-extrabold uppercase tracking-wide text-[#9b6bb8]">Séance du jour</p>
                <p className="text-[8px] font-bold text-[#6b6570]">{day.minutes}</p>
              </div>
              <p className="mt-0.5 text-[11px] font-extrabold leading-tight">{day.title}</p>
              <p className="mt-0.5 text-[9px] text-[#6b6570]">{day.detail}</p>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-[#f3f3f6]">
                <div className={`h-full rounded-full bg-[#9b6bb8] ${day.progress}`} />
              </div>
            </div>

            <div className="mt-auto px-1.5 pb-1.5 pt-1.5">
              <ul
                className="flex items-stretch justify-between rounded-[1rem] border border-black/10 bg-white/95 px-0.5 py-0.5 shadow-[0_8px_20px_rgba(15,23,42,0.08)]"
                aria-hidden
              >
                {NAV.map((tab) => {
                  const active = tab.id === 'home'
                  return (
                    <li key={tab.id} className="flex-1">
                      <span
                        className="flex flex-col items-center gap-0.5 rounded-lg py-1 text-[7px] font-bold"
                        style={{
                          color: active ? '#9b6bb8' : 'rgba(0,0,0,0.4)',
                          background: active ? '#9b6bb814' : 'transparent',
                        }}
                      >
                        <NavIcon name={tab.icon} />
                        {tab.label}
                      </span>
                    </li>
                  )
                })}
              </ul>
              <div className="mx-auto mt-1 h-1 w-16 rounded-full bg-[#1a1a1e]/25" />
            </div>
            </div>
          </div>
        </div>
      </div>
      </div>

      {open && anchor ? (
        <svg className="pointer-events-none absolute left-0 top-0 z-10 overflow-visible" width="1" height="1" aria-hidden>
          <line
            x1={anchor.x1}
            y1={anchor.y1}
            x2={anchor.x2}
            y2={anchor.y2}
            stroke="#9b6bb8"
            strokeWidth="1.5"
          />
          <circle cx={anchor.x1} cy={anchor.y1} r="3" fill="#d6c4e8" stroke="#9b6bb8" />
        </svg>
      ) : null}

      {open ? (
        <div
          ref={popupRef}
          className="absolute z-20 w-[220px] rounded-2xl bg-white p-3 shadow-[0_12px_28px_rgba(17,24,39,0.12)] ring-1 ring-[#d6c4e8]"
          style={
            anchor
              ? { left: anchor.popupLeft, top: anchor.popupTop }
              : { left: 228, top: 24 }
          }
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-extrabold leading-tight text-[#1a1a1e]">{open.title}</p>
            <button
              type="button"
              onClick={() => setOpenId(null)}
              className="shrink-0 text-[11px] font-bold text-[#9b6bb8]"
            >
              Fermer
            </button>
          </div>
          <p className="mt-1.5 text-[12px] leading-snug text-[#6b6570]">{open.detail}</p>
          <Link
            href={open.href}
            className="mt-2 inline-flex text-[12px] font-bold text-[#9b6bb8] underline underline-offset-2"
          >
            {open.link}
          </Link>
        </div>
      ) : null}
    </div>
  )
}
