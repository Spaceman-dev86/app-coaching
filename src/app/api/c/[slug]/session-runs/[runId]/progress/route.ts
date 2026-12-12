import { NextResponse } from 'next/server'

import type { SessionRunRealized } from '@/src/lib/client-portal/sessionRuns'
import { createClient } from '@/src/lib/supabase/server'

export const dynamic = 'force-dynamic'

type Ctx = {
  params: Promise<{ slug: string; runId: string }> | { slug: string; runId: string }
}

/** Autosave silencieux — route API (pas de refresh RSC comme une server action). */
export async function PATCH(req: Request, ctx: Ctx) {
  const { slug, runId } = await Promise.resolve(ctx.params)
  if (!slug?.trim() || !runId?.trim()) {
    return NextResponse.json({ ok: false, error: 'bad_request' }, { status: 400 })
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 })

  const { data: branding } = await supabase
    .from('coach_branding')
    .select('coach_id')
    .eq('slug', slug)
    .maybeSingle()
  if (!branding?.coach_id) {
    return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })
  }

  const { data: client } = await supabase
    .from('clients')
    .select('id')
    .eq('coach_id', branding.coach_id)
    .eq('user_id', user.id)
    .is('deleted_at', null)
    .maybeSingle()
  if (!client?.id) {
    return NextResponse.json({ ok: false, error: 'forbidden' }, { status: 403 })
  }

  let realized: SessionRunRealized
  try {
    const body = (await req.json()) as { realized?: unknown }
    realized = body.realized as SessionRunRealized
    if (!realized || typeof realized !== 'object') throw new Error('bad_realized')
  } catch {
    return NextResponse.json({ ok: false, error: 'bad_realized' }, { status: 400 })
  }

  const { error } = await supabase
    .from('session_runs')
    .update({
      realized,
      updated_at: new Date().toISOString(),
    })
    .eq('id', runId)
    .eq('client_id', client.id)
    .eq('style', 'en_cours')

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 })
  }

  return NextResponse.json({ ok: true })
}
