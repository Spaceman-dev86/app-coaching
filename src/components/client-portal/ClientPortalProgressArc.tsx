/** Jauge arc type compteur (demi-cercle) — % accomplissement. */

export function ClientPortalProgressArc({
  percent,
  primaryColor,
  size = 180,
  label = 'Accompli',
  done,
  total,
}: {
  percent: number
  primaryColor: string
  size?: number
  label?: string
  done?: number
  total?: number
}) {
  const pct = Math.max(0, Math.min(100, percent))
  const stroke = 14
  const w = size
  const h = Math.round(size * 0.62)
  const cx = w / 2
  const cy = h - stroke / 2 - 4
  const r = (w - stroke) / 2 - 4

  // Demi-cercle supérieur : gauche → droite (sweep 0 = CCW en SVG)
  const leftX = cx - r
  const rightX = cx + r
  const trackPath = `M ${leftX} ${cy} A ${r} ${r} 0 0 1 ${rightX} ${cy}`

  // Progression : 0% = gauche, 100% = droite (sens horaire sur le haut = sweep 1 depuis la gauche)
  const angle = Math.PI * (1 - pct / 100) // π → 0
  const endX = cx + r * Math.cos(angle)
  const endY = cy - r * Math.sin(angle)
  const valuePath =
    pct <= 0 ? '' : `M ${leftX} ${cy} A ${r} ${r} 0 0 1 ${endX} ${endY}`

  return (
    <div className="relative mx-auto flex flex-col items-center" style={{ width: w }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden>
        <path
          d={trackPath}
          fill="none"
          stroke="var(--border)"
          strokeWidth={stroke}
          strokeLinecap="round"
          opacity={0.85}
        />
        {valuePath ? (
          <path
            d={valuePath}
            fill="none"
            stroke={primaryColor}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
        ) : null}
      </svg>
      <div
        className="pointer-events-none absolute inset-x-0 flex flex-col items-center"
        style={{ bottom: 2 }}
      >
        <p className="text-3xl font-extrabold tabular-nums leading-none text-[color:var(--fg)]">
          {pct}%
        </p>
        <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
          {label}
        </p>
        {typeof done === 'number' && typeof total === 'number' ? (
          <p className="mt-0.5 text-xs text-[color:var(--muted)]">
            {done} / {total} séances
          </p>
        ) : null}
      </div>
    </div>
  )
}
