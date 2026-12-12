'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'

import { DaIntStepper } from '@/src/components/admin/DaTimeStepper'
import { Button, daSelectClass } from '@/src/components/ui'
import { clientPortalBrandStyle } from '@/src/lib/coach/clientBrandTheme'
import {
  formatSecondsToMmSs,
  normalizeFlexibleMmSs,
  parseMmSsToSeconds,
} from '@/src/lib/prescription/timeHelpers'
import {
  BLOCK_TIMER_KIND_LABEL,
  BLOCK_TIMER_KINDS,
  defaultAlertSeconds,
  defaultTimerConfig,
  type BlockTimerConfig,
  type BlockTimerKind,
} from '@/src/lib/blocks/timerConfig'

type Props = {
  open: boolean
  initial: BlockTimerConfig | null
  onClose: () => void
  onSave: (config: BlockTimerConfig | null) => void
  /**
   * App client : brand coach (le portal body n’hérite pas du shell).
   * Admin/coach : omis → tokens page / mist Trainly.
   */
  brandColor?: string
  brandFg?: string
}

/** Chrome dark pour le portal body — sans écraser `--brand` (sauf si brandColor fourni). */
const PORTAL_SURFACE_STYLE = {
  ['--page-bg']: '#0c0c0d',
  ['--bg']: '#0c0c0d',
  ['--surface']: '#161618',
  ['--accent']: '#1f1f22',
  ['--fg']: '#f4f4f5',
  ['--muted']: 'rgba(244, 244, 245, 0.72)',
  ['--border']: 'rgba(255, 255, 255, 0.12)',
  ['--btn-secondary-bg']: '#161618',
  ['--btn-secondary-fg']: 'var(--brand)',
  ['--btn-secondary-ring']: 'color-mix(in srgb, var(--brand) 45%, transparent)',
  ['--btn-secondary-hover']: '#1f1f22',
  ['--radius-sm']: '12px',
  ['--radius-md']: '16px',
  ['--radius-lg']: '24px',
} as CSSProperties

const timeInputClass =
  'box-border h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--page-bg)] px-3 py-2 text-sm tabular-nums text-[color:var(--fg)] outline-none focus:border-[var(--brand)] max-[1099px]:h-14'

function TimeField({
  label,
  seconds,
  onChangeSeconds,
}: {
  label: string
  seconds: number
  onChangeSeconds: (s: number) => void
}) {
  const committed = formatSecondsToMmSs(Math.max(0, seconds))
  const [draft, setDraft] = useState(committed)
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (!focused) setDraft(committed)
  }, [committed, focused])

  function commit(raw: string) {
    const next = normalizeFlexibleMmSs(raw, seconds)
    setDraft(next)
    const sec = parseMmSsToSeconds(next)
    onChangeSeconds(sec != null ? sec : Math.max(0, seconds))
  }

  return (
    <label className="grid gap-1.5">
      <span className="text-xs font-semibold text-[color:var(--muted)]">{label}</span>
      <input
        value={focused ? draft : committed}
        onFocus={() => {
          setFocused(true)
          setDraft(committed)
        }}
        onChange={(e) => {
          const raw = e.target.value.replace(/[^\d:.,]/g, '')
          setDraft(raw)
        }}
        onBlur={() => {
          setFocused(false)
          commit(draft)
        }}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return
          e.preventDefault()
          ;(e.currentTarget as HTMLInputElement).blur()
        }}
        placeholder="mm:ss"
        inputMode="decimal"
        enterKeyHint="done"
        className={timeInputClass}
        aria-label={label}
      />
    </label>
  )
}

function AlertSection({
  alertEverySeconds,
  onChange,
}: {
  alertEverySeconds: number | null | undefined
  onChange: (next: number | null) => void
}) {
  const enabled = alertEverySeconds != null && alertEverySeconds > 0

  return (
    <div className="grid gap-2 rounded-[var(--radius-md)] bg-[var(--page-bg)] p-3 ring-1 ring-[var(--border)]">
      <label className="inline-flex items-center gap-2 text-sm text-[color:var(--fg)]">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => {
            onChange(e.target.checked ? defaultAlertSeconds() : null)
          }}
          className="accent-[var(--brand)]"
        />
        <span className="font-semibold">Alerte</span>
        <span className="text-[11px] text-[color:var(--muted)]">ex. toutes les 3 min</span>
      </label>
      {enabled ? (
        <TimeField
          label="Toutes les"
          seconds={alertEverySeconds!}
          onChangeSeconds={(s) => onChange(s > 0 ? s : defaultAlertSeconds())}
        />
      ) : null}
    </div>
  )
}

