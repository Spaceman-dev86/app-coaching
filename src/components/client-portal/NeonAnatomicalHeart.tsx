'use client'

type Props = {
  color: string
  active?: boolean
  size?: number
  onClick?: () => void
  className?: string
}

/** Cœur anatomique line-art néon (brand). */
export function NeonAnatomicalHeart({
  color,
  active = false,
  size = 36,
  onClick,
  className,
}: Props) {
  const opacity = active ? 1 : 0.55
  const glow = active
    ? `drop-shadow(0 0 6px ${color}) drop-shadow(0 0 12px ${color}88)`
    : `drop-shadow(0 0 3px ${color}66)`

  return (
    <button
      type="button"
      onClick={onClick}
      className={className}
      aria-label="Cardio"
      aria-pressed={active}
      style={{
        color,
        filter: glow,
        opacity,
        lineHeight: 0,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        {/* Ventricules + oreillettes (simplifié) */}
        <path
          d="M32 54c-1.2 0-18-11.2-22.5-22.4C6.2 24.2 9.5 14 18.2 12.2c5-.9 9.2 1.6 11.8 5.2C32.6 13.8 36.8 11.3 41.8 12.2 50.5 14 53.8 24.2 50.5 31.6 46 42.8 33.2 54 32 54z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
          fill={active ? `${color}33` : 'none'}
        />
        {/* Aorte / artères */}
        <path
          d="M28 14.5c0-4 2.2-7.5 5.5-9M36.5 14c.8-3.5 3.2-6.2 6.5-7.2"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M34 5.5v6.5M42.5 7v5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Coronaires */}
        <path
          d="M26 28c4 2 7 6 8 11M38 26c-2.5 4-3 9-2.5 13"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.85"
        />
        <path
          d="M22 34c3 .5 5.5 2 7 4.5M42 33c-2.5 1-4.5 3-5.5 5.5"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
    </button>
  )
}
