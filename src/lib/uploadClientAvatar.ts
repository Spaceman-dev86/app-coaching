import {
  clientAvatarBucket,
  clientAvatarStoragePath,
  isAllowedClientAvatarMime,
  MAX_CLIENT_AVATAR_BYTES,
} from './clientAvatarStorage'
import { createServiceRoleClient } from './supabase/serviceRole'

type UploadResult =
  | { ok: true; imageUrl: string; storagePath: string }
  | { ok: false; error: string }

/** Upload avatar client → URL publique (même bucket branding, préfixe client-avatars/). */
export async function uploadClientAvatarImage(
  clientId: string,
  file: File
): Promise<UploadResult> {
  const mimeType = file.type && file.type !== 'image/jpg' ? file.type : 'image/jpeg'
  if (!isAllowedClientAvatarMime(file.type || 'image/jpeg')) {
    return { ok: false, error: 'Format accepté : JPG, PNG, WebP ou GIF.' }
  }
  if (file.size > MAX_CLIENT_AVATAR_BYTES) {
    return { ok: false, error: 'Image trop lourde (max 5 Mo).' }
  }

  const service = createServiceRoleClient()
  if (!service) {
    return {
      ok: false,
      error:
        'Upload impossible : ajoute SUPABASE_SERVICE_ROLE_KEY dans .env.local puis redémarre le serveur.',
    }
  }

  const storagePath = clientAvatarStoragePath(clientId, mimeType)
  const fileBytes = new Uint8Array(await file.arrayBuffer())

  await service.storage.from(clientAvatarBucket()).remove([
    `client-avatars/${clientId}/avatar.jpg`,
    `client-avatars/${clientId}/avatar.png`,
    `client-avatars/${clientId}/avatar.webp`,
    `client-avatars/${clientId}/avatar.gif`,
  ])

  const { error: uploadError } = await service.storage
    .from(clientAvatarBucket())
    .upload(storagePath, fileBytes, {
      contentType: mimeType,
      upsert: true,
    })

  if (uploadError) {
    return { ok: false, error: uploadError.message ?? 'Échec du téléversement.' }
  }

  const { data: publicUrlData } = service.storage
    .from(clientAvatarBucket())
    .getPublicUrl(storagePath)
  const imageUrl = String(publicUrlData?.publicUrl ?? '').trim()
  if (!imageUrl) {
    return { ok: false, error: 'Impossible de générer l’URL publique.' }
  }

  const withBust = `${imageUrl}${imageUrl.includes('?') ? '&' : '?'}v=${Date.now()}`
  return { ok: true, imageUrl: withBust, storagePath }
}
