'use client'

import { useEffect, useRef, useState } from 'react'

import {
  getStoragePathFromUrl,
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
  size?: 'sm' | 'md' | 'lg' | 'fill'
  /** Override object-fit (défaut : contain pour lg/fill, cover sinon). */
  fit?: 'contain' | 'cover'
  /** Zoom léger du média dans le cadre (cover recommandé). */
  zoom?: boolean
  className?: string
  eager?: boolean
  alt?: string
}

function storageKeyFrom(pathOrUrl: string | null | undefined): string | null {
  const raw = pathOrUrl?.trim()
  if (!raw) return null
  if (/^https?:\/\//i.test(raw)) {
    const fromUrl = getStoragePathFromUrl(raw, BUCKET)
    return fromUrl ? normalizeStoragePath(fromUrl, BUCKET) : null
  }
  return normalizeStoragePath(raw, BUCKET)
}

async function resolveSignedUrl(storageKey: string): Promise<string | null> {
  const cached = signedUrlCache.get(storageKey)
  if (cached && cached.expiresAt > Date.now()) return cached.url

  try {
    const supabase = createClient()
    const { data, error } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(storageKey, 60 * 60)
    if (error || !data?.signedUrl) return null
    signedUrlCache.set(storageKey, {
      url: data.signedUrl,
      expiresAt: Date.now() + SIGN_TTL_MS,
    })
    return data.signedUrl
  } catch {
    // Safari iOS : TypeError "Load failed" sur fetch réseau — ne pas remonter.
    return null
  }
}

/**
 * Vignette démo exo — lazy + autoplay muted.
 * Re-signe le path côté client (URLs snapshot figées peuvent expirer).
 * Erreurs réseau (iOS) catchées → placeholder, pas de crash runtime.
 */
export function ExerciseDemoThumb({
  url: urlProp,
  path,
  size = 'sm',
  fit,
  zoom = false,
  className = '',
  eager = false,
  alt = '',
}: Props) {
  const ref = useRef<HTMLSpanElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [active, setActive] = useState(eager)
  const [url, setUrl] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const [resignAttempted, setResignAttempted] = useState(false)

  const storageKey = storageKeyFrom(path) ?? storageKeyFrom(urlProp)
  const mediaHint = path?.trim() || urlProp?.trim() || storageKey
  const initialHttp = urlProp?.trim() && /^https?:\/\//i.test(urlProp.trim()) ? urlProp.trim() : null

  useEffect(() => {
    setFailed(false)
    setResignAttempted(false)
    // Préférer l’URL snapshot si présente — évite N fetch Storage d’un coup sur iPhone.
    setUrl(initialHttp)
  }, [urlProp, path, initialHttp])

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
    if (!active || url || !storageKey) {
      if (active && !url && !storageKey && initialHttp) setUrl(initialHttp)
      return
    }
    let cancelled = false
    void resolveSignedUrl(storageKey)
      .then((signed) => {
        if (cancelled) return
        if (signed) setUrl(signed)
        else if (initialHttp) setUrl(initialHttp)
        else setFailed(true)
      })
      .catch(() => {
        if (cancelled) return
        if (initialHttp) setUrl(initialHttp)
        else setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [active, url, storageKey, initialHttp])

  useEffect(() => {
    const video = videoRef.current
    if (!video || !url || !active) return
    video.muted = true
    const playAttempt = video.play()
    if (playAttempt && typeof playAttempt.catch === 'function') {
      playAttempt.catch(() => {
        /* autoplay bloqué / Load failed iOS — ignorer */
      })
    }
  }, [url, active])

  function handleMediaError() {
    if (!resignAttempted && storageKey) {
      setResignAttempted(true)
      signedUrlCache.delete(storageKey)
      setUrl(null)
      void resolveSignedUrl(storageKey)
        .then((signed) => {
          if (signed) setUrl(signed)
          else setFailed(true)
        })
        .catch(() => setFailed(true))
      return
    }
    setFailed(true)
  }

  const box =
    size === 'fill'
      ? 'flex h-full min-h-[6.5rem] w-full overflow-hidden ring-1 ring-[var(--border)]'
      : size === 'lg'
        ? 'flex h-48 w-full overflow-hidden rounded-xl ring-1 ring-[var(--border)]'
        : size === 'md'
          ? 'inline-flex h-16 w-16 shrink-0 overflow-hidden rounded-lg ring-1 ring-[var(--border)]'
          : 'inline-flex h-10 w-10 shrink-0 overflow-hidden rounded-lg ring-1 ring-[var(--border)]'

  const hasSource = Boolean(urlProp?.trim() || path?.trim() || storageKey)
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

  const resolvedFit =
    fit ??
    (size === 'lg' || size === 'fill' || isPngOrGifMedia(mediaHint) ? 'contain' : 'cover')
  const fitClass = [
    'h-full w-full',
    resolvedFit === 'cover' ? 'object-cover' : 'object-contain',
    zoom ? 'scale-[1.08]' : '',
  ]
    .filter(Boolean)
    .join(' ')
  const idleBg = 'bg-[var(--accent)]'
  const preload = size === 'sm' || size === 'md' ? 'none' : 'metadata'

  if (isVideoMedia(mediaHint)) {
    return (
      <span ref={ref} className={`media-frame ${box} ${className}`}>
        {active && url ? (
          <video
            ref={videoRef}
            src={videoPreviewSrc(url)}
            className={fitClass}
            muted
            playsInline
            loop
            autoPlay
            preload={preload}
            aria-hidden
            onError={handleMediaError}
          />
        ) : (
          <span className={`block h-full w-full ${idleBg}`} aria-hidden />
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
          className={fitClass}
          loading={eager ? 'eager' : 'lazy'}
          onError={handleMediaError}
        />
      ) : (
        <span className={`block h-full w-full ${idleBg}`} aria-hidden />
      )}
    </span>
  )
}
