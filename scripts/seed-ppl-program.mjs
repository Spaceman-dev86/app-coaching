/**
 * Seed draft Trainly program: PPL (calendrier, 6j, 9 sem dont deload)
 * Usage: node --env-file=.env.local scripts/seed-ppl-program.mjs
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
  load: '228c9b9b-93f0-42d7-85e5-42ce8f6fb965',
}

const BLOCKS = {
  warmUp: 'a1000000-0000-4000-8000-000000000001',
  warmLow: 'e3ab4eec-109a-4446-b418-b786c63c46d8',
  ssArms: '7c1cd67d-992e-4739-a109-d9cd42fafd0d',
  ssLegs: '5c3c8556-0e93-4099-83bf-9b4c35894c01',
}

const DAY_ORDER_BASE = 1000
const MONDAY_ORDER_BASE = 10_000
function encodeDaySessionOrder(dayIndex, indexInDay = 0) {
  const day = Math.min(Math.max(Math.floor(dayIndex), 0), 6)
  const idx = Math.max(0, Math.floor(indexInDay))
  if (day === 0) return MONDAY_ORDER_BASE + idx
  return day * DAY_ORDER_BASE + idx
}

function secToMmSs(seconds) {
  const n = Number(seconds)
  if (!Number.isFinite(n) || n < 0) return '00:00'
  const mm = Math.floor(n / 60)
  const ss = Math.floor(n % 60)
  return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`
}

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
    if (clearLoad) prescriptions = prescriptions.filter((p) => p.unit_id !== U.load)
    if (sets != null) {
      prescriptions = prescriptions.filter((p) => p.unit_id !== U.sets)
      prescriptions = [{ unit_id: U.sets, value: String(sets), varies: false }, ...prescriptions]
    }
    if (rpe != null) {
      prescriptions = prescriptions.filter((p) => p.unit_id !== U.rpe)
      prescriptions = [...prescriptions, { unit_id: U.rpe, value: intRpe(rpe), varies: false }]
    }
    return { ...ex, prescriptions, flat: flatFromRx(prescriptions) }
  })
}

async function writeComposition(sessionId, items) {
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
          load: null,
          rpe: flat.rpe,
          notes: null,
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

function exo(exMap, name, sets, reps, rpe, restSec = 90) {
  return {
    kind: 'exercise',
    exercise_id: exMap.get(name),
    name,
    prescriptions: rx({ sets, reps, rpe, restSec }),
  }
}

function bumpRepRange(reps, delta) {
  if (!delta) return String(reps)
  const m = String(reps).match(/^(\d+)\s*-\s*(\d+)$/)
  if (m) return `${Number(m[1]) + delta}-${Number(m[2]) + delta}`
  const n = Number.parseInt(String(reps), 10)
  if (Number.isFinite(n)) return String(n + delta)
  return String(reps)
}

/** Progression S1→S8 : semaines paires +reps, semaines impaires (0-index) +sets. */
function progressItems(items, weekIndex, deload) {
  if (deload) return items
  const setBump = Math.floor(weekIndex / 2) // 0,0,1,1,2,2,3,3
  const repBump = weekIndex % 2 // 0,1,0,1…
  if (!setBump && !repBump) return items

  return items.map((item) => {
    if (item.kind === 'exercise') {
      const prescriptions = item.prescriptions.map((p) => {
        if (p.unit_id === U.sets && setBump) {
          const n = Number.parseInt(p.value, 10)
          if (!Number.isFinite(n)) return p
          return { ...p, value: String(n + setBump) }
        }
        if (p.unit_id === U.reps && repBump) {
          return { ...p, value: bumpRepRange(p.value, repBump) }
        }
        return p
      })
      return { ...item, prescriptions }
    }
    if (item.kind === 'block' && item.type === 'strength') {
      const exercises = item.exercises.map((ex) => {
        let prescriptions = [...(ex.prescriptions ?? [])]
        if (setBump) {
          const cur =
            Number.parseInt(
              prescriptions.find((p) => p.unit_id === U.sets)?.value ?? String(ex.flat?.sets ?? 3),
              10,
            ) || 3
          prescriptions = prescriptions.filter((p) => p.unit_id !== U.sets)
          prescriptions = [
            { unit_id: U.sets, value: String(cur + setBump), varies: false },
            ...prescriptions,
          ]
        }
        return { ...ex, prescriptions, flat: flatFromRx(prescriptions) }
      })
      return { ...item, exercises }
    }
    return item
  })
}

