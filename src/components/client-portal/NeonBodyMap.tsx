'use client'

import type { CSSProperties } from 'react'

import type { BodyZoneId } from '@/src/lib/client-portal/qualitiesLand'

const FRONT_ASSET = '/client-portal/body-map-front.png'
/** Dimensions natives du PNG Face. */
const FRONT_VB = { w: 355, h: 706 } as const

type Props = {
  view: 'front' | 'back'
  color: string
  intensityByZone: Record<BodyZoneId, number>
  selected: BodyZoneId | null
  onSelect: (zone: BodyZoneId) => void
}

function zoneStyle(
  color: string,
  intensity: number,
  selected: boolean,
  hovered: boolean
): CSSProperties {
  const base = intensity > 0 ? 0.28 + intensity * 0.55 : 0.12
  const op = selected ? 1 : hovered ? Math.min(1, base + 0.25) : base
  return {
    fill: selected || intensity > 0 ? color : 'transparent',
    fillOpacity: selected ? 0.45 : intensity > 0 ? 0.15 + intensity * 0.4 : 0.04,
    stroke: color,
    strokeWidth: selected ? 1.8 : 1.15,
    strokeOpacity: op,
    cursor: 'pointer',
    transition: 'fill-opacity 120ms ease, stroke-opacity 120ms ease, stroke-width 120ms ease',
  }
}

/** Hit-zones approx. alignées sur le PNG Face (viewBox 355×706). */
const FRONT_HIT: { id: BodyZoneId; d: string }[] = [
  {
    id: 'shoulders',
    d: 'M78 118c-18 8-28 28-26 48 14-8 28-16 42-20 4-12 8-22 12-30-12-4-20-2-28 2zm199 0c18 8 28 28 26 48-14-8-28-16-42-20-4-12-8-22-12-30 12-4 20-2 28 2z',
  },
  {
    id: 'pecs',
    d: 'M118 148c20-6 40-8 60-8s40 2 60 8c4 28 2 52-8 68-18 8-36 10-52 10s-34-2-52-10c-10-16-12-40-8-68z',
  },
  {
    id: 'biceps',
    d: 'M72 168c-12 16-14 40-10 62 4 18 12 32 20 42 4-28 8-54 10-78-6-10-12-18-20-26zm211 0c12 16 14 40 10 62-4 18-12 32-20 42-4-28-8-54-10-78 6-10 12-18 20-26z',
  },
  {
    id: 'forearms',
    d: 'M78 278c-8 20-8 42-4 62 4 14 10 24 18 30 2-22 4-44 6-64-6-10-12-18-20-28zm199 0c8 20 8 42 4 62-4 14-10 24-18 30-2-22-4-44-6-64 6-10 12-18 20-28z',
  },
  {
    id: 'abs',
    d: 'M148 228c10-2 20-2 30-2s20 0 30 2c4 36 4 72 0 106-8 6-18 8-30 8s-22-2-30-8c-4-34-4-70 0-106z',
  },
  {
    id: 'obliques',
    d: 'M118 232c12 6 18 12 22 20 0 34-4 68-8 96-12-8-20-22-22-40 0-26 4-50 8-76zm119 0c-12 6-18 12-22 20 0 34 4 68 8 96 12-8 20-22 22-40 0-26-4-50-8-76z',
  },
  {
    id: 'quads',
    d: 'M118 360c16 4 30 4 48 4h24c18 0 32 0 48-4 4 48 4 96-4 140-14 10-28 12-48 12h-16c-20 0-34-2-48-12-4-44-8-92-4-140z',
  },
  {
    id: 'adductors',
    d: 'M162 380c8 0 14 0 16 0s8 0 16 0c2 40 2 80 0 116-4 4-10 6-16 6s-12-2-16-6c-2-36-2-76 0-116z',
  },
  {
    id: 'tibialis',
    d: 'M128 520c14 4 28 4 42 4h16c14 0 28 0 42-4 4 36 6 70 2 100-10 12-24 16-42 16h-20c-18 0-32-4-42-16-4-30-2-64 2-100z',
  },
]

