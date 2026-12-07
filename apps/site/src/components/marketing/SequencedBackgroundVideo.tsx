'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Enchaîne plusieurs vidéos en boucle sans pause (fond de section).
 * Deux layers : pendant qu’une joue, la suivante est préchargée.
 */
export default function SequencedBackgroundVideo({
  sources,
  className,
  label = 'Vidéo de fond',
}: {
  sources: [string, string, ...string[]]
  className?: string
  label?: string
}) {
  const aRef = useRef<HTMLVideoElement | null>(null)
  const bRef = useRef<HTMLVideoElement | null>(null)
  const indexRef = useRef(0)
  const [active, setActive] = useState<'a' | 'b'>('a')

  const srcKey = sources.join('|')

  useEffect(() => {
    const list = srcKey.split('|').filter(Boolean)
    const a = aRef.current
    const b = bRef.current
    if (!a || !b || list.length < 2) return

    indexRef.current = 0
    setActive('a')
    a.src = list[0]
    b.src = list[1]
    a.load()
    b.load()

    const playSafe = (el: HTMLVideoElement) => {
      const p = el.play()
      if (p && typeof p.catch === 'function') p.catch(() => {})
    }

    playSafe(a)

    function onEnded(current: 'a' | 'b') {
      const nextIndex = (indexRef.current + 1) % list.length
      indexRef.current = nextIndex
      const nextLayer = current === 'a' ? 'b' : 'a'
      const nextEl = nextLayer === 'a' ? aRef.current : bRef.current
      const idleEl = current === 'a' ? aRef.current : bRef.current
      if (!nextEl || !idleEl) return

      nextEl.currentTime = 0
      playSafe(nextEl)
      setActive(nextLayer)

      const preloadIndex = (nextIndex + 1) % list.length
      idleEl.src = list[preloadIndex]
      idleEl.load()
    }

    const onA = () => onEnded('a')
    const onB = () => onEnded('b')
    a.addEventListener('ended', onA)
    b.addEventListener('ended', onB)
    return () => {
      a.removeEventListener('ended', onA)
      b.removeEventListener('ended', onB)
    }
  }, [srcKey])

  return (
    <div className={['absolute inset-0 overflow-hidden', className ?? ''].join(' ')} aria-hidden>
      <video
        ref={aRef}
        className={[
          'absolute inset-0 h-full w-full object-cover transition-opacity duration-500',
          active === 'a' ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
        muted
        playsInline
        preload="auto"
        aria-label={label}
      />
      <video
        ref={bRef}
        className={[
          'absolute inset-0 h-full w-full object-cover transition-opacity duration-500',
          active === 'b' ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
        muted
        playsInline
        preload="auto"
      />
    </div>
  )
}
