import { ImageResponse } from 'next/og'

import { kridLogoMarkBlancUrl } from '@/lib/kridBrand'

export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

/** Même favicon que l’app : pastille dégradé + logo blanc. */
export default async function Icon() {
  const logoUrl = kridLogoMarkBlancUrl()
  let logoSrc: string | null = null
  if (logoUrl) {
    try {
      const res = await fetch(logoUrl, { next: { revalidate: 86400 } })
      if (res.ok) {
        const buf = await res.arrayBuffer()
        const mime = res.headers.get('content-type') || 'image/png'
        logoSrc = `data:${mime};base64,${Buffer.from(buf).toString('base64')}`
      }
    } catch {
      logoSrc = null
    }
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 8,
          background: 'linear-gradient(135deg, #d6c4e8 0%, #9b6bb8 46%, #6b3f86 100%)',
        }}
      >
        {logoSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoSrc} width={20} height={20} style={{ objectFit: 'contain' }} alt="" />
        ) : null}
      </div>
    ),
    { ...size },
  )
}
