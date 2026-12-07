'use client'

import type { CSSProperties, ReactNode } from 'react'

/** Cadre iPhone réel (même asset / proportions que l’app coach). */
export default function PhoneMockupFrame({
  children,
  className,
  frameSrc = '/mockups/mockup_vide.png',
  frameAlt = '',
  viewportClassName,
  viewportStyle,
  ariaLabel = 'Aperçu page publique',
}: {
  children: ReactNode
  className?: string
  frameSrc?: string
  frameAlt?: string
  viewportClassName?: string
  viewportStyle?: CSSProperties
  ariaLabel?: string
}) {
  return (
    <div className={['relative mx-auto w-full max-w-[300px]', className ?? ''].join(' ')}>
      <div className="relative w-full">
        <div
          className={['absolute z-0 overflow-hidden bg-transparent', viewportClassName ?? ''].join(' ')}
          style={{
            left: '5.2%',
            right: '5.2%',
            top: '2.8%',
            bottom: '2.8%',
            borderRadius: '12%',
            ...viewportStyle,
          }}
          aria-label={ariaLabel}
        >
          <div className="no-scrollbar h-full w-full overflow-hidden bg-[#f7f4fa]">{children}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={frameSrc}
          alt={frameAlt}
          className="pointer-events-none relative z-10 block h-auto w-full select-none"
          draggable={false}
        />
      </div>
    </div>
  )
}