export function BlockTimerDialog({
  open,
  initial,
  onClose,
  onSave,
  brandColor,
  brandFg,
}: Props) {
  const [kind, setKind] = useState<BlockTimerKind>(initial?.kind ?? 'countdown')
  const [config, setConfig] = useState<BlockTimerConfig>(initial ?? defaultTimerConfig('countdown'))
  const [mounted, setMounted] = useState(false)
  const clientBrand = Boolean(brandColor?.trim())

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (!open) return
    const next = initial ?? defaultTimerConfig('countdown')
    setKind(next.kind)
    setConfig(next)
  }, [open, initial])

  if (!open || !mounted) return null

  function changeKind(next: BlockTimerKind) {
    setKind(next)
    setConfig(defaultTimerConfig(next))
  }

  function patch<K extends BlockTimerKind>(
    k: K,
    nextPatch: Partial<Extract<BlockTimerConfig, { kind: K }>>,
  ) {
    setConfig((prev) => {
      if (prev.kind !== k) return prev
      return { ...prev, ...nextPatch } as BlockTimerConfig
    })
  }

  const overlayStyle = {
    ...PORTAL_SURFACE_STYLE,
    ...(clientBrand
      ? {
          ...clientPortalBrandStyle(brandColor!.trim()),
          ...(brandFg?.trim()
            ? {
                ['--brand-fg']: brandFg.trim(),
                ['--icon-solid-fg']: brandFg.trim(),
              }
            : {}),
        }
      : {}),
  } as CSSProperties

  return createPortal(
    <div
      className="da-vv-overlay z-[9999] text-[color:var(--fg)]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="block-timer-title"
      data-builder-chrome=""
      data-theme="dark"
      style={overlayStyle}
      onPointerDown={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
        aria-label="Fermer"
        onClick={onClose}
      />
      <div className="absolute left-1/2 top-1/2 z-10 w-[min(420px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2">
        <div className="da-vv-dialog overflow-y-auto rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] shadow-da-md">
          <div className="border-b border-[var(--border)] px-4 py-3">
            <h2 id="block-timer-title" className="text-sm font-bold text-[color:var(--fg)]">
              Minuteur du bloc
            </h2>
            <p className="mt-0.5 text-[11px] text-[color:var(--muted)]">
              Config structurée pour le chrono client
            </p>
          </div>

          <div className="grid gap-4 p-4">
            <label className="grid gap-1">
              <span className="text-xs font-semibold text-[color:var(--muted)]">Type</span>
              <select
                value={kind}
                onChange={(e) => changeKind(e.target.value as BlockTimerKind)}
                className={daSelectClass}
              >
                {BLOCK_TIMER_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {BLOCK_TIMER_KIND_LABEL[k]}
                  </option>
                ))}
              </select>
            </label>

            {config.kind === 'countdown' ? (
              <div className="grid gap-3">
                <TimeField
                  label="Durée"
                  seconds={config.duration_seconds}
                  onChangeSeconds={(duration_seconds) =>
                    patch('countdown', { duration_seconds })
                  }
                />
                <AlertSection
                  alertEverySeconds={config.alert_every_seconds}
                  onChange={(alert_every_seconds) =>
                    patch('countdown', { alert_every_seconds })
                  }
                />
              </div>
            ) : null}

            {config.kind === 'stopwatch' ? (
              <div className="grid gap-3">
                <p className="rounded-[var(--radius-md)] bg-[var(--page-bg)] px-3 py-3 text-center text-[12px] text-[color:var(--muted)] ring-1 ring-[var(--border)]">
                  Chronomètre libre — compte en avant, sans durée fixe.
                </p>
                <AlertSection
                  alertEverySeconds={config.alert_every_seconds}
                  onChange={(alert_every_seconds) =>
                    patch('stopwatch', { alert_every_seconds })
                  }
                />
              </div>
            ) : null}

            {config.kind === 'circuit' ? (
              <div className="grid gap-3">
                <DaIntStepper
                  label="For"
                  value={String(config.rounds)}
                  min={1}
                  onChange={(raw) => {
                    const n = Number.parseInt(raw || '1', 10)
                    patch('circuit', { rounds: Number.isFinite(n) && n >= 1 ? n : 1 })
                  }}
                />
                <TimeField
                  label="Work"
                  seconds={config.work_seconds}
                  onChangeSeconds={(work_seconds) => patch('circuit', { work_seconds })}
                />
                <TimeField
                  label="Rest"
                  seconds={config.rest_seconds}
                  onChangeSeconds={(rest_seconds) => patch('circuit', { rest_seconds })}
                />
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border)] pt-3">
              <Button type="button" variant="secondary" size="sm" onClick={onClose}>
                Annuler
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  onSave(null)
                  onClose()
                }}
              >
                Effacer
              </Button>
              {clientBrand ? (
                <button
                  type="button"
                  className="rounded-xl px-3 py-2.5 text-sm font-bold on-brand shadow-da-sm"
                  style={{ backgroundColor: brandColor!.trim() }}
                  onClick={() => {
                    onSave(config)
                    onClose()
                  }}
                >
                  Valider
                </button>
              ) : (
                <Button
                  type="button"
                  variant="mist"
                  size="sm"
                  onClick={() => {
                    onSave(config)
                    onClose()
                  }}
                >
                  Valider
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
