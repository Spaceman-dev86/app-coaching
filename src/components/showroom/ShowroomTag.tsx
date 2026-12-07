import type { CSSProperties, ReactNode } from 'react'

import {
  showroomTagStyle,
  type ShowroomTagTone,
} from '@/src/lib/coach/clientBrandTheme'

const SIZE_CLASS = {
  xs: 'px-1.5 py-0.5 text-[9px]',
  sm: 'px-2 py-0.5 text-[9px]',
  md: 'px-2.5 py-1 text-xs',
  lg: 'px-3 py-1 text-sm',
} as const

export type ShowroomTagSize = keyof typeof SIZE_CLASS

type Props = {
  children: ReactNode
  brandColor: string
  tone?: ShowroomTagTone
  size?: ShowroomTagSize
  className?: string
  style?: CSSProperties
}

/**
 * Pastille showroom / app client — couleur coach.
 * Canon : solid (fill brand + brand-fg, comme CTA « Je suis intéressé »).
 */
export function ShowroomTag({
  children,
  brandColor,
  tone = 'solid',
  size = 'md',
  className = '',
  style,
}: Props) {
  const tagStyle = showroomTagStyle(brandColor, tone)
  return (
    <span
      className={`inline-flex max-w-full items-center truncate rounded-full font-bold tracking-wide ${SIZE_CLASS[size]} ${className}`.trim()}
      style={{ ...tagStyle, ...style }}
    >
      {children}
    </span>
  )
}
