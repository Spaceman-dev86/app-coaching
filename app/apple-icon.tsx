import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

/** Apple touch icon — même pastille dégradé + logo blanc que le shell coach. */
export default async function AppleIcon() {
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '')
  const logoUrl = base
    ? `${base}/storage/v1/object/public/home_page/${encodeURIComponent('Logo')}/${encodeURIComponent('miniature-krid-blanc.png')}`
    : null

  let logoSrc: string | null = null
  if (logoUrl) {
    try {
      const res = await fetch(logoUrl, { next: { revalidate: 86400 } })
      if (res.ok) {
        const buf = await res.arrayBuffer()
        const b64 = Buffer.from(buf).toString('base64')
        const mime = res.headers.get('content-type') || 'image/png'
        logoSrc = `data:${mime};base64,${b64}`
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
          borderRadius: 36,
          background: 'linear-gradient(135deg, #d6c4e8 0%, #9b6bb8 46%, #6b3f86 100%)',
        }}
      >
        {logoSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoSrc} width={108} height={108} style={{ objectFit: 'contain' }} alt="" />
        ) : null}
      </div>
    ),
    { ...size },
  )
}
