'use client'

import Link from 'next/link'
import { type CSSProperties, type ReactNode, useMemo, useState } from 'react'

import { NeonAnatomicalHeart } from '@/src/components/client-portal/NeonAnatomicalHeart'
import { NeonBodyMap } from '@/src/components/client-portal/NeonBodyMap'
import {
  SoftIconDumbbell,
  SoftIconKettlebell,
  SoftIconReps,
} from '@/src/components/design/clientPortalSoftIcons'
import {
  BODY_ZONE_LABELS,
  type BodyZoneId,
  type QualitiesLandData,
} from '@/src/lib/client-portal/qualitiesLand'

type Selection = null | { kind: 'muscle'; zoneId: BodyZoneId } | { kind: 'cardio' }

type Props = {
  slug: string
  primaryColor: string
  data: QualitiesLandData
}

/** Ancrage vertical relatif du trait légende (0–100 % hauteur mannequin). */
const ZONE_ANCHOR_Y: Record<BodyZoneId, number> = {
  traps: 12,
  shoulders: 20,
  pecs: 26,
  biceps: 32,
  lats: 30,
  triceps: 34,
  forearms: 44,
  abs: 40,
  obliques: 42,
  lower_back: 48,
  glutes: 55,
  quads: 62,
  adductors: 64,
  hamstrings: 68,
  calves: 82,
  tibialis: 84,
}

function neonText(color: string, strong = false): CSSProperties {
  return {
    color,
    textShadow: strong
      ? `0 0 6px ${color}, 0 0 14px ${color}88`
      : `0 0 4px ${color}99, 0 0 10px ${color}55`,
  }
}

function MetricTile({
  label,
  value,
  icon,
  accent,
}: {
  label: string
  value: string
  icon?: ReactNode
  accent?: string
}) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 shadow-da-sm">
      <div className="flex items-start gap-1.5">
        {icon ? <div className="mt-0.5 shrink-0">{icon}</div> : null}
        <div className="min-w-0">
          <p className="text-[9px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
            {label}
          </p>
          <p
            className="mt-0.5 text-sm font-extrabold tabular-nums text-[color:var(--fg)]"
            style={accent ? { color: accent } : undefined}
          >
            {value}
          </p>
        </div>
      </div>
    </div>
  )
}

/** Ligne label / valeur — texte néon, pas de fond. */
function NeonStatRow({
  label,
  value,
  color,
  icon,
}: {
  label: string
  value: string
  color: string
  icon?: ReactNode
}) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span className="flex min-w-0 items-center gap-1.5">
        {icon}
        <span className="text-[10px] font-bold uppercase tracking-wide" style={neonText(color)}>
          {label}
        </span>
      </span>
      <span
        className="shrink-0 text-sm font-black tabular-nums"
        style={neonText(color, true)}
      >
        {value}
      </span>
    </div>
  )
}

function NeonMark({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span
      className="inline-flex shrink-0"
      style={{ color, filter: `drop-shadow(0 0 3px ${color})` }}
      aria-hidden
    >
      {children}
    </span>
  )
}

