/**
 * Fix Power draft prescriptions:
 * - remap soft-deleted note unit → active platform note
 * - intensity % in notes → RPE (80%→8, 68%→6-7) ; strip % from note
 * Usage: node --env-file=.env.local scripts/fix-power-rx-notes-rpe.mjs
 */
import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) {
  console.error('Missing env')
  process.exit(1)
}

const supabase = createClient(url, key, { auth: { persistSession: false } })

const PROGRAM_ID = 'ab7a0249-67f3-4ff6-b457-38e182250614'
const NOTE_OLD = '40b6f30b-05c3-48f4-8aa8-4b98cbd0d234'
const NOTE_NEW = '026f22ad-7f70-4983-a360-d9ef220928ff'
const RPE = '802f1e61-2f79-4b17-8afd-05b2f43cc2c9'

/** 0.80 → "8" ; 0.68 → "6-7" */
export function pctToRpe(pct) {
  const x = Number(pct) * 10
  if (!Number.isFinite(x) || x <= 0) return null
  const rounded = Math.round(x * 10) / 10
  const lo = Math.floor(rounded)
  const hi = Math.ceil(rounded)
  const clamp = (n) => Math.min(10, Math.max(1, n))
  if (Math.abs(rounded - lo) < 0.05) return String(clamp(lo))
  if (Math.abs(rounded - hi) < 0.05) return String(clamp(hi))
  return `${clamp(lo)}-${clamp(hi)}`
}

function parsePctFromNote(note) {
  const m = String(note || '').match(/(\d+(?:[.,]\d+)?)\s*%\s*1RM/i)
  if (!m) return null
  const n = Number(String(m[1]).replace(',', '.'))
  if (!Number.isFinite(n)) return null
  return n > 1.5 ? n / 100 : n
}

function stripPctFromNote(note) {
  return String(note || '')
    .replace(/\s*[—–-]\s*\d+(?:[.,]\d+)?\s*%\s*1RM/gi, '')
    .replace(/\d+(?:[.,]\d+)?\s*%\s*1RM/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s*[—–-]\s*$/g, '')
    .replace(/^\s*[—–-]\s*/g, '')
    .trim()
}

function fixPrescriptions(prescriptions) {
  if (!Array.isArray(prescriptions)) return { next: prescriptions, changed: false }
  let changed = false
  const next = prescriptions.map((p) => {
    if (p?.unit_id === NOTE_OLD) {
      changed = true
      return { ...p, unit_id: NOTE_NEW }
    }
    return { ...p }
  })

  const groups = new Set(next.map((p) => (typeof p.group === 'number' ? p.group : 0)))
  for (const g of groups) {
    const noteIdx = next.findIndex(
      (p) =>
        (typeof p.group === 'number' ? p.group : 0) === g &&
        (p.unit_id === NOTE_NEW || p.unit_id === NOTE_OLD),
    )
    if (noteIdx < 0) continue
    const noteVal = String(next[noteIdx].value ?? '')
    const pct = parsePctFromNote(noteVal)
    if (pct == null) continue

    const rpeVal = pctToRpe(pct)
    if (!rpeVal) continue

    const cleaned = stripPctFromNote(noteVal)
    if (cleaned !== noteVal) {
      next[noteIdx] = { ...next[noteIdx], unit_id: NOTE_NEW, value: cleaned }
      changed = true
    } else if (next[noteIdx].unit_id !== NOTE_NEW) {
      next[noteIdx] = { ...next[noteIdx], unit_id: NOTE_NEW }
      changed = true
    }
    // Drop empty note after strip
    if (!String(next[noteIdx].value ?? '').trim()) {
      next.splice(noteIdx, 1)
      changed = true
    }

    const rpeIdx = next.findIndex(
      (p) => (typeof p.group === 'number' ? p.group : 0) === g && p.unit_id === RPE,
    )
    if (rpeIdx >= 0) {
      if (String(next[rpeIdx].value ?? '') !== rpeVal) {
        next[rpeIdx] = { ...next[rpeIdx], value: rpeVal }
        changed = true
      }
    } else {
      next.push({ unit_id: RPE, value: rpeVal, varies: false, group: g })
      changed = true
    }
  }

  return { next, changed }
}

async function main() {
  // Ensure tempo restored (idempotent with migration)
  const { error: tempoErr } = await supabase
    .from('units')
    .update({ deleted_at: null })
    .eq('id', '927fe670-1173-42e9-9139-e88fbec7a10e')
    .not('deleted_at', 'is', null)
  if (tempoErr) throw tempoErr

  const { data: weeks, error: wErr } = await supabase
    .from('program_weeks')
    .select('id')
    .eq('program_id', PROGRAM_ID)
  if (wErr) throw wErr
  const wids = (weeks ?? []).map((w) => w.id)
  const { data: sess, error: sErr } = await supabase
    .from('sessions')
    .select('id')
    .in('week_id', wids)
  if (sErr) throw sErr
  const sids = (sess ?? []).map((s) => s.id)

  const { data: items, error: iErr } = await supabase
    .from('session_items')
    .select('id,prescriptions')
    .in('session_id', sids)
    .eq('kind', 'exercise')
  if (iErr) throw iErr

  let updated = 0
  let noteRemaps = 0
  let rpeAdds = 0
  for (const it of items ?? []) {
    const before = JSON.stringify(it.prescriptions)
    const { next, changed } = fixPrescriptions(it.prescriptions)
    if (!changed) continue
    for (const p of it.prescriptions ?? []) {
      if (p.unit_id === NOTE_OLD) noteRemaps += 1
    }
    for (const p of next) {
      if (p.unit_id === RPE && !String(before).includes(`"value":"${p.value}"`)) {
        // rough count
      }
    }
    const hadPct = /%\s*1RM/i.test(before)
    const hasRpeAfter = next.some((p) => p.unit_id === RPE)
    if (hadPct && hasRpeAfter) rpeAdds += 1

    const { error } = await supabase
      .from('session_items')
      .update({ prescriptions: next })
      .eq('id', it.id)
    if (error) throw error
    updated += 1
  }

  // Spot-check: active units + sample
  const { data: units } = await supabase
    .from('units')
    .select('id,key,deleted_at')
    .is('coach_id', null)
    .in('key', ['tempo', 'note'])
    .is('deleted_at', null)
  console.log('active platform tempo/note', units)
  console.log({ items: items?.length, updated, noteRemaps, sessionsWithPctToRpe: rpeAdds })

  const sample = (items ?? []).slice(0, 1)
  if (updated) {
    const { data: one } = await supabase
      .from('session_items')
      .select('prescriptions')
      .in('session_id', sids)
      .eq('kind', 'exercise')
      .limit(20)
    const withNote = (one ?? []).find((x) =>
      (x.prescriptions || []).some((p) => p.unit_id === NOTE_NEW && p.value),
    )
    const withRpeRange = (one ?? []).find((x) =>
      (x.prescriptions || []).some((p) => p.unit_id === RPE && String(p.value).includes('-')),
    )
    console.log(
      'sample note',
      (withNote?.prescriptions || [])
        .filter((p) => p.unit_id === NOTE_NEW)
        .map((p) => p.value),
    )
    console.log(
      'sample rpe range',
      (withRpeRange?.prescriptions || [])
        .filter((p) => p.unit_id === RPE)
        .map((p) => p.value),
    )
  }
  void sample
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
