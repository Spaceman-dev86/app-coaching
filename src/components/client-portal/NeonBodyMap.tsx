'use client'

import type { CSSProperties } from 'react'

import type { BodyZoneId } from '@/src/lib/client-portal/qualitiesLand'

const FRONT_ASSET = '/client-portal/body-map-front.png'
const BACK_ASSET = '/client-portal/body-map-back.png'

const FRONT_VB = { w: 355, h: 706 } as const
const BACK_VB = { w: 384, h: 706 } as const

type Props = {
  view: 'front' | 'back'
  color: string
  intensityByZone: Record<BodyZoneId, number>
  selected: BodyZoneId | null
  onSelect: (zone: BodyZoneId) => void
}

type HitZone = { id: BodyZoneId; paths: string[] }

/**
 * Hit-zones Face — polygones serrés sur le PNG 355×706.
 * Gauche / droite en sous-paths séparés pour coller aux muscles.
 */
const FRONT_HIT: HitZone[] = [
  {
    id: 'shoulders',
    paths: [
      'M88 122 L108 118 L124 138 L118 168 L96 172 L78 152 Z',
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
      'M118 348 L152 342 L168 360 L170 430 L162 500 L138 510 L116 470 L112 400 Z',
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

/** Hit-zones Dos — PNG 384×706 (centre ~192). */
const BACK_HIT: HitZone[] = [
  {
    id: 'traps',
    paths: [
      'M152 95 L192 88 L232 95 L238 128 L210 148 L192 142 L174 148 L146 128 Z',
    ],
  },
  {
    id: 'shoulders',
    paths: [
      'M98 128 L128 118 L142 148 L132 178 L108 182 L90 158 Z',
      'M286 128 L256 118 L242 148 L252 178 L276 182 L294 158 Z',
    ],
  },
  {
    id: 'triceps',
    paths: [
      'M88 178 L114 172 L124 210 L118 268 L98 278 L82 238 Z',
      'M296 178 L270 172 L260 210 L266 268 L286 278 L302 238 Z',
    ],
  },
  {
    id: 'forearms',
    paths: [
      'M84 282 L108 274 L116 320 L110 372 L92 382 L76 340 Z',
      'M300 282 L276 274 L268 320 L274 372 L292 382 L308 340 Z',
    ],
  },
  {
    id: 'lats',
    paths: [
      'M128 155 L168 148 L192 152 L192 250 L168 268 L132 248 Z',
      'M256 155 L216 148 L192 152 L192 250 L216 268 L252 248 Z',
    ],
  },
  {
    id: 'lower_back',
    paths: [
      'M158 260 L192 254 L226 260 L228 300 L210 328 L192 322 L174 328 L156 300 Z',
    ],
  },
  {
    id: 'glutes',
    paths: [
      'M138 338 L178 332 L190 350 L186 400 L160 412 L136 388 Z',
      'M246 338 L206 332 L194 350 L198 400 L224 412 L248 388 Z',
    ],
  },
  {
    id: 'hamstrings',
    paths: [
      'M132 418 L170 412 L182 440 L178 510 L156 528 L130 490 Z',
      'M252 418 L214 412 L202 440 L206 510 L228 528 L254 490 Z',
    ],
  },
  {
    id: 'calves',
    paths: [
      'M138 538 L168 530 L176 580 L168 640 L150 652 L136 610 Z',
      'M246 538 L216 530 L208 580 L216 640 L234 652 L248 610 Z',
    ],
  },
]

/** Mannequin anatomique Face/Dos — PNG teinté brand + hit-zones. */
export function NeonBodyMap({ view, color, intensityByZone, selected, onSelect }: Props) {
  const glow = `drop-shadow(0 0 4px ${color}55) drop-shadow(0 0 10px ${color}33)`
  const isBack = view === 'back'
  const asset = isBack ? BACK_ASSET : FRONT_ASSET
  const vb = isBack ? BACK_VB : FRONT_VB
  const hits = isBack ? BACK_HIT : FRONT_HIT

  return (
    <div
      className="relative mx-auto w-full max-w-[240px]"
      style={{ filter: glow }}
      role="img"
      aria-label={isBack ? 'Mannequin dos' : 'Mannequin face'}
    >
      <div
        className="w-full"
        style={{
          aspectRatio: `${vb.w} / ${vb.h}`,
          backgroundColor: color,
          WebkitMaskImage: `url(${asset})`,
          maskImage: `url(${asset})`,
          WebkitMaskSize: 'contain',
          maskSize: 'contain',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center',
          maskPosition: 'center',
        }}
        aria-hidden
      />
      <svg
        viewBox={`0 0 ${vb.w} ${vb.h}`}
        className="absolute inset-0 h-full w-full"
        aria-hidden={false}
      >
        {hits.map(({ id, paths }) => (
          <ZoneGroup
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

function hitStyle(color: string, intensity: number, selected: boolean): CSSProperties {
  return {
    fill: color,
    fillOpacity: selected ? 0.38 : intensity > 0 ? 0.1 + intensity * 0.28 : 0.06,
    stroke: color,
    strokeWidth: selected ? 2.4 : 1.1,
    strokeOpacity: selected ? 0.95 : 0.35,
    cursor: 'pointer',
    transition: 'fill-opacity 120ms ease, stroke-opacity 120ms ease, stroke-width 120ms ease',
  }
}

function ZoneGroup({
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
  const style = hitStyle(color, intensity, selected)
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
