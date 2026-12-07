'use client'

import { useEffect, useRef, useState } from 'react'

import {
  isPngOrGifMedia,
  isVideoMedia,
  normalizeStoragePath,
  videoPreviewSrc,
} from '@/src/lib/exerciseMedia'
import { createClient } from '@/src/lib/supabase/client'

const BUCKET = 'exercise-media'

/** Cache navigateur — évite de re-signer à chaque aller-retour liste ↔ fiche. */
const signedUrlCache = new Map<string, { url: string; expiresAt: number }>()
const SIGN_TTL_MS = 50 * 60 * 1000

type Props = {
  url?: string | null
  path?: string | null
  size?: 'sm' | 'md'
  className?: string
  eager?: boolean
  alt?: string
}

async function resolveSignedUrl(path: string): Promise<string | null> {
  const key = normalizeStoragePath(path, BUCKET)
  const cached = signedUrlCache.get(key)
  if (cached && cached.expiresAt > Date.now()) return cached.url

  const supabase = createClient()
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(key, 60 * 60)
  if (error || !data?.signedUrl) return null
  signedUrlCache.set(key, { url: data.signedUrl, expiresAt: Date.now() + SIGN_TTL_MS })
  return data.signedUrl
}

/**
 * Vignette démo exo — lazy + autoplay muted.
 * Signe le path côté client à l’apparition (liste admin/coach sans batch SSR).
 */
export function ExerciseDemoThumb({
  url: urlProp,
  path,
  size = 'sm',
  className = '',
  eager = false,
  alt = '',
}: Props) {
  const ref = useRef<HTMLSpanElement | null>(null)
  const [active, setActive] = useState(eager)
  const [url, setUrl] = useState<string | null>(urlProp?.trim() || null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setUrl(urlProp?.trim() || null)
    setFailed(false)
  }, [urlProp])

  useEffect(() => {
    if (eager || active) return
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      setActive(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setActive(true)
          io.disconnect()
        }
      },
      { rootMargin: '160px 0px', threshold: 0.01 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [eager, active])

  useEffect(() => {
    if (!active || url || !path?.trim()) return
    let cancelled = false
    void resolveSignedUrl(path).then((signed) => {
      if (cancelled) return
      if (signed) setUrl(signed)
      else setFailed(true)
    })
    return () => {
      cancelled = true
    }
  }, [active, url, path])

  const box =
    size === 'md'
      ? 'inline-flex h-16 w-16 shrink-0 overflow-hidden rounded-lg ring-1 ring-[var(--border)]'
      : 'inline-flex h-10 w-10 shrink-0 overflow-hidden rounded-lg ring-1 ring-[var(--border)]'

  const hasSource = Boolean(urlProp?.trim() || path?.trim())
  if (!hasSource || failed) {
    return (
      <span
        className={`media-frame inline-flex items-center justify-center bg-[var(--accent)] text-[10px] font-bold text-[color:var(--muted)] ${box} ${className}`}
        aria-hidden
      >
        —
      </span>
    )
  }

  const source = path ?? url
  if (isVideoMedia(source)) {
    return (
      <span ref={ref} className={`media-frame ${box} ${className}`}>
        {active && url ? (
          <video
            src={videoPreviewSrc(url)}
            className="h-full w-full object-contain"
            muted
            playsInline
            loop
            autoPlay
            preload="metadata"
            aria-hidden
            onError={() => setFailed(true)}
          />
        ) : (
          <span className="block h-full w-full bg-white" aria-hidden />
        )}
      </span>
    )
  }

  return (
    <span ref={ref} className={`media-frame ${box} ${className}`}>
      {active && url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={alt}
          className={
            isPngOrGifMedia(source) ? 'h-full w-full object-contain' : 'h-full w-full object-cover'
          }
          loading={eager ? 'eager' : 'lazy'}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="block h-full w-full bg-white" aria-hidden />
      )}
    </span>
  )
}
