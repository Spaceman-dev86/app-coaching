/**
 * Debug / force seed pack démo pour un coach essai.
 * Usage: node --env-file=.env.local scripts/debug-trial-demo-pack.mjs [coachId|email]
 */
import { createClient } from '@supabase/supabase-js'
import { pathToFileURL } from 'url'
import path from 'path'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) {
  console.error('Missing env')
  process.exit(1)
}

const admin = createClient(url, key, { auth: { persistSession: false } })
const arg = process.argv[2] || 'btrvacance@gmail.com'

let coachId = arg
if (arg.includes('@')) {
  const { data: p } = await admin.from('profiles').select('id,email').eq('email', arg).maybeSingle()
  if (!p?.id) {
    console.error('Coach introuvable', arg)
    process.exit(1)
  }
  coachId = p.id
  console.log('coach', p.email, coachId)
}

const titles = ['Full body à la maison', 'Power', 'PPL']

for (const title of titles) {
  const { data: existing } = await admin
    .from('programs')
    .select('id, deleted_at')
    .eq('coach_id', coachId)
    .eq('title', title)
    .eq('is_template', true)
    .is('deleted_at', null)
    .maybeSingle()
  console.log('existing tpl', title, existing?.id ?? null)

  const { data: folder } = await admin
    .from('drive_folders')
    .select('id')
    .eq('coach_id', coachId)
    .eq('name', title)
    .is('parent_id', null)
    .is('deleted_at', null)
    .maybeSingle()
  console.log('existing drive', title, folder?.id ?? null)
}

// Import TS helpers via dynamic — fallback: inline minimal drive+presta if fork too heavy
const { data: sub } = await admin
  .from('coach_subscriptions')
  .select('*')
  .eq('coach_id', coachId)
  .order('created_at', { ascending: false })
  .limit(1)
  .maybeSingle()
console.log('subscription', sub?.status, sub?.trial_ends_at)

// Soft-delete empty shell I may have created without weeks
const { data: shells } = await admin
  .from('programs')
  .select('id, title')
  .eq('coach_id', coachId)
  .eq('title', 'Full body à la maison')
  .eq('is_template', true)
  .is('deleted_at', null)
for (const s of shells ?? []) {
  const { count } = await admin
    .from('program_weeks')
    .select('id', { count: 'exact', head: true })
    .eq('program_id', s.id)
  console.log('weeks for', s.id, count)
  if ((count ?? 0) === 0) {
    await admin
      .from('programs')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', s.id)
    console.log('archived empty shell', s.id)
  }
}
