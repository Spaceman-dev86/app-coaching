import Link from 'next/link'

export type ActivityRingMetric = {
  id: string
  label: string
  value: number
  goal: number
  /** Suffixe affiché après la fraction (ex. SÉANCES). */
  unit: string
  color: string
  href?: string
}

type Props = {
  metrics: [ActivityRingMetric, ActivityRingMetric, ActivityRingMetric]
  title?: string
}

function clampPct(value: number, goal: number) {
  if (goal <= 0) return value > 0 ? 1 : 0
  return Math.max(0, Math.min(1, value / goal))
}

function ringPath(cx: number, cy: number, r: number, pct: number) {
  if (pct <= 0) return ''
  const start = -Math.PI / 2
  const sweep = Math.min(0.9999, pct) * Math.PI * 2
  const end = start + sweep
  const x1 = cx + r * Math.cos(start)
  const y1 = cy + r * Math.sin(start)
  const x2 = cx + r * Math.cos(end)
  const y2 = cy + r * Math.sin(end)
  const large = sweep > Math.PI ? 1 : 0
  return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`
}

/**
 * Jauge triple style Activity Rings — infos client (semaine / programme / bilans).
 */
export function ClientActivityRings({ metrics, title = 'Infos client' }: Props) {
  const size = 148
  const cx = size / 2
  const cy = size / 2
  const stroke = 11
  const gap = 5
  const radii = [
    size / 2 - stroke / 2 - 2,
    size / 2 - stroke / 2 - 2 - (stroke + gap),
    size / 2 - stroke / 2 - 2 - 2 * (stroke + gap),
  ]

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
      <p className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
        {title}
      </p>

      <div className="mt-3 flex items-center gap-4">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="shrink-0"
          aria-hidden
        >
          {metrics.map((m, i) => {
            const r = radii[i]!
            const pct = clampPct(m.value, m.goal)
            const d = ringPath(cx, cy, r, pct)
            return (
              <g key={m.id}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill="none"
                  stroke={m.color}
                  strokeWidth={stroke}
                  strokeOpacity={0.18}
                />
                {d ? (
                  <path
                    d={d}
                    fill="none"
                    stroke={m.color}
                    strokeWidth={stroke}
                    strokeLinecap="round"
                  />
                ) : null}
              </g>
            )
          })}
        </svg>

        <ul className="min-w-0 flex-1 space-y-3">
          {metrics.map((m) => {
            const body = (
              <>
                <p className="text-sm font-semibold text-[color:var(--fg)]">{m.label}</p>
                <p
                  className="text-lg font-extrabold tabular-nums leading-tight"
                  style={{ color: m.color }}
                >
                  {m.value}/{m.goal}{' '}
                  <span className="text-[11px] font-bold tracking-wide">{m.unit}</span>
                </p>
              </>
            )
            return (
              <li key={m.id}>
                {m.href ? (
                  <Link href={m.href} className="block transition hover:opacity-80">
                    {body}
                  </Link>
                ) : (
                  body
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
