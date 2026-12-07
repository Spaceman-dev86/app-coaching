'use client'

import { useMemo, useState } from 'react'

import { ShowroomTag } from '@/src/components/showroom/ShowroomTag'
import { showroomTagStyle } from '@/src/lib/coach/clientBrandTheme'
import { Card, Muted } from '@/src/components/ui'

const SAMPLE_BRANDS = [
  { id: 'krid-blue', label: 'Studio KRID', hex: '#002058' },
  { id: 'lavande', label: 'Lavande Trainly', hex: '#d6c4e8' },
  { id: 'violet', label: 'Violet light', hex: '#9b6bb8' },
  { id: 'coral', label: 'Corail', hex: '#e07a5f' },
  { id: 'mint', label: 'Menthe claire', hex: '#9fe0c5' },
  { id: 'noir', label: 'Noir soft', hex: '#1a1a1e' },
] as const

const SAMPLE_TAGS = ['Force', 'Remise en forme', 'Maison', 'Suivi', '9 semaines']

/**
 * Canon pastilles showroom — solid = brand + brand-fg (comme CTA « Je suis intéressé »).
 */
export function ShowroomTagDesignDemo() {
  const [brand, setBrand] = useState<string>(SAMPLE_BRANDS[0].hex)
  const solid = useMemo(() => showroomTagStyle(brand, 'solid'), [brand])

  return (
    <div className="grid gap-4">
      <Card className="rounded-[var(--radius-lg)] p-5 ring-1 ring-[var(--border)]">
        <p className="text-sm font-extrabold text-[color:var(--fg)]">Canon showroom</p>
        <Muted className="mt-1">
          Solid = défaut : fill couleur coach + encre contrastée (
          <code>contrastBrandFg</code>
          ) — même logique que le CTA « Je suis intéressé ». Brand sombre → texte blanc ; brand
          claire → encre sombre.
        </Muted>

        <div className="mt-4 flex flex-wrap gap-2">
          {SAMPLE_BRANDS.map((b) => {
            const active = brand.toLowerCase() === b.hex.toLowerCase()
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setBrand(b.hex)}
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ring-1 transition ${
                  active
                    ? 'ring-[var(--brand)] text-[color:var(--fg)]'
                    : 'ring-[var(--border)] text-[color:var(--muted)] hover:text-[color:var(--fg)]'
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full ring-1 ring-black/20"
                  style={{ background: b.hex }}
                  aria-hidden
                />
                {b.label}
              </button>
            )
          })}
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="rounded-[var(--radius-md)] bg-[var(--surface)] p-4 ring-1 ring-[var(--border)]">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
              Solid · surface
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {SAMPLE_TAGS.map((t) => (
                <ShowroomTag key={t} brandColor={brand} tone="solid" size="md">
                  {t}
                </ShowroomTag>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-[color:var(--muted)]">
              bg <code>{solid.background}</code> · fg <code>{solid.color}</code>
            </p>
          </div>

          <div
            className="rounded-[var(--radius-md)] p-4"
            style={{
              background:
                'linear-gradient(135deg, #0c0c0e 0%, #1a1a22 55%, #2a2438 100%)',
            }}
          >
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-white/55">
              Solid · fond photo / carbon
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {SAMPLE_TAGS.map((t) => (
                <ShowroomTag key={t} brandColor={brand} tone="solid" size="md">
                  {t}
                </ShowroomTag>
              ))}
            </div>
          </div>

          <div className="rounded-[var(--radius-md)] bg-[var(--surface)] p-4 ring-1 ring-[var(--border)]">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
              Tailles
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <ShowroomTag brandColor={brand} size="xs">
                xs · carte phone
              </ShowroomTag>
              <ShowroomTag brandColor={brand} size="sm">
                sm · sheet phone
              </ShowroomTag>
              <ShowroomTag brandColor={brand} size="md">
                md · desktop
              </ShowroomTag>
              <ShowroomTag brandColor={brand} size="lg">
                lg · header
              </ShowroomTag>
            </div>
          </div>

          <div className="rounded-[var(--radius-md)] bg-[var(--surface)] p-4 ring-1 ring-[var(--border)]">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
              Réf. CTA
            </p>
            <button
              type="button"
              className="mt-3 rounded-xl px-4 py-2.5 text-sm font-bold"
              style={{ background: brand, color: solid.color }}
            >
              Je suis intéressé
            </button>
            <p className="mt-3 text-[11px] text-[color:var(--muted)]">
              Même couple couleur / encre que les pastilles.
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs text-[color:var(--muted)]">
          Code : <code>ShowroomTag</code> · <code>showroomTagStyle(brand, &apos;solid&apos;)</code>
        </p>
      </Card>
    </div>
  )
}
