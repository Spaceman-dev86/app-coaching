/**
 * Seed draft Trainly catalog program: Power (Calgary Barbell 16 weeks)
 * Usage: node --env-file=.env.local scripts/seed-power-program.mjs
 */
import { createClient } from '@supabase/supabase-js'
import { randomUUID } from 'crypto'
import fs from 'fs'
import path from 'path'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(url, key, { auth: { persistSession: false } })

const U = {
  sets: '198a2f38-8dfa-4954-b9b8-724ace4cf47a',
  reps: '40b66a8d-b5fa-4b64-af8b-224dcfb84ba9',
  rpe: '802f1e61-2f79-4b17-8afd-05b2f43cc2c9',
  rest_s: '8d8c08c7-bc70-479a-b609-94e1b0e06cba',
  tempo: '927fe670-1173-42e9-9139-e88fbec7a10e',
  // Active platform note (not the soft-deleted 40b6f30b…)
  note: '026f22ad-7f70-4983-a360-d9ef220928ff',
}

const COACH_ID = '2a4574b4-8e23-46aa-815b-73ab15246899'

/** @type {{ re: RegExp, name: string, note: string|null }[]} */
const EX_MAP = [
  { re: /^Competition Squat \(% of E1RM\)$/i, name: 'Squat barre', note: 'style de compétition — % E1RM' },
  { re: /^Competition Squat$/i, name: 'Squat barre', note: 'style de compétition — profondeur réglementaire' },
  { re: /^High Bar Squat$/i, name: 'Squat barre', note: 'High-bar' },
  { re: /^2ct Pause Squats?$/i, name: 'Squat barre', note: 'Pause 2 s bas de squat' },
  { re: /^Pin Squat/i, name: 'Squat barre', note: 'Pin squat — pins profondeur complète' },
  {
    re: /^SSB or Front or High Bar Pause Squat$/i,
    name: 'Front squat',
    note: 'SSB / high-bar pause 2 s (choix athlète)',
  },
  { re: /^Box squat$/i, name: 'Box squat', note: null },
  { re: /^Competition Deadlift \(% of E1RM\)$/i, name: 'Deadlift', note: 'style de compétition — % E1RM' },
  { re: /^Competition Deadlift$/i, name: 'Deadlift', note: 'style de compétition' },
  { re: /^2ct Pause Deadlift/i, name: 'Deadlift', note: 'Pause 2 s juste au-dessus du sol' },
  { re: /^SLDL$/i, name: 'Romanian deadlift haltères', note: 'SLDL / RDL — jambes semi-tendues' },
  {
    re: /^Competition Pause Bench \(% of E1RM\)$/i,
    name: 'Développé couché barre',
    note: 'style de compétition — pause — % E1RM',
  },
  {
    re: /^(Paused Bench|Competition Pause Bench)$/i,
    name: 'Développé couché barre',
    note: 'Pause 1–2 s poitrine',
  },
  { re: /^3ct Pause Bench$/i, name: 'Développé couché barre', note: 'Pause 3 s poitrine' },
  { re: /^2ct Pause Bench$/i, name: 'Développé couché barre', note: 'Pause 2 s poitrine' },
  {
    re: /^(Rep Bench \(Touch and Go\)|Touch and Go Bench)$/i,
    name: 'Développé couché barre',
    note: 'Touch & go (pas de pause)',
  },
  { re: /^Feet Up Bench$/i, name: 'Développé couché barre', note: 'Pieds relevés' },
  { re: /^Bench \+mini bands$/i, name: 'Développé couché barre', note: 'Mini-bands' },
  { re: /^2Board Press$/i, name: 'Développé couché barre', note: '2-board (calage planches)' },
  { re: /^Pin Press/i, name: 'Développé couché barre', note: 'Pin press hauteur poitrine' },
  { re: /^Close Grip Bench( Press)?$/i, name: 'Développé couché prise serrée', note: null },
  { re: /^Close Grip Incline Press$/i, name: 'Développé incliné barre', note: 'Prise serrée' },
  {
    re: /^(Overhead Press|Barbell Overhead Press)$/i,
    name: 'Développé militaire debout',
    note: null,
  },
  { re: /^Bent Over Row$/i, name: 'Rowing', note: 'Penché barre' },
  { re: /^Wide Grip Seated Row/i, name: 'Tirage horizontal prise large', note: 'Mimiquer grip / trajet bench' },
  { re: /^1-Arm DB Rows$/i, name: 'Rowing haltère', note: 'Unilatéral' },
  { re: /^Vertical Pull of choice$/i, name: 'Tirage vertical poulie', note: 'Tirage vertical au choix' },
  { re: /^GHR Back Extensions$/i, name: 'Back extension', note: 'GHR si dispo' },
  { re: /^Birddogs/i, name: 'Planche jambe levée', note: 'Bird dog — reps / côté' },
  { re: /^Side Planks/i, name: 'Planche latérale', note: 'Secondes / côté' },
  { re: /^Rolling Planks/i, name: 'Planche latérale', note: 'Rolling plank — reps totales' },
  { re: /^Tricep movement of choice$/i, name: 'Extension triceps poulie', note: 'Triceps au choix' },
]

