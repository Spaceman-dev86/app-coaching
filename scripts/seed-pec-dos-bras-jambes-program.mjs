/**
 * Seed draft Trainly program: Pec/Dos · Épaules/Bras · Jambes
 * Usage: node --env-file=.env.local scripts/seed-pec-dos-bras-jambes-program.mjs
 */
import { createClient } from '@supabase/supabase-js'
import { randomUUID } from 'crypto'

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
}

const BLOCKS = {
  warmUp: 'a1000000-0000-4000-8000-000000000001',
  warmLow: 'e3ab4eec-109a-4446-b418-b786c63c46d8',
  ssArms: '7c1cd67d-992e-4739-a109-d9cd42fafd0d',
  ssLegs: '5c3c8556-0e93-4099-83bf-9b4c35894c01',
  ssPecDos: 'a1000000-0000-4000-8000-000000000002',
}

/** rest_s value_mode=time → stocker mm:ss (ex. 01:30), jamais "90". */
function secToMmSs(seconds) {
  const n = Number(seconds)
  if (!Number.isFinite(n) || n < 0) return '00:00'
  const mm = Math.floor(n / 60)
  const ss = Math.floor(n % 60)
  return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`
}

/** rpe value_mode=list → entier 1–10 uniquement. */
function intRpe(v) {
  const n = Math.round(Number(v))
  if (!Number.isFinite(n)) return '7'
  return String(Math.min(10, Math.max(1, n)))
}

function rx({ sets, reps, rpe, restSec } = {}) {
  const out = []
  if (sets != null && sets !== '') out.push({ unit_id: U.sets, value: String(sets), varies: false })
  if (reps != null && reps !== '') out.push({ unit_id: U.reps, value: String(reps), varies: false })
  if (rpe != null && rpe !== '') out.push({ unit_id: U.rpe, value: intRpe(rpe), varies: false })
  if (restSec != null && restSec !== '') {
    out.push({ unit_id: U.rest_s, value: secToMmSs(restSec), varies: false })
  }
  return out
}

function flatFromRx(prescriptions) {
  const by = {}
  for (const p of prescriptions) {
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

async function loadBlock(blockId) {
  const { data: bl, error } = await supabase
    .from('block_library')
    .select('id,name,notes,timer_note,sport_id,expected_result_unit_id,rounds')
    .eq('id', blockId)
    .maybeSingle()
  if (error || !bl) throw new Error(`Bloc ${blockId}: ${error?.message ?? 'introuvable'}`)
  const { data: exs, error: e2 } = await supabase
    .from('block_library_exercises')
    .select('exercise_id,position,prescriptions')
    .eq('block_id', blockId)
    .order('position')
  if (e2) throw e2
  const ids = (exs ?? []).map((e) => e.exercise_id).filter(Boolean)
  const { data: names } = await supabase.from('exercise_library').select('id,name').in('id', ids)
  const nameById = new Map((names ?? []).map((n) => [n.id, n.name]))
  return {
    ...bl,
    exercises: (exs ?? []).map((e) => ({
      exercise_id: e.exercise_id,
      exercise_name: nameById.get(e.exercise_id) ?? 'Exercice',
      position: e.position,
      prescriptions: Array.isArray(e.prescriptions) ? e.prescriptions : [],
    })),
  }
}

function overlayBlockRx(exercises, { sets, rpe, clearLoad = true } = {}) {
  return exercises.map((ex) => {
    let prescriptions = (ex.prescriptions ?? []).filter((p) => p?.unit_id)
    if (clearLoad) {
      prescriptions = prescriptions.filter((p) => p.unit_id !== '228c9b9b-93f0-42d7-85e5-42ce8f6fb965')
    }
    if (sets != null) {
      prescriptions = prescriptions.filter((p) => p.unit_id !== U.sets)
      prescriptions = [{ unit_id: U.sets, value: String(sets), varies: false }, ...prescriptions]
    }
    if (rpe != null) {
      prescriptions = prescriptions.filter((p) => p.unit_id !== U.rpe)
      prescriptions = [...prescriptions, { unit_id: U.rpe, value: String(rpe), varies: false }]
    }
    return { ...ex, prescriptions, flat: flatFromRx(prescriptions) }
  })
}

async function writeComposition(sessionId, items) {
  // items: { kind:'block'|'exercise', ... }
  let timelinePos = 0
  let blockTablePos = 0
  for (const item of items) {
    if (item.kind === 'block') {
      const { data: sb, error: bErr } = await supabase
        .from('session_blocks')
        .insert({
          program_session_id: sessionId,
          position: blockTablePos,
          type: item.type ?? 'free_text',
          title: item.title,
          notes: item.notes ?? null,
          objective: null,
          source_block_library_id: item.source_block_library_id,
          timer_note: item.timer_note ?? null,
          sport_id: item.sport_id ?? null,
          expected_result_unit_id: item.expected_result_unit_id ?? null,
        })
        .select('id')
        .maybeSingle()
      if (bErr || !sb) throw new Error(bErr?.message ?? 'insert session_blocks')
      for (const ex of item.exercises) {
        const flat = ex.flat ?? flatFromRx(ex.prescriptions)
        const { error: beErr } = await supabase.from('block_exercises').insert({
          session_block_id: sb.id,
          exercise_id: ex.exercise_id,
          exercise_name: ex.exercise_name,
          position: ex.position,
          sets: flat.sets,
          reps: flat.reps,
          rest_time: flat.rest_time,
          load: flat.load,
          rpe: flat.rpe,
          notes: flat.notes,
          prescriptions: ex.prescriptions,
        })
        if (beErr) throw new Error(beErr.message)
      }
      const { error: siErr } = await supabase.from('session_items').insert({
        session_id: sessionId,
        position: timelinePos,
        kind: 'block',
        session_block_id: sb.id,
        program_exercise_id: null,
        prescriptions: [],
      })
      if (siErr) throw new Error(siErr.message)
      timelinePos += 1
      blockTablePos += 1
      continue
    }

    if (item.kind === 'exercise') {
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
  }
  await supabase
    .from('sessions')
    .update({ composition_version: 1, updated_at: new Date().toISOString() })
    .eq('id', sessionId)
}

function exo(exMap, name, sets, reps, rpe, restSec = 90) {
  return {
    kind: 'exercise',
    exercise_id: exMap.get(name),
    name,
    prescriptions: rx({ sets, reps, rpe, restSec }),
  }
}

function makeTemplates(exMap, blockCache, deload) {
  const dSets = (n) => (deload ? Math.max(1, n - 1) : n)
  const dRpe = (v) => {
    const n = Math.round(Number(v))
    if (!deload) return Number.isFinite(n) ? n : 7
    return Math.min(7, Math.max(1, (Number.isFinite(n) ? n : 7) - 1))
  }
  const ssSets = dSets(3)
  const ssRpe = dRpe(8)

  const warmUp = () => {
    const b = blockCache.warmUp
    return {
      kind: 'block',
      type: 'warmup',
      title: b.name,
      notes: b.notes,
      timer_note: b.timer_note,
      sport_id: b.sport_id,
      expected_result_unit_id: b.expected_result_unit_id,
      source_block_library_id: b.id,
      exercises: overlayBlockRx(b.exercises, { rpe: deload ? 5 : 6, clearLoad: true }),
    }
  }
  const warmLow = () => {
    const b = blockCache.warmLow
    return {
      kind: 'block',
      type: 'warmup',
      title: b.name,
      notes: b.notes,
      timer_note: b.timer_note,
      sport_id: b.sport_id,
      expected_result_unit_id: b.expected_result_unit_id,
      source_block_library_id: b.id,
      exercises: overlayBlockRx(b.exercises, { rpe: deload ? 5 : 6, clearLoad: true }),
    }
  }
  const ssArms = () => {
    const b = blockCache.ssArms
    return {
      kind: 'block',
      type: 'strength',
      title: b.name,
      notes: b.notes,
      timer_note: b.timer_note,
      sport_id: b.sport_id,
      expected_result_unit_id: b.expected_result_unit_id,
      source_block_library_id: b.id,
      exercises: overlayBlockRx(b.exercises, { sets: ssSets, rpe: ssRpe, clearLoad: true }),
    }
  }
  const ssLegs = () => {
    const b = blockCache.ssLegs
    return {
      kind: 'block',
      type: 'strength',
      title: b.name,
      notes: b.notes,
      timer_note: b.timer_note,
      sport_id: b.sport_id,
      expected_result_unit_id: b.expected_result_unit_id,
      source_block_library_id: b.id,
      exercises: overlayBlockRx(b.exercises, { sets: ssSets, rpe: ssRpe, clearLoad: true }),
    }
  }
  const ssPecDos = () => {
    const b = blockCache.ssPecDos
    return {
      kind: 'block',
      type: 'strength',
      title: b.name,
      notes: b.notes,
      timer_note: b.timer_note,
      sport_id: b.sport_id,
      expected_result_unit_id: b.expected_result_unit_id,
      source_block_library_id: b.id,
      exercises: overlayBlockRx(b.exercises, { sets: ssSets, rpe: ssRpe, clearLoad: true }),
    }
  }

  return {
    A: [
      warmUp(),
      exo(exMap, 'Développé couché haltères', dSets(4), '8-10', dRpe(8), 120),
      exo(exMap, 'Rowing haltère', dSets(4), '8-10', dRpe(8), 120),
      exo(exMap, 'Développé incliné haltères', dSets(3), '10-12', dRpe(8), 90),
      exo(exMap, 'Tirage vertical poulie', dSets(3), '10-12', dRpe(8), 90),
      exo(exMap, 'Butterfly', dSets(3), '12-15', dRpe(7), 75),
      exo(exMap, 'Tirage horizontal poulie', dSets(3), '12-15', dRpe(7), 75),
    ],
    B: [
      warmUp(),
      exo(exMap, 'Développé militaire haltères', dSets(4), '8-10', dRpe(8), 120),
      exo(exMap, 'Élévation latérale haltères', dSets(3), '12-15', dRpe(8), 75),
      exo(exMap, 'Reverse fly haltères', dSets(3), '12-15', dRpe(7), 75),
      ssArms(),
    ],
    C: [
      warmLow(),
      exo(exMap, 'Hack squat', dSets(4), '8-10', dRpe(8), 150),
      exo(exMap, 'Romanian deadlift haltères', dSets(3), '8-10', dRpe(8), 120),
      exo(exMap, 'Leg press 45°', dSets(3), '10-12', dRpe(8), 120),
      exo(exMap, 'Hip thrust machine', dSets(3), '10-12', dRpe(8), 90),
      ssLegs(),
      exo(exMap, 'Mollets debout machine', dSets(3), '12-15', dRpe(7), 60),
    ],
    Ap: [
      warmUp(),
      exo(exMap, 'Développé couché barre', dSets(4), '8-10', dRpe(8), 120),
      exo(exMap, 'Tirage horizontal machine', dSets(4), '8-10', dRpe(8), 120),
      exo(exMap, 'Développé incliné smith machine', dSets(3), '10-12', dRpe(8), 90),
      exo(exMap, 'Tirage vertical machine', dSets(3), '10-12', dRpe(8), 90),
      ssPecDos(),
      exo(exMap, 'Écarté couché haltères', dSets(2), '12-15', dRpe(7), 75),
    ],
    Bp: [
      warmUp(),
      exo(exMap, 'Développé militaire machine', dSets(4), '8-10', dRpe(8), 120),
      exo(exMap, 'Élévation latérale poulie', dSets(3), '12-15', dRpe(8), 75),
      exo(exMap, 'Reverse fly machine', dSets(3), '12-15', dRpe(7), 75),
      ssArms(),
      exo(exMap, 'Curl marteau', dSets(2), '12-15', dRpe(7), 60),
    ],
    Cp: [
      warmLow(),
      exo(exMap, 'Squat barre', dSets(4), '8-10', dRpe(8), 150),
      exo(exMap, 'Romanian deadlift smith machine', dSets(3), '8-10', dRpe(8), 120),
      exo(exMap, 'Fentes haltères', dSets(3), '10-12', dRpe(8), 90),
      ssLegs(),
      exo(exMap, 'Mollets smith machine', dSets(3), '12-15', dRpe(7), 60),
    ],
  }
}

function pickTemplate(templates, letter, weekIndex) {
  const variant = weekIndex >= 2 && weekIndex <= 3
  if (letter === 'A') return { title: 'Pec / Dos', items: variant ? templates.Ap : templates.A }
  if (letter === 'B') return { title: 'Épaules / Bras', items: variant ? templates.Bp : templates.B }
  return { title: 'Jambes', items: variant ? templates.Cp : templates.C }
}

async function main() {
  const exNames = [
    'Développé couché haltères',
    'Rowing haltère',
    'Développé incliné haltères',
    'Tirage vertical poulie',
    'Butterfly',
    'Tirage horizontal poulie',
    'Développé militaire haltères',
    'Élévation latérale haltères',
    'Reverse fly haltères',
    'Hack squat',
    'Romanian deadlift haltères',
    'Leg press 45°',
    'Hip thrust machine',
    'Mollets debout machine',
    'Développé couché barre',
    'Tirage horizontal machine',
    'Développé incliné smith machine',
    'Tirage vertical machine',
    'Écarté couché haltères',
    'Développé militaire machine',
    'Élévation latérale poulie',
    'Reverse fly machine',
    'Curl marteau',
    'Squat barre',
    'Romanian deadlift smith machine',
    'Fentes haltères',
    'Mollets smith machine',
  ]
  const exMap = await mustExercises(exNames)
  const blockCache = {
    warmUp: await loadBlock(BLOCKS.warmUp),
    warmLow: await loadBlock(BLOCKS.warmLow),
    ssArms: await loadBlock(BLOCKS.ssArms),
    ssLegs: await loadBlock(BLOCKS.ssLegs),
    ssPecDos: await loadBlock(BLOCKS.ssPecDos),
  }

  const coachId = '2a4574b4-8e23-46aa-815b-73ab15246899'

  const { data: prog, error: pErr } = await supabase
    .from('programs')
    .insert({
      coach_id: coachId,
      title: 'Pec/Dos · Épaules/Bras · Jambes',
      description:
        'Hypertrophie intermédiaire — rotation Pec/Dos → Épaules/Bras → Jambes (5 séances/sem). Semaine 5 = deload. Prescriptions en RPE uniquement.',
      goal: 'hypertrophy',
      level: 'intermédiaire',
      duration: '5 semaines',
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

  const weeks = Array.from({ length: 5 }, (_, i) => ({
    id: randomUUID(),
    program_id: programId,
    week_order: i,
    title: i === 4 ? 'Semaine 5 — Deload' : `Semaine ${i + 1}`,
  }))
  const { error: wErr } = await supabase.from('program_weeks').insert(weeks)
  if (wErr) throw new Error(wErr.message)

  const CYCLE = ['A', 'B', 'C']
  for (let w = 0; w < 5; w += 1) {
    const deload = w === 4
    const templates = makeTemplates(exMap, blockCache, deload)
    const start = (w * 5) % 3
    const weekId = weeks[w].id
    for (let d = 0; d < 5; d += 1) {
      const letter = CYCLE[(start + d) % 3]
      const picked = pickTemplate(templates, letter, deload ? 0 : w)
      const title = deload ? `${picked.title} (deload)` : picked.title
      const { data: sess, error: sErr } = await supabase
        .from('sessions')
        .insert({
          week_id: weekId,
          title,
          session_order: d,
          notes: deload ? 'Deload — volume −1 série, RPE plafonné ~6–7' : null,
          composition_version: 0,
        })
        .select('id')
        .maybeSingle()
      if (sErr || !sess) throw new Error(sErr?.message ?? 'create session failed')
      await writeComposition(sess.id, picked.items)
      console.log(`S${w + 1} J${d + 1} ${title}`)
    }
  }

  console.log(`\nOK draft → /admin/programs/${programId}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
