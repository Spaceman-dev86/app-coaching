import type { SupabaseClient } from '@supabase/supabase-js'

const STORAGE_BUCKET = 'exercise-media'

export function normalizeStoragePath(p: string, bucket = STORAGE_BUCKET) {
  let out = p.trim()
  if (out.startsWith('/')) out = out.slice(1)
  if (out.startsWith(`${bucket}/`)) out = out.slice(bucket.length + 1)
  return out
}

export function getStoragePathFromUrl(raw: string, bucket = STORAGE_BUCKET) {
  try {
    const u = new URL(raw)
    const parts = u.pathname.split('/').filter(Boolean)
    const idx = parts.findIndex((p) => p === 'object')
    if (idx === -1) return null
    const bucketIdx = idx + 2
    if (!parts[bucketIdx] || parts[bucketIdx] !== bucket) return null
    const internal = parts.slice(bucketIdx + 1).join('/')
    return internal || null
  } catch {
    return null
  }
}

export function isPngOrGifMedia(pathOrUrl: string | null | undefined) {
  if (!pathOrUrl) return false
  const withoutQuery = pathOrUrl.split('?')[0] ?? pathOrUrl
  try {
    const pathname = /^https?:\/\//i.test(withoutQuery) ? new URL(withoutQuery).pathname : withoutQuery
    return /\.(png|gif|webp|jpe?g)$/i.test(pathname)
  } catch {
    return /\.(png|gif|webp|jpe?g)$/i.test(withoutQuery)
  }
}

export function isVideoMedia(pathOrUrl: string | null | undefined) {
  if (!pathOrUrl) return false
  const withoutQuery = pathOrUrl.split('?')[0] ?? pathOrUrl
  try {
    const pathname = /^https?:\/\//i.test(withoutQuery) ? new URL(withoutQuery).pathname : withoutQuery
    return /\.(mp4|mov|webm)$/i.test(pathname)
  } catch {
    return /\.(mp4|mov|webm)$/i.test(withoutQuery)
  }
}

/** Force a painted frame for <video preload="metadata"> (white-on-white demos otherwise look empty). */
export function videoPreviewSrc(url: string) {
  if (!url || url.includes('#')) return url
  return `${url}#t=0.1`
}

export async function signExerciseMediaUrl(
  supabase: SupabaseClient,
  rawPathOrUrl: string | null,
  bucket = STORAGE_BUCKET,
) {
  if (!rawPathOrUrl) return null
  const raw = String(rawPathOrUrl).trim()
  if (!raw) return null

  const isHttp = /^https?:\/\//i.test(raw)
  const internalFromUrl = isHttp ? getStoragePathFromUrl(raw, bucket) : null
  const internalPath = internalFromUrl ?? (isHttp ? null : raw)

  if (!internalPath) {
    return raw
  }

  const { data } = await supabase.storage
    .from(bucket)
    .createSignedUrl(normalizeStoragePath(internalPath, bucket), 60 * 60)

  return data?.signedUrl ?? null
}

/** Batch sign — bien plus rapide que N× createSignedUrl sur les listes admin/coach. */
export async function signExerciseMediaUrls(
  supabase: SupabaseClient,
  paths: Array<string | null | undefined>,
  bucket = STORAGE_BUCKET,
): Promise<Map<string, string>> {
  const signedUrlByPath = new Map<string, string>()
  const unique = Array.from(
    new Set(paths.map((p) => (p == null ? '' : String(p).trim())).filter(Boolean)),
  )
  const internalEntries: { original: string; normalized: string }[] = []

  for (const path of unique) {
    const isHttp = /^https?:\/\//i.test(path)
    const internalFromUrl = isHttp ? getStoragePathFromUrl(path, bucket) : null
    const internalPath = internalFromUrl ?? (isHttp ? null : path)

    if (!internalPath) {
      signedUrlByPath.set(path, path)
      continue
    }

    internalEntries.push({
      original: path,
      normalized: normalizeStoragePath(internalPath, bucket),
    })
  }

  const batchSize = 80
  for (let i = 0; i < internalEntries.length; i += batchSize) {
    const batch = internalEntries.slice(i, i + batchSize)
    const { data } = await supabase.storage
      .from(bucket)
      .createSignedUrls(
        batch.map((entry) => entry.normalized),
        60 * 60,
      )

    batch.forEach((entry, index) => {
      const signedUrl = data?.[index]?.signedUrl
      if (signedUrl) signedUrlByPath.set(entry.original, signedUrl)
    })
  }

  return signedUrlByPath
}