function IconBolt({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path
        d="M9 1 4 9h4l-1 6 5-8H8l1-6Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IconLoop({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path
        d="M3 8a5 5 0 0 1 8.5-3.5M13 3v3h-3"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 8a5 5 0 0 1-8.5 3.5M3 13v-3h3"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IconWeight({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path
        d="M3 6h2v4H3V6Zm8 0h2v4h-2V6ZM5 7.5h6M5 8.5h6"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

function IconClock({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8 5v3.2L10 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

export function ClientQualitiesPageClient({ slug, primaryColor, data }: Props) {
  const [view, setView] = useState<'front' | 'back'>('front')
  const [selected, setSelected] = useState<Selection>(null)

  const muscleDetail = useMemo(() => {
    if (!selected || selected.kind !== 'muscle') return null
    return data.muscles.find((m) => m.zoneId === selected.zoneId) ?? null
  }, [selected, data.muscles])

  function toggleMuscle(zoneId: BodyZoneId) {
    setSelected((prev) =>
      prev?.kind === 'muscle' && prev.zoneId === zoneId ? null : { kind: 'muscle', zoneId }
    )
  }

  function toggleCardio() {
    setSelected((prev) => (prev?.kind === 'cardio' ? null : { kind: 'cardio' }))
  }

  const selectedZone = selected?.kind === 'muscle' ? selected.zoneId : null
  const histBase = `/c/${slug}/historique`

  const legendAnchorY =
    selected?.kind === 'cardio'
      ? 8
      : selected?.kind === 'muscle'
        ? ZONE_ANCHOR_Y[selected.zoneId]
        : 36

  const neonLine = {
    stroke: primaryColor,
    filter: `drop-shadow(0 0 3px ${primaryColor})`,
  }

  return (
    <div className="grid gap-4">
      <div>
        <Link
          href={histBase}
          className="text-xs font-bold text-[color:var(--muted)] hover:text-[color:var(--fg)]"
        >
          ← Historique
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold" style={neonText(primaryColor, true)}>
          Qualités physiques
        </h1>
        <p className="mt-1 text-sm text-[color:var(--muted)]">
          Tape une zone ou le cœur — le détail s’ouvre en légende
        </p>
      </div>

      <div className="relative grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-stretch gap-0">
        <div className="relative min-w-0 pr-1">
          <div className="absolute right-1 top-0 z-10">
            <NeonAnatomicalHeart
              color={primaryColor}
              active={selected?.kind === 'cardio'}
              size={34}
              onClick={toggleCardio}
            />
          </div>
          <NeonBodyMap
            view={view}
            color={primaryColor}
            intensityByZone={data.intensityByZone}
            selected={selectedZone}
            onSelect={toggleMuscle}
          />
          <div className="mt-2 flex justify-center gap-1.5">
            {(
              [
                ['front', 'Face'],
                ['back', 'Dos'],
              ] as const
            ).map(([id, label]) => {
              const on = view === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setView(id)}
                  className="rounded-full px-3 py-1 text-[11px] font-extrabold transition"
                  style={
                    on
                      ? {
                          backgroundColor: 'transparent',
                          color: primaryColor,
                          border: `1px solid ${primaryColor}`,
                          boxShadow: `0 0 10px ${primaryColor}55`,
                          ...neonText(primaryColor, true),
                        }
                      : {
                          backgroundColor: 'transparent',
                          color: 'var(--muted)',
                          border: '1px solid var(--border)',
                        }
                  }
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="relative flex min-h-[220px] min-w-0 flex-col justify-center pl-1">
          {selected ? (
            <>
              <svg
                className="pointer-events-none absolute inset-y-0 -left-1 w-5"
                viewBox="0 0 20 100"
                preserveAspectRatio="none"
                aria-hidden
              >
                <circle
                  cx="2"
                  cy={legendAnchorY}
                  r="2.2"
                  fill={primaryColor}
                  style={{ filter: neonLine.filter }}
                />
                <path
                  d={`M 2 ${legendAnchorY} L 12 ${legendAnchorY} L 18 48`}
                  fill="none"
                  stroke={primaryColor}
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  style={{ filter: neonLine.filter }}
                />
              </svg>

              {/* Légende : pas de fond rempli — texte / traits néon uniquement */}
              <div className="relative ml-3 py-1">
                {selected.kind === 'muscle' ? (
                  <MuscleLegend
                    zoneId={selected.zoneId}
                    detail={muscleDetail}
                    primaryColor={primaryColor}
                  />
                ) : (
                  <CardioLegend
                    cardio={data.cardio}
                    primaryColor={primaryColor}
                    histBase={histBase}
                  />
                )}
              </div>
            </>
          ) : (
            <p
              className="ml-2 px-1 py-4 text-center text-[11px] leading-snug"
              style={neonText(`${primaryColor}aa`)}
            >
              Sélectionne un muscle ou le cœur pour la légende
            </p>
          )}
        </div>
      </div>

      {/* Bilan global — toujours en bas */}
      <section
        className="overflow-hidden rounded-2xl border border-[var(--border)] shadow-da-md"
        style={{
          background: `linear-gradient(145deg, ${primaryColor}18 0%, var(--surface) 55%)`,
        }}
      >
        <div className="border-b border-[var(--border)] px-4 py-3">
          <p className="text-[10px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
            Vue d’ensemble
          </p>
          <h2 className="text-lg font-extrabold text-[color:var(--fg)]">Ton bilan</h2>
          <p className="mt-0.5 text-xs text-[color:var(--muted)]">{data.general.windowLabel}</p>
        </div>
        <div className="grid grid-cols-3 gap-2 p-4">
          <MetricTile
            label="Séances"
            value={String(data.general.sessionCount)}
            icon={<SoftIconDumbbell size={26} />}
          />
          <MetricTile
            label="Séries"
            value={data.general.setsDone > 0 ? String(data.general.setsDone) : '—'}
            icon={<SoftIconReps size={26} />}
          />
          <MetricTile
            label="Tonnage"
            value={data.general.tonnageLabel}
            icon={<SoftIconKettlebell size={26} />}
            accent={primaryColor}
          />
        </div>
        {data.general.topMuscles.length ? (
          <div className="border-t border-[var(--border)] px-4 py-3">
            <p className="text-[10px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
              Muscles stars
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {data.general.topMuscles.map((m) => (
                <span
                  key={m}
                  className="rounded-full px-2.5 py-1 text-[11px] font-extrabold"
                  style={{
                    backgroundColor: `${primaryColor}28`,
                    color: primaryColor,
                    boxShadow: `0 0 8px ${primaryColor}33`,
                  }}
                >
                  {m}
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  )
}

function MuscleLegend({
  zoneId,
  detail,
  primaryColor,
}: {
  zoneId: BodyZoneId
  detail: QualitiesLandData['muscles'][number] | null
  primaryColor: string
}) {
  return (
    <div className="grid gap-3">
      <div>
        <p className="text-[9px] font-extrabold uppercase tracking-[0.14em]" style={neonText(primaryColor)}>
          Légende
        </p>
        <h2 className="mt-0.5 truncate text-lg font-extrabold" style={neonText(primaryColor, true)}>
          {BODY_ZONE_LABELS[zoneId]}
        </h2>
      </div>

      {detail ? (
        <>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wide" style={neonText(primaryColor)}>
              Volume
            </span>
            <span className="text-2xl font-black tabular-nums" style={neonText(primaryColor, true)}>
              {detail.percent}%
            </span>
          </div>
          <div
            className="h-px w-full"
            style={{
              background: `linear-gradient(90deg, ${primaryColor}, transparent)`,
              boxShadow: `0 0 6px ${primaryColor}`,
            }}
          />
          <div className="grid gap-2">
            <NeonStatRow
              label="Séries"
              value={String(detail.setsDone)}
              color={primaryColor}
              icon={
                <NeonMark color={primaryColor}>
                  <IconLoop />
                </NeonMark>
              }
            />
            <NeonStatRow
              label="Séances"
              value={String(detail.sessionCount)}
              color={primaryColor}
              icon={
                <NeonMark color={primaryColor}>
                  <IconBolt />
                </NeonMark>
              }
            />
            <NeonStatRow
              label="Tonnage"
              value={detail.tonnageLabel}
              color={primaryColor}
              icon={
                <NeonMark color={primaryColor}>
                  <IconWeight />
                </NeonMark>
              }
            />
          </div>

          {detail.topExercises.length ? (
            <div className="grid gap-1.5">
              <p
                className="text-[9px] font-extrabold uppercase tracking-[0.14em]"
                style={neonText(primaryColor)}
              >
                Top exos
              </p>
              <ul className="grid gap-1">
                {detail.topExercises.slice(0, 3).map((ex) => (
                  <li key={ex.name} className="flex items-baseline justify-between gap-2">
                    <span className="min-w-0 truncate text-[12px] font-semibold" style={neonText(primaryColor)}>
                      {ex.name}
                    </span>
                    <span className="shrink-0 text-[11px] font-bold tabular-nums" style={neonText(primaryColor)}>
                      {ex.setsDone}s
                      {ex.tonnageKg > 0
                        ? ` · ${ex.tonnageKg >= 1000 ? `${(ex.tonnageKg / 1000).toFixed(1)}t` : `${Math.round(ex.tonnageKg)}kg`}`
                        : ''}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </>
      ) : (
        <p className="text-xs" style={neonText(`${primaryColor}bb`)}>
          Pas encore de volume sur cette zone.
        </p>
      )}
    </div>
  )
}

function CardioLegend({
  cardio,
  primaryColor,
  histBase,
}: {
  cardio: QualitiesLandData['cardio']
  primaryColor: string
  histBase: string
}) {
  return (
    <div className="grid gap-3">
      <div>
        <p className="text-[9px] font-extrabold uppercase tracking-[0.14em]" style={neonText(primaryColor)}>
          Légende
        </p>
        <h2 className="mt-0.5 text-lg font-extrabold" style={neonText(primaryColor, true)}>
          Cardio · Crossfit
        </h2>
      </div>
      <div
        className="h-px w-full"
        style={{
          background: `linear-gradient(90deg, ${primaryColor}, transparent)`,
          boxShadow: `0 0 6px ${primaryColor}`,
        }}
      />
      <div className="grid gap-2">
        <NeonStatRow
          label="Blocs"
          value={String(cardio.blockCount)}
          color={primaryColor}
          icon={
            <NeonMark color={primaryColor}>
              <IconBolt />
            </NeonMark>
          }
        />
        <NeonStatRow
          label="Durée"
          value={cardio.durationLabel ?? '—'}
          color={primaryColor}
          icon={
            <NeonMark color={primaryColor}>
              <IconClock />
            </NeonMark>
          }
        />
      </div>
      {cardio.recent.length ? (
        <ul className="grid gap-1.5">
          {cardio.recent.slice(0, 4).map((b, i) => (
            <li key={`${b.runId}-${i}`}>
              <Link
                href={`${histBase}/seance/${b.runId}`}
                className="flex items-baseline justify-between gap-2 text-[12px] transition hover:opacity-80"
              >
                <span className="min-w-0 truncate font-semibold" style={neonText(primaryColor)}>
                  {b.title}
                </span>
                <span className="shrink-0 text-[11px] font-bold" style={neonText(primaryColor)}>
                  {[b.whenLabel, b.durationLabel].filter(Boolean).join(' · ')}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs" style={neonText(`${primaryColor}bb`)}>
          Aucun bloc Crossfit dans ton historique récent.
        </p>
      )}
    </div>
  )
}
