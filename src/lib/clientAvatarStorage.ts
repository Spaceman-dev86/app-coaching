const BUCKET = 'coach-branding'

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
}

export function clientAvatarBucket() {
  return BUCKET
}

export function clientAvatarStoragePath(clientId: string, mimeType: string) {
  const normalized = mimeType === 'image/jpg' ? 'image/jpeg' : mimeType
  const ext = MIME_TO_EXT[normalized] ?? MIME_TO_EXT[mimeType] ?? 'jpg'
  return `client-avatars/${clientId}/avatar.${ext}`
}

export function isAllowedClientAvatarMime(mimeType: string) {
  return mimeType in MIME_TO_EXT || mimeType === ''
}

export const MAX_CLIENT_AVATAR_BYTES = 5 * 1024 * 1024