function mapExercise(excelName) {
  const raw = String(excelName || '').trim()
  for (const row of EX_MAP) {
    if (row.re.test(raw)) return { name: row.name, note: row.note, excel: raw }
  }
  throw new Error(`Mapping manquant: ${raw}`)
}

function secToMmSs(seconds) {
  const n = Number(seconds)
  if (!Number.isFinite(n) || n < 0) return null
  const mm = Math.floor(n / 60)
  const ss = Math.floor(n % 60)
  return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`
}

function cleanNumStr(v) {
  if (v == null || v === '') return null
  const s = String(v).trim()
  if (!s || /^x$/i.test(s)) return null
  if (/^\d+\.0$/.test(s)) return String(parseInt(s, 10))
  return s
}

function parseRpe(...candidates) {
  for (const c of candidates) {
    if (c == null || c === '') continue
    const s = String(c).trim()
    const m = s.match(/^(\d+)\s*RPE$/i) || s.match(/^RPE\s*(\d+)/i)
    if (m) {
      const n = Math.min(10, Math.max(1, parseInt(m[1], 10)))
      return String(n)
    }
  }
  return null
}

function parseOpener(...candidates) {
  for (const c of candidates) {
    if (c != null && /opener/i.test(String(c))) return 'Opener'
  }
  return null
}

/** 0.80 → "8" ; 0.68 → "6-7" */
function pctToRpe(pctFraction) {
  const x = Number(pctFraction) * 10
  if (!Number.isFinite(x) || x <= 0) return null
  const rounded = Math.round(x * 10) / 10
  const lo = Math.floor(rounded)
  const hi = Math.ceil(rounded)
  const clamp = (n) => Math.min(10, Math.max(1, n))
  if (Math.abs(rounded - lo) < 0.05) return String(clamp(lo))
  if (Math.abs(rounded - hi) < 0.05) return String(clamp(hi))
  return `${clamp(lo)}-${clamp(hi)}`
}

function intensityAsPctFraction(...candidates) {
  for (const c of candidates) {
    if (c == null || c === '') continue
    const n = Number(c)
    if (Number.isFinite(n) && n > 0 && n <= 1.5) return n
  }
  return null
}

function buildSeriesNote(baseNote, row) {
  const parts = []
  if (baseNote) {
    // Drop generic « % E1RM » — intensité passe en RPE
    parts.push(baseNote.replace(/\s*[—–-]?\s*%\s*E1RM/gi, '').trim())
  }
  const opener = parseOpener(row.intensity, row.load)
  if (opener) parts.push(opener)
  return parts.filter(Boolean).join(' — ') || null
}

function resolveReps(row) {
  const reps = cleanNumStr(row.reps)
  if (reps) return reps
  // Side plank style: reps=x, intensity=30s
  const hold = [row.intensity, row.load].find((v) => /^\d+s$/i.test(String(v || '').trim()))
  if (hold) return String(hold).replace(/s$/i, '')
  return null
}

function seriesRx(row, baseNote, group) {
  const out = []
  const sets = cleanNumStr(row.sets)
  const reps = resolveReps(row)
  const rpeFromLabel = parseRpe(row.intensity, row.load)
  const pct = intensityAsPctFraction(row.intensity, row.load)
  const rpe = rpeFromLabel ?? (pct != null ? pctToRpe(pct) : null)
  const rest = secToMmSs(row.rest)
  const tempo = cleanNumStr(row.tempo)
  const note = buildSeriesNote(baseNote, row)

  if (sets != null) out.push({ unit_id: U.sets, value: sets, varies: false, group })
  if (reps != null) out.push({ unit_id: U.reps, value: reps, varies: false, group })
  if (rpe != null) out.push({ unit_id: U.rpe, value: rpe, varies: false, group })
  if (rest != null) out.push({ unit_id: U.rest_s, value: rest, varies: false, group })
  if (tempo != null && !/^x$/i.test(tempo)) {
    out.push({ unit_id: U.tempo, value: tempo, varies: false, group })
  }
  if (note) out.push({ unit_id: U.note, value: note, varies: false, group })
  return out
}

function flatFromRx(prescriptions) {
  const g0 = prescriptions.filter((p) => (p.group ?? 0) === 0)
  const by = {}
  for (const p of g0) {
    if (p.unit_id === U.sets) by.sets = Number.parseInt(p.value, 10)
    if (p.unit_id === U.reps) by.reps = p.value
    if (p.unit_id === U.rpe) by.rpe = Number.parseFloat(p.value)
    if (p.unit_id === U.rest_s) by.rest_time = p.value
  }
  return {
    sets: Number.isFinite(by.sets) ? by.sets : null,
    reps: by.reps ?? null,
    rest_time: by.rest_time ?? null,
    rpe: Number.isFinite(by.rpe) ? by.rpe : null,
    load: null,
    tempo: null,
    notes: null,
  }
}

async function mustExercises(names) {
  const { data, error } = await supabase
    .from('exercise_library')
    .select('id,name')
    .is('coach_id', null)
    .is('deleted_at', null)
    .eq('status', 'published')
    .in('name', names)
  if (error) throw error
  const map = new Map((data ?? []).map((r) => [r.name, r.id]))
  const missing = names.filter((n) => !map.has(n))
  if (missing.length) throw new Error(`Exercices manquants: ${missing.join(', ')}`)
  return map
}

async function writeComposition(sessionId, items) {
  let timelinePos = 0
  for (const item of items) {
    const prescriptions = item.prescriptions
    const flat = flatFromRx(prescriptions)
    const { data: pe, error: peErr } = await supabase
      .from('program_exercises')
      .insert({
        session_id: sessionId,
        exercise_id: item.exercise_id,
        name: item.name,
        exercise_order: timelinePos,
        sets: flat.sets,
        reps: flat.reps,
        rest_time: flat.rest_time,
        rpe: flat.rpe,
        tempo: null,
        load: null,
        notes: null,
      })
      .select('id')
      .maybeSingle()
    if (peErr || !pe) throw new Error(peErr?.message ?? 'insert program_exercises')
    const { error: siErr } = await supabase.from('session_items').insert({
      session_id: sessionId,
      position: timelinePos,
      kind: 'exercise',
      program_exercise_id: pe.id,
      session_block_id: null,
      prescriptions,
    })
    if (siErr) throw new Error(siErr.message)
    timelinePos += 1
  }
  await supabase
    .from('sessions')
    .update({ composition_version: 1, updated_at: new Date().toISOString() })
    .eq('id', sessionId)
}

function sessionTitle(day) {
  const labels = {
    1: 'Jour 1 — Squat / Bench',
    2: 'Jour 2 — Deadlift / Bench',
    3: 'Jour 3 — Squat variation',
    4: 'Jour 4 — Deadlift variation',
  }
  return labels[day] ?? `Jour ${day}`
}

function mergeRowsToItems(rows, exMap) {
  const items = []
  for (const row of rows) {
    const mapped = mapExercise(row.exercise)
    const exercise_id = exMap.get(mapped.name)
    if (!exercise_id) throw new Error(`No id for ${mapped.name}`)
    const last = items[items.length - 1]
    if (last && last.exercise_id === exercise_id) {
      const group = last._nextGroup
      last.prescriptions.push(...seriesRx(row, mapped.note, group))
      last._nextGroup = group + 1
      continue
    }
    items.push({
      kind: 'exercise',
      exercise_id,
      name: mapped.name,
      prescriptions: seriesRx(row, mapped.note, 0),
      _nextGroup: 1,
    })
  }
  for (const it of items) delete it._nextGroup
  return items
}

async function main() {
  const parsedPath = path.resolve('.tmp_calgary_xlsx/parsed.json')
  if (!fs.existsSync(parsedPath)) {
    console.error('Missing parsed.json — run node .tmp_calgary_xlsx/parse.mjs first')
    process.exit(1)
  }
  const rows = JSON.parse(fs.readFileSync(parsedPath, 'utf8'))
  if (!Array.isArray(rows) || !rows.length) throw new Error('parsed.json empty')

  // Validate mapping + collect names
  const names = new Set()
  for (const r of rows) {
    names.add(mapExercise(r.exercise).name)
  }
  const exMap = await mustExercises([...names])

  // Idempotent: remove previous Power draft if present
  const { data: existing } = await supabase
    .from('programs')
    .select('id')
    .eq('coach_id', COACH_ID)
    .eq('title', 'Power')
    .eq('is_trainly_catalog', true)
    .eq('catalog_status', 'draft')
  for (const p of existing ?? []) {
    await supabase.from('programs').delete().eq('id', p.id)
    console.log('deleted previous draft', p.id)
  }

  const { data: prog, error: pErr } = await supabase
    .from('programs')
    .insert({
      coach_id: COACH_ID,
      title: 'Power',
      description:
        'Programme force 16 semaines · 4 séances/semaine (inspiré Calgary Barbell). Squat / Bench / Deadlift, progressions en % 1RM et RPE. Semaine 16 = taper compétition.',
      goal: 'Force',
      level: 'intermédiaire',
      duration: '16 semaines',
      is_calendar: false,
      is_template: true,
      is_published: false,
      is_trainly_catalog: true,
      catalog_status: 'draft',
      allow_duplicate: true,
      allow_download: false,
      status: 'draft',
    })
    .select('id')
    .maybeSingle()
  if (pErr || !prog) throw new Error(pErr?.message ?? 'create program failed')
  const programId = prog.id
  console.log('program', programId)

  const weeks = Array.from({ length: 16 }, (_, i) => ({
    id: randomUUID(),
    program_id: programId,
    week_order: i,
    title: i === 15 ? 'Semaine 16 — Taper' : `Semaine ${i + 1}`,
  }))
  const { error: wErr } = await supabase.from('program_weeks').insert(weeks)
  if (wErr) throw new Error(wErr.message)

  let sessionCount = 0
  let itemCount = 0
  for (let w = 1; w <= 16; w += 1) {
    const weekId = weeks[w - 1].id
    for (let d = 1; d <= 4; d += 1) {
      const dayRows = rows.filter((r) => r.week === w && r.day === d)
      if (!dayRows.length) {
        if (w === 16) continue // taper may skip empty days
        console.warn(`empty W${w} D${d}`)
        continue
      }
      const items = mergeRowsToItems(dayRows, exMap)
      const title = w === 16 ? `Taper — ${sessionTitle(d)}` : sessionTitle(d)
      const { data: sess, error: sErr } = await supabase
        .from('sessions')
        .insert({
          week_id: weekId,
          title,
          session_order: d - 1,
          notes: w === 16 ? 'Taper compétition' : null,
          composition_version: 0,
        })
        .select('id')
        .maybeSingle()
      if (sErr || !sess) throw new Error(sErr?.message ?? 'create session failed')
      await writeComposition(sess.id, items)
      sessionCount += 1
      itemCount += items.length
      const multi = items.filter((it) => it.prescriptions.some((p) => (p.group ?? 0) > 0)).length
      console.log(`S${w} J${d} ${title} · ${items.length} exos (${multi} multi-séries)`)
    }
  }

  console.log(`\nOK draft → /admin/programs/${programId}`)
  console.log(`sessions=${sessionCount} exercise-cards=${itemCount}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
