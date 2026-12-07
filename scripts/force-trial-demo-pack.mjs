/**
 * Force le pack démo essai (drives / templates / presta / grants / bilans).
 * Usage: node --import tsx --env-file=.env.local scripts/force-trial-demo-pack.mjs [email]
 */
import { createClient } from '@supabase/supabase-js'

const email = process.argv[2] || 'btrvacance@gmail.com'
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) {
  console.error('Missing env')
  process.exit(1)
}

const admin = createClient(url, key, { auth: { persistSession: false } })
const { data: profile } = await admin.from('profiles').select('id,email').eq('email', email).maybeSingle()
if (!profile?.id) {
  console.error('Coach introuvable', email)
  process.exit(1)
}
console.log('coach', profile.email, profile.id)

const { data: sub } = await admin
  .from('coach_subscriptions')
  .select('*')
  .eq('coach_id', profile.id)
  .order('created_at', { ascending: false })
  .limit(1)
  .maybeSingle()
console.log('sub', sub?.status)

const { ensureTrialDemoPack } = await import('../src/lib/coach/ensureTrialDemoPack.ts')

const result = await ensureTrialDemoPack(admin, profile.id, sub)
console.log('result', result)

const titles = ['Full body à la maison', 'Power', 'PPL']
const prestaNames = [
  'Remise en forme à la maison',
  'Power — force 4 jours',
  'PPL Push · Pull · Legs',
]

for (const t of titles) {
  const { data: p } = await admin
    .from('programs')
    .select('id')
    .eq('coach_id', profile.id)
    .eq('title', t)
    .eq('is_template', true)
    .is('deleted_at', null)
    .maybeSingle()
  const { count: weeks } = p?.id
    ? await admin.from('program_weeks').select('id', { count: 'exact', head: true }).eq('program_id', p.id)
    : { count: 0 }
  const { data: d } = await admin
    .from('drive_folders')
    .select('id')
    .eq('coach_id', profile.id)
    .eq('name', t)
    .is('deleted_at', null)
    .maybeSingle()
  console.log('tpl', t, p?.id ?? '—', 'weeks', weeks, 'drive', d?.id ?? '—')
}

for (const n of prestaNames) {
  const { data: pr } = await admin
    .from('prestations')
    .select('id, program_template_ids, drive_folder_ids')
    .eq('coach_id', profile.id)
    .eq('name', n)
    .is('deleted_at', null)
    .maybeSingle()
  console.log('presta', n, pr?.id ?? '—', 'prog', pr?.program_template_ids, 'drive', pr?.drive_folder_ids)
}
