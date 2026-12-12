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

/**
 * Hit-zones Face — polygones serrés sur le PNG 355×706.
 * Gauche / droite en sous-paths séparés pour coller aux muscles (pas de gros rectangle).
 */
const FRONT_HIT: { id: BodyZoneId; paths: string[] }[] = [
  {
    id: 'shoulders',
    paths: [
      // deltoïde G
      'M88 122 L108 118 L124 138 L118 168 L96 172 L78 152 Z',
      // deltoïde D
      'M267 122 L247 118 L231 138 L237 168 L259 172 L277 152 Z',
    ],
  },
  {
    id: 'pecs',
    paths: [
      'M118 148 L158 142 L177 150 L177 208 L152 218 L122 198 Z',
      'M237 148 L197 142 L178 150 L178 208 L203 218 L233 198 Z',
    ],
  },
  {
    id: 'biceps',
    paths: [
      'M74 168 L96 162 L108 188 L104 248 L88 258 L70 228 Z',
      'M281 168 L259 162 L247 188 L251 248 L267 258 L285 228 Z',
    ],
  },
  {
    id: 'forearms',
    paths: [
      'M72 262 L92 256 L102 290 L98 348 L82 358 L66 320 Z',
      'M283 262 L263 256 L253 290 L257 348 L273 358 L289 320 Z',
    ],
  },
  {
    id: 'abs',
    paths: [
      // colonne abdos (6 packs) sans empiéter sur obliques / quads
      'M152 218 L178 214 L203 218 L206 252 L203 286 L206 318 L178 330 L149 318 L152 286 L149 252 Z',
    ],
  },
  {
    id: 'obliques',
    paths: [
      'M122 220 L150 218 L148 268 L146 318 L128 310 L118 268 Z',
      'M233 220 L205 218 L207 268 L209 318 L227 310 L237 268 Z',
    ],
  },
  {
    id: 'quads',
    paths: [
      // cuisse G (goutte)
      'M118 348 L152 342 L168 360 L170 430 L162 500 L138 510 L116 470 L112 400 Z',
      // cuisse D
      'M237 348 L203 342 L187 360 L185 430 L193 500 L217 510 L239 470 L243 400 Z',
    ],
  },
  {
    id: 'adductors',
    paths: [
      'M158 368 L176 365 L178 430 L176 490 L166 495 L158 450 Z',
      'M197 368 L179 365 L177 430 L179 490 L189 495 L197 450 Z',
    ],
  },
  {
    id: 'tibialis',
    paths: [
      'M126 518 L156 512 L164 560 L160 620 L144 638 L128 600 Z',
      'M229 518 L199 512 L191 560 L195 620 L211 638 L227 600 Z',
    ],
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
        {FRONT_HIT.map(({ id, paths }) => (
          <FrontZoneGroup
            key={id}
            id={id}
            paths={paths}
            color={color}
            intensity={intensityByZone[id]}
            selected={selected === id}
            onSelect={onSelect}
          />
        ))}
      </svg>
    </div>
  )
}

function frontHitStyle(
  color: string,
  intensity: number,
  selected: boolean
): CSSProperties {
  return {
    fill: color,
    // Toujours un léger fill pour démarquer les zones ; plus fort si volume / sélection
    fillOpacity: selected ? 0.38 : intensity > 0 ? 0.1 + intensity * 0.28 : 0.06,
    stroke: color,
    strokeWidth: selected ? 2.4 : 1.1,
    strokeOpacity: selected ? 0.95 : 0.35,
    cursor: 'pointer',
    transition: 'fill-opacity 120ms ease, stroke-opacity 120ms ease, stroke-width 120ms ease',
  }
}

function FrontZoneGroup({
  id,
  paths,
  color,
  intensity,
  selected,
  onSelect,
}: {
  id: BodyZoneId
  paths: string[]
  color: string
  intensity: number
  selected: boolean
  onSelect: (zone: BodyZoneId) => void
}) {
  const style = frontHitStyle(color, intensity, selected)
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={id}
      aria-pressed={selected}
      onClick={() => onSelect(id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(id)
        }
      }}
      style={{ outline: 'none' }}
    >
      {paths.map((d, i) => (
        <path key={`${id}-${i}`} d={d} style={style} />
      ))}
    </g>
  )
}

function Zone({
  id,
  d,
  color,
  intensity,
  selected,
  onSelect,
}: {
  id: BodyZoneId
  d: string
  color: string
  intensity: number
  selected: boolean
  onSelect: (zone: BodyZoneId) => void
}) {
  return (
    <path
      d={d}
      style={zoneStyle(color, intensity, selected, false)}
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