/** Mannequin anatomique — Face = asset PNG teinté brand ; Dos = SVG actuel. */
export function NeonBodyMap({ view, color, intensityByZone, selected, onSelect }: Props) {
  const glow = `drop-shadow(0 0 4px ${color}55) drop-shadow(0 0 10px ${color}33)`

  if (view === 'back') {
    return (
      <svg
        viewBox="0 0 200 420"
        className="mx-auto h-auto w-full max-w-[220px]"
        style={{ filter: glow, color }}
        role="img"
        aria-label="Mannequin dos"
      >
        <path
          d="M100 18c14 0 24 10 26 24 2 8 1 16-2 22l8 14c6 4 10 12 10 22v28c0 10-4 18-10 24l4 40c2 14 2 28 0 42l-2 36c-1 12-4 22-10 30l-4 48c-2 16-2 32 2 48l4 28c1 8-2 14-8 16-8 2-14-2-16-10l-6-36c-2-10-4-20-4-30v-20c-2 12-4 24-4 36l-6 36c-2 8-8 12-16 10-6-2-9-8-8-16l4-28c4-16 4-32 2-48l-4-48c-6-8-9-18-10-30l-2-36c-2-14-2-28 0-42l4-40c-6-6-10-14-10-24v-28c0-10 4-18 10-22l8-14c-3-6-4-14-2-22C76 28 86 18 100 18z"
          fill="none"
          stroke={color}
          strokeWidth="1"
          strokeOpacity="0.25"
        />
        <Zone
          id="traps"
          d="M78 52c8-10 14-14 22-14s14 4 22 14c-4 8-10 12-22 14-12-2-18-6-22-14z"
          color={color}
          intensity={intensityByZone.traps}
          selected={selected === 'traps'}
          onSelect={onSelect}
        />
        <Zone
          id="shoulders"
          d="M62 70c-8 2-14 10-14 20 0 6 2 10 6 14 6-8 12-14 20-18-4-6-8-12-12-16zm76 0c8 2 14 10 14 20 0 6-2 10-6 14-6-8-12-14-20-18 4-6 8-12 12-16z"
          color={color}
          intensity={intensityByZone.shoulders}
          selected={selected === 'shoulders'}
          onSelect={onSelect}
        />
        <Zone
          id="triceps"
          d="M52 108c-6 8-8 20-6 32 2 10 6 18 10 24 2-14 4-28 4-42-2-6-4-10-8-14zm96 0c6 8 8 20 6 32-2 10-6 18-10 24-2-14-4-28-4-42 2-6 4-10 8-14z"
          color={color}
          intensity={intensityByZone.triceps}
          selected={selected === 'triceps'}
          onSelect={onSelect}
        />
        <Zone
          id="forearms"
          d="M54 168c-4 10-4 22-2 34 2 8 4 14 8 18 0-12 0-24 2-36-2-6-4-10-8-16zm92 0c4 10 4 22 2 34-2 8-4 14-8 18 0-12 0-24-2-36 2-6 4-10 8-16z"
          color={color}
          intensity={intensityByZone.forearms}
          selected={selected === 'forearms'}
          onSelect={onSelect}
        />
        <Zone
          id="lats"
          d="M72 95c8 4 16 6 28 6s20-2 28-6c2 18 2 36-2 52-8 6-18 8-26 8s-18-2-26-8c-4-16-4-34-2-52z"
          color={color}
          intensity={intensityByZone.lats}
          selected={selected === 'lats'}
          onSelect={onSelect}
        />
        <Zone
          id="lower_back"
          d="M84 150c6 2 10 2 16 2s10 0 16-2c2 12 2 24 0 34-4 4-10 6-16 6s-12-2-16-6c-2-10-2-22 0-34z"
          color={color}
          intensity={intensityByZone.lower_back}
          selected={selected === 'lower_back'}
          onSelect={onSelect}
        />
        <Zone
          id="glutes"
          d="M78 188c8 2 14 4 22 4s14-2 22-4c2 14 0 26-6 34-8 4-16 4-16 4s-8 0-16-4c-6-8-8-20-6-34z"
          color={color}
          intensity={intensityByZone.glutes}
          selected={selected === 'glutes'}
          onSelect={onSelect}
        />
        <Zone
          id="hamstrings"
          d="M80 228c6 2 12 2 20 2s14 0 20-2c2 20 2 40 0 58-6 4-12 4-20 4s-14 0-20-4c-2-18-2-38 0-58z"
          color={color}
          intensity={intensityByZone.hamstrings}
          selected={selected === 'hamstrings'}
          onSelect={onSelect}
        />
        <Zone
          id="calves"
          d="M86 292c4 2 8 2 14 2s10 0 14-2c2 16 4 32 2 46-4 6-8 8-14 8s-10-2-14-8c-2-14 0-30 2-46z"
          color={color}
          intensity={intensityByZone.calves}
          selected={selected === 'calves'}
          onSelect={onSelect}
        />
      </svg>
    )
  }

  return (
    <div
      className="relative mx-auto w-full max-w-[240px]"
      style={{ filter: glow }}
      role="img"
      aria-label="Mannequin face"
    >
      {/* Line-art PNG : luminance blanche → couleur brand via mask */}
      <div
        className="aspect-[355/706] w-full"
        style={{
          backgroundColor: color,
          WebkitMaskImage: `url(${FRONT_ASSET})`,
          maskImage: `url(${FRONT_ASSET})`,
          WebkitMaskSize: 'contain',
          maskSize: 'contain',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center',
          maskPosition: 'center',
        }}
        aria-hidden
      />
      {/* Hit-zones + highlight intensité / sélection */}
      <svg
        viewBox={`0 0 ${FRONT_VB.w} ${FRONT_VB.h}`}
        className="absolute inset-0 h-full w-full"
        aria-hidden={false}
      >
        {FRONT_HIT.map(({ id, d }) => (
          <Zone
            key={id}
            id={id}
            d={d}
            color={color}
            intensity={intensityByZone[id]}
            selected={selected === id}
            onSelect={onSelect}
            hitOnly
          />
        ))}
      </svg>
    </div>
  )
}

function Zone({
  id,
  d,
  color,
  intensity,
  selected,
  onSelect,
  hitOnly = false,
}: {
  id: BodyZoneId
  d: string
  color: string
  intensity: number
  selected: boolean
  onSelect: (zone: BodyZoneId) => void
  /** Overlay PNG : fill discret + hit area, pas de stroke fort. */
  hitOnly?: boolean
}) {
  const style: CSSProperties = hitOnly
    ? {
        fill: selected || intensity > 0 ? color : 'transparent',
        fillOpacity: selected ? 0.28 : intensity > 0 ? 0.08 + intensity * 0.22 : 0,
        stroke: selected ? color : 'none',
        strokeWidth: selected ? 2 : 0,
        strokeOpacity: selected ? 0.85 : 0,
        cursor: 'pointer',
        transition: 'fill-opacity 120ms ease, stroke-opacity 120ms ease',
      }
    : zoneStyle(color, intensity, selected, false)

  return (
    <path
      d={d}
      style={style}
      onClick={() => onSelect(id)}
      role="button"
      tabIndex={0}
      aria-label={id}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(id)
        }
      }}
    />
  )
}
