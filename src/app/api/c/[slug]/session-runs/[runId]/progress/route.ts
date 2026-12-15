import { NextResponse } from 'next/server'

import { lookupPortalActor } from '@/src/lib/client-portal/context'
import type { SessionRunRealized } from '@/src/lib/client-portal/sessionRuns'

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

  const found = await lookupPortalActor(slug)
  if (!found.ok) {
    const status = found.reason === 'unauthorized' ? 401 : found.reason === 'not_found' ? 404 : 403
    return NextResponse.json({ ok: false, error: found.reason }, { status })
  }
  const { supabase, clientId } = found.actor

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
    .eq('client_id', clientId)
    .eq('style', 'en_cours')

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 })
  }

  return NextResponse.json({ ok: true })
}
