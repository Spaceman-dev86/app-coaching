import { ImageResponse } from 'next/og'
import { NextResponse } from 'next/server'

import { createClient } from '@/src/lib/supabase/server'

export const dynamic = 'force-dynamic'

type Ctx = { params: Promise<{ slug: string }> | { slug: string } }

function safeColor(raw: string | null | undefined) {
  const v = raw?.trim() || '#341c44'
  return /^#[0-9a-fA-F]{3,8}$/.test(v) ? v : '#341c44'
}

function rasterKind(url: string, contentType: string): 'png' | 'jpeg' | null {
  if (contentType === 'image/png') return 'png'
  if (contentType === 'image/jpeg') return 'jpeg'
  const path = url.split('?')[0]?.toLowerCase() ?? ''
  if (path.endsWith('.png')) return 'png'
  if (path.endsWith('.jpg') || path.endsWith('.jpeg')) return 'jpeg'
  return null
}

/** PNG/JPEG même origine — iOS ignore le SVG et souvent une icône hors domaine. */
export async function GET(_req: Request, ctx: Ctx) {
  const { slug } = await Promise.resolve(ctx.params)
  const supabase = await createClient()
  const { data: branding } = await supabase
    .from('coach_branding')
    .select('app_name, logo_url, pwa_icon_url, primary_color')
    .eq('slug', slug)
    .maybeSingle()

  const name = branding?.app_name?.trim() || 'Coach'
  const letter = name.slice(0, 1).toUpperCase() || 'C'
  const color = safeColor(branding?.primary_color)
  const src = branding?.pwa_icon_url?.trim() || branding?.logo_url?.trim() || ''

  if (src.startsWith('https://')) {
    try {
      const upstream = await fetch(src, { redirect: 'follow' })
      const type = upstream.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() || ''
      const kind = upstream.ok ? rasterKind(src, type) : null
      if (kind) {
        const body = await upstream.arrayBuffer()
        return new NextResponse(body, {
          headers: {
            'Content-Type': kind === 'jpeg' ? 'image/jpeg' : 'image/png',
            'Cache-Control': 'public, max-age=86400',
          },
        })
      }
    } catch {
      // lettre de repli
    }
  }

  const png = new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: color,
          color: '#ffffff',
          fontSize: 280,
          fontWeight: 700,
        }}
      >
        {src.startsWith('https://') ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt="" src={src} width={512} height={512} style={{ objectFit: 'cover' }} />
        ) : (
          letter
        )}
      </div>
    ),
    { width: 512, height: 512 },
  )
  png.headers.set('Cache-Control', 'public, max-age=86400')
  return png
}
