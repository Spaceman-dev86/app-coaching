'use client'

import { useEffect, useMemo, useState } from 'react'

type Props = {
  /** Durée initiale (countdown). */
  seconds: number
  primaryColor: string
  label?: string
  onDone: () => void
  onSkip: () => void
}

function pad2(n: number) {
  return String(n).padStart(2, '0')
}

function formatClock(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${pad2(m)}:${pad2(r)}`
}

function endClockLabel(leftSeconds: number) {
  const end = new Date(Date.now() + leftSeconds * 1000)
  return end.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

/** Minuteur style iPhone — anneau + pause, couleurs DA coach. */
export function ClientRestTimer({
  seconds,
  primaryColor,
  label = 'Minuteur',
  onDone,
  onSkip,
}: Props) {
  const total = Math.max(1, Math.floor(seconds))
  const [left, setLeft] = useState(total)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    setLeft(Math.max(0, Math.floor(seconds)))
    setPaused(false)
  }, [seconds])

  useEffect(() => {
    if (paused) return
    if (left <= 0) {
      onDone()
      return
    }
    const t = window.setTimeout(() => setLeft((v) => v - 1), 1000)
    return () => window.clearTimeout(t)
  }, [left, paused, onDone])

  const pct = left / total
  const size = 220
  const stroke = 6
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const dashOffset = c * (1 - pct)

  const endLabel = useMemo(() => endClockLabel(left), [left])

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-5 shadow-da-sm">
      <p className="text-center text-[11px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
        {label}
      </p>

      <div className="relative mx-auto mt-3" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="block -rotate-90" aria-hidden>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--border)"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={primaryColor}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 1s linear' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
          <p className="flex items-center gap-1 text-xs text-[color:var(--muted)]">
            <span aria-hidden>🔔</span>
            <span>{endLabel}</span>
          </p>
          <p className="mt-1 text-[2.75rem] font-light tabular-nums tracking-tight text-[color:var(--fg)]">
            {formatClock(left)}
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-center gap-10">
        <button
          type="button"
          onClick={onSkip}
          className="flex h-[4.5rem] w-[4.5rem] flex-col items-center justify-center rounded-full bg-[var(--accent)] text-sm font-semibold text-[color:var(--fg)] ring-1 ring-[var(--border)]"
        >
          Annuler
        </button>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="flex h-[4.5rem] w-[4.5rem] flex-col items-center justify-center rounded-full text-sm font-semibold ring-1"
          style={{
            backgroundColor: `${primaryColor}22`,
            color: primaryColor,
            borderColor: `${primaryColor}55`,
          }}
        >
          {paused ? 'Reprendre' : 'Pause'}
        </button>
      </div>
    </div>
  )
}