/**
 * phase: 'base' | 'mid' | 'peak' | 'deload'
 * volumeBonus: +sets on compounds for mid/peak
 */
function makeDayTemplates(exMap, blockCache, phase) {
  const deload = phase === 'deload'
  const bonus = phase === 'peak' ? 1 : phase === 'mid' ? 1 : 0
  const dSets = (n) => {
    const base = n + (deload ? 0 : bonus)
    return deload ? Math.max(2, base - 1) : base
  }
  const dRpe = (v) => {
    if (deload) return Math.min(7, Math.max(5, Number(v) - 1))
    if (phase === 'peak') return Math.min(9, Number(v) + 1)
    return Number(v)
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

  // --- BASE (W1–3 + deload skeleton) ---
  const pushA_base = [
    warmUp(),
    exo(exMap, 'Développé couché barre', dSets(4), '6-8', dRpe(8), 150),
    exo(exMap, 'Développé incliné haltères', dSets(3), '8-10', dRpe(8), 120),
    exo(exMap, 'Développé militaire haltères', dSets(3), '8-10', dRpe(8), 120),
    exo(exMap, 'Élévation latérale haltères', dSets(3), '12-15', dRpe(7), 75),
    exo(exMap, 'Dips', dSets(3), '8-12', dRpe(8), 90),
    ssArms(),
  ]
  const pushB_base = [
    warmUp(),
    exo(exMap, 'Développé couché haltères', dSets(4), '8-10', dRpe(8), 120),
    exo(exMap, 'Développé incliné barre', dSets(3), '8-10', dRpe(8), 120),
    exo(exMap, 'Développé militaire machine', dSets(3), '10-12', dRpe(7), 90),
    exo(exMap, 'Élévation latérale poulie', dSets(3), '12-15', dRpe(7), 75),
    exo(exMap, 'Butterfly', dSets(3), '12-15', dRpe(7), 75),
    exo(exMap, 'Extension triceps poulie', dSets(3), '10-12', dRpe(7), 75),
    exo(exMap, 'Extension triceps overhead poulie', dSets(2), '12-15', dRpe(7), 60),
  ]
  const pullA_base = [
    warmUp(),
    exo(exMap, 'Deadlift', dSets(3), '5-6', dRpe(8), 180),
    exo(exMap, 'Tirage vertical poulie', dSets(4), '8-10', dRpe(8), 120),
    exo(exMap, 'Rowing haltère', dSets(3), '8-10', dRpe(8), 120),
    exo(exMap, 'Tirage horizontal poulie', dSets(3), '10-12', dRpe(7), 90),
    exo(exMap, 'Reverse fly haltères', dSets(3), '12-15', dRpe(7), 75),
    exo(exMap, 'Curl barre', dSets(3), '8-10', dRpe(8), 75),
    exo(exMap, 'Curl marteau', dSets(2), '12-15', dRpe(7), 60),
  ]
  const pullB_base = [
    warmUp(),
    exo(exMap, 'Traction', dSets(4), '6-10', dRpe(8), 120),
    exo(exMap, 'T-bar row', dSets(3), '8-10', dRpe(8), 120),
    exo(exMap, 'Rowing banc incliné', dSets(3), '10-12', dRpe(7), 90),
    exo(exMap, 'Pull-over poulie', dSets(3), '12-15', dRpe(7), 75),
    exo(exMap, 'Shrug haltères', dSets(3), '10-12', dRpe(7), 75),
    exo(exMap, 'Curl haltères', dSets(3), '10-12', dRpe(7), 75),
    exo(exMap, 'Curl poulie', dSets(2), '12-15', dRpe(7), 60),
  ]
  const legsA_base = [
    warmLow(),
    exo(exMap, 'Squat barre', dSets(4), '6-8', dRpe(8), 180),
    exo(exMap, 'Romanian deadlift haltères', dSets(3), '8-10', dRpe(8), 120),
    exo(exMap, 'Leg press 45°', dSets(3), '10-12', dRpe(8), 120),
    ssLegs(),
    exo(exMap, 'Hip thrust machine', dSets(3), '10-12', dRpe(7), 90),
    exo(exMap, 'Mollets debout machine', dSets(4), '10-15', dRpe(7), 60),
  ]
  const legsB_base = [
    warmLow(),
    exo(exMap, 'Front squat', dSets(4), '6-8', dRpe(8), 150),
    exo(exMap, 'Hack squat', dSets(3), '8-10', dRpe(8), 120),
    exo(exMap, 'Romanian deadlift smith machine', dSets(3), '8-10', dRpe(8), 120),
    exo(exMap, 'Fentes haltères', dSets(3), '10-12', dRpe(7), 90),
    exo(exMap, 'Leg curl allongé', dSets(3), '10-12', dRpe(7), 75),
    exo(exMap, 'Mollets assis', dSets(4), '12-15', dRpe(7), 60),
  ]

  // --- MID (W4–6) : swap machines / angles ---
  const pushA_mid = [
    warmUp(),
    exo(exMap, 'Développé couché haltères', dSets(4), '6-8', dRpe(8), 150),
    exo(exMap, 'Développé incliné barre', dSets(3), '8-10', dRpe(8), 120),
    exo(exMap, 'Développé militaire machine', dSets(3), '8-10', dRpe(8), 120),
    exo(exMap, 'Élévation latérale poulie', dSets(4), '12-15', dRpe(7), 75),
    exo(exMap, 'Écarté couché haltères', dSets(3), '12-15', dRpe(7), 75),
    exo(exMap, 'Barre au front', dSets(3), '8-10', dRpe(8), 90),
    ssArms(),
  ]
  const pushB_mid = [
    warmUp(),
    exo(exMap, 'Développé machine assis pectoraux', dSets(4), '8-10', dRpe(8), 120),
    exo(exMap, 'Développé décliné haltères', dSets(3), '8-10', dRpe(8), 120),
    exo(exMap, 'Développé militaire haltères', dSets(3), '10-12', dRpe(7), 90),
    exo(exMap, 'Élévation latérale haltères', dSets(3), '12-15', dRpe(7), 75),
    exo(exMap, 'Reverse fly machine', dSets(3), '12-15', dRpe(7), 75),
    exo(exMap, 'Extension triceps overhead poulie', dSets(3), '10-12', dRpe(7), 75),
    exo(exMap, 'Dips', dSets(2), '8-12', dRpe(8), 90),
  ]
  const pullA_mid = [
    warmUp(),
    exo(exMap, 'Traction', dSets(4), '5-8', dRpe(8), 150),
    exo(exMap, 'T-bar row', dSets(4), '8-10', dRpe(8), 120),
    exo(exMap, 'Tirage horizontal machine', dSets(3), '10-12', dRpe(7), 90),
    exo(exMap, 'Tirage vertical machine', dSets(3), '10-12', dRpe(7), 90),
    exo(exMap, 'Reverse fly haltères', dSets(3), '12-15', dRpe(7), 75),
    exo(exMap, 'Curl poulie', dSets(3), '10-12', dRpe(7), 75),
    exo(exMap, 'Curl marteau', dSets(3), '12-15', dRpe(7), 60),
  ]
  const pullB_mid = [
    warmUp(),
    exo(exMap, 'Deadlift', dSets(3), '5-6', dRpe(8), 180),
    exo(exMap, 'Rowing banc incliné', dSets(4), '8-10', dRpe(8), 120),
    exo(exMap, 'Tirage vertical poulie', dSets(3), '8-10', dRpe(8), 120),
    exo(exMap, 'Pull-over poulie', dSets(3), '12-15', dRpe(7), 75),
    exo(exMap, 'Shrug haltères', dSets(4), '10-12', dRpe(7), 75),
    exo(exMap, 'Curl barre', dSets(3), '8-10', dRpe(8), 75),
    exo(exMap, 'Curl haltères', dSets(2), '12-15', dRpe(7), 60),
  ]
  const legsA_mid = [
    warmLow(),
    exo(exMap, 'Hack squat', dSets(4), '6-8', dRpe(8), 150),
    exo(exMap, 'Romanian deadlift smith machine', dSets(3), '8-10', dRpe(8), 120),
    exo(exMap, 'Front squat', dSets(3), '6-8', dRpe(8), 150),
    ssLegs(),
    exo(exMap, 'Fentes haltères', dSets(3), '10-12', dRpe(7), 90),
    exo(exMap, 'Mollets assis', dSets(4), '12-15', dRpe(7), 60),
  ]
  const legsB_mid = [
    warmLow(),
    exo(exMap, 'Squat barre', dSets(4), '5-7', dRpe(8), 180),
    exo(exMap, 'Leg press 45°', dSets(4), '10-12', dRpe(8), 120),
    exo(exMap, 'Romanian deadlift haltères', dSets(3), '8-10', dRpe(8), 120),
    exo(exMap, 'Good morning', dSets(3), '10-12', dRpe(7), 90),
    exo(exMap, 'Leg curl allongé', dSets(3), '10-12', dRpe(7), 75),
    exo(exMap, 'Hip thrust machine', dSets(3), '10-12', dRpe(7), 90),
    exo(exMap, 'Mollets debout machine', dSets(4), '10-15', dRpe(7), 60),
  ]

  // --- PEAK (W7–8) : densify + slight swaps ---
  const pushA_peak = [
    warmUp(),
    exo(exMap, 'Développé couché barre', dSets(5), '5-7', dRpe(8), 150),
    exo(exMap, 'Développé incliné haltères', dSets(4), '8-10', dRpe(8), 120),
    exo(exMap, 'Développé militaire haltères', dSets(4), '8-10', dRpe(8), 120),
    exo(exMap, 'Élévation latérale haltères', dSets(4), '12-15', dRpe(8), 60),
    exo(exMap, 'Dips', dSets(3), '8-12', dRpe(8), 90),
    ssArms(),
  ]
  const pushB_peak = [
    warmUp(),
    exo(exMap, 'Développé couché haltères', dSets(4), '6-8', dRpe(8), 120),
    exo(exMap, 'Développé décliné haltères', dSets(3), '8-10', dRpe(8), 120),
    exo(exMap, 'Développé militaire machine', dSets(3), '8-10', dRpe(8), 90),
    exo(exMap, 'Élévation latérale poulie', dSets(4), '12-15', dRpe(8), 60),
    exo(exMap, 'Butterfly', dSets(3), '12-15', dRpe(7), 75),
    exo(exMap, 'Barre au front', dSets(3), '8-10', dRpe(8), 75),
    exo(exMap, 'Extension triceps poulie', dSets(3), '10-12', dRpe(8), 60),
  ]
  const pullA_peak = [
    warmUp(),
    exo(exMap, 'Deadlift', dSets(4), '4-6', dRpe(8), 180),
    exo(exMap, 'Tirage vertical poulie', dSets(4), '8-10', dRpe(8), 120),
    exo(exMap, 'Rowing haltère', dSets(4), '8-10', dRpe(8), 120),
    exo(exMap, 'Tirage horizontal poulie', dSets(3), '10-12', dRpe(8), 90),
    exo(exMap, 'Reverse fly haltères', dSets(3), '12-15', dRpe(7), 60),
    exo(exMap, 'Curl barre', dSets(3), '8-10', dRpe(8), 75),
    exo(exMap, 'Curl marteau', dSets(3), '10-12', dRpe(7), 60),
  ]
  const pullB_peak = [
    warmUp(),
    exo(exMap, 'Traction', dSets(4), '6-10', dRpe(8), 120),
    exo(exMap, 'T-bar row', dSets(4), '6-8', dRpe(8), 120),
    exo(exMap, 'Rowing banc incliné', dSets(3), '8-10', dRpe(8), 90),
    exo(exMap, 'Pull-over poulie', dSets(3), '12-15', dRpe(7), 75),
    exo(exMap, 'Shrug haltères', dSets(4), '8-12', dRpe(8), 75),
    exo(exMap, 'Curl haltères', dSets(3), '10-12', dRpe(8), 75),
    exo(exMap, 'Curl poulie', dSets(3), '12-15', dRpe(7), 60),
  ]
  const legsA_peak = [
    warmLow(),
    exo(exMap, 'Squat barre', dSets(5), '5-7', dRpe(8), 180),
    exo(exMap, 'Romanian deadlift haltères', dSets(4), '8-10', dRpe(8), 120),
    exo(exMap, 'Leg press 45°', dSets(4), '10-12', dRpe(8), 120),
    ssLegs(),
    exo(exMap, 'Hip thrust machine', dSets(3), '8-10', dRpe(8), 90),
    exo(exMap, 'Mollets debout machine', dSets(4), '10-15', dRpe(8), 60),
  ]
  const legsB_peak = [
    warmLow(),
    exo(exMap, 'Front squat', dSets(4), '5-7', dRpe(8), 150),
    exo(exMap, 'Hack squat', dSets(4), '8-10', dRpe(8), 120),
    exo(exMap, 'Romanian deadlift smith machine', dSets(3), '8-10', dRpe(8), 120),
    exo(exMap, 'Fentes haltères', dSets(3), '10-12', dRpe(8), 90),
    exo(exMap, 'Leg curl allongé', dSets(3), '10-12', dRpe(7), 75),
    exo(exMap, 'Mollets assis', dSets(4), '12-15', dRpe(8), 60),
  ]

  const pack = {
    base: { pushA: pushA_base, pushB: pushB_base, pullA: pullA_base, pullB: pullB_base, legsA: legsA_base, legsB: legsB_base },
    mid: { pushA: pushA_mid, pushB: pushB_mid, pullA: pullA_mid, pullB: pullB_mid, legsA: legsA_mid, legsB: legsB_mid },
    peak: { pushA: pushA_peak, pushB: pushB_peak, pullA: pullA_peak, pullB: pullB_peak, legsA: legsA_peak, legsB: legsB_peak },
    deload: { pushA: pushA_base, pushB: pushB_base, pullA: pullA_base, pullB: pullB_base, legsA: legsA_base, legsB: legsB_base },
  }
  return pack[phase]
}

function phaseForWeek(weekIndex) {
  // 0..8 → W1..W9
  if (weekIndex <= 2) return 'base'
  if (weekIndex <= 5) return 'mid'
  if (weekIndex <= 7) return 'peak'
  return 'deload'
}

async function main() {
  const exNames = [
    'Développé couché barre',
    'Développé couché haltères',
    'Développé incliné haltères',
    'Développé incliné barre',
    'Développé décliné haltères',
    'Développé machine assis pectoraux',
    'Butterfly',
    'Écarté couché haltères',
    'Dips',
    'Développé militaire haltères',
    'Développé militaire machine',
    'Élévation latérale haltères',
    'Élévation latérale poulie',
    'Reverse fly haltères',
    'Reverse fly machine',
    'Extension triceps poulie',
    'Extension triceps overhead poulie',
    'Barre au front',
    'Traction',
    'Tirage vertical poulie',
    'Tirage vertical machine',
    'Rowing haltère',
    'Rowing banc incliné',
    'T-bar row',
    'Tirage horizontal poulie',
    'Tirage horizontal machine',
    'Pull-over poulie',
    'Curl barre',
    'Curl haltères',
    'Curl marteau',
    'Curl poulie',
    'Shrug haltères',
    'Deadlift',
    'Squat barre',
    'Front squat',
    'Hack squat',
    'Leg press 45°',
    'Romanian deadlift haltères',
    'Romanian deadlift smith machine',
    'Good morning',
    'Leg curl allongé',
    'Fentes haltères',
    'Hip thrust machine',
    'Mollets debout machine',
    'Mollets assis',
  ]
  const exMap = await mustExercises(exNames)
  const blockCache = {
    warmUp: await loadBlock(BLOCKS.warmUp),
    warmLow: await loadBlock(BLOCKS.warmLow),
    ssArms: await loadBlock(BLOCKS.ssArms),
    ssLegs: await loadBlock(BLOCKS.ssLegs),
  }

  const coachId = '2a4574b4-8e23-46aa-815b-73ab15246899'
  const OLD_PPL = 'ab014fba-868d-4c8d-aec9-5082b0a34d89'

  // Remplace l’ancien brouillon PPL (soft-delete)
  await supabase
    .from('programs')
    .update({ deleted_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    .eq('id', OLD_PPL)
    .is('deleted_at', null)

  const { data: prog, error: pErr } = await supabase
    .from('programs')
    .insert({
      coach_id: coachId,
      title: 'PPL',
      description:
        'Push / Pull / Legs avancé — 6 jours/sem (lun–sam), dimanche off. 9 semaines dont 1 deload. Hypertrophie, RPE only. Progression chaque semaine (+série ou +rep) · variation S4–6 · pic S7–8 · deload S9.',
      goal: 'hypertrophy',
      level: 'avancé',
      duration: '9 semaines',
      is_calendar: true,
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

  const weeks = Array.from({ length: 9 }, (_, i) => ({
    id: randomUUID(),
    program_id: programId,
    week_order: i,
    title: i === 8 ? 'Semaine 9 — Deload' : `Semaine ${i + 1}`,
  }))
  const { error: wErr } = await supabase.from('program_weeks').insert(weeks)
  if (wErr) throw new Error(wErr.message)

  // Lun–Sam : Push / Pull / Legs ×2 (variantes internes A/B, titres sans suffixe)
  const dayPlan = [
    { day: 0, key: 'pushA', title: 'Push' },
    { day: 1, key: 'pullA', title: 'Pull' },
    { day: 2, key: 'legsA', title: 'Legs' },
    { day: 3, key: 'pushB', title: 'Push' },
    { day: 4, key: 'pullB', title: 'Pull' },
    { day: 5, key: 'legsB', title: 'Legs' },
  ]

  for (let w = 0; w < 9; w += 1) {
    const phase = phaseForWeek(w)
    const deload = phase === 'deload'
    const templates = makeDayTemplates(exMap, blockCache, phase)
    const weekId = weeks[w].id
    for (const slot of dayPlan) {
      const title = deload ? `${slot.title} (deload)` : slot.title
      const { data: sess, error: sErr } = await supabase
        .from('sessions')
        .insert({
          week_id: weekId,
          title,
          session_order: encodeDaySessionOrder(slot.day, 0),
          notes: deload
            ? 'Deload — volume −1 série, RPE plafonné'
            : `Progression S${w + 1} — ${
                w % 2 === 1 ? '+1 rep sur les exos' : w === 0 ? 'base' : '+1 série cumulée'
              }`,
          composition_version: 0,
        })
        .select('id')
        .maybeSingle()
      if (sErr || !sess) throw new Error(sErr?.message ?? 'create session failed')
      const items = progressItems(templates[slot.key], w, deload)
      await writeComposition(sess.id, items)
      console.log(`S${w + 1} D${slot.day} ${title} [${phase}]`)
    }
  }

  console.log(`\nOK draft → /admin/programs/${programId}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
