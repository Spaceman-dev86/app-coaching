/**
 * Seed draft Trainly catalog: Full body à la maison
 * 8 sem. · calendrier lun–mer · débutant · remise en forme
 * Usage: node --env-file=.env.local scripts/seed-full-body-maison-program.mjs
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
  note: '026f22ad-7f70-4983-a360-d9ef220928ff',
}

/** Bloc cardio maison (Burpees / Jumping jack / Crunch) — pas d’échauffement machines. */
const CARDIO_HOME_BLOCK = '31a2c967-f12b-4cb0-a867-da5174e502a8'
const COACH_ID = '2a4574b4-8e23-46aa-815b-73ab15246899'
const TITLE = 'Full body à la maison'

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
  if (!Number.isFinite(n)) return '6'
  return String(Math.min(10, Math.max(1, n)))
}

function rx({ sets, reps, rpe, restSec, note } = {}) {
  const out = []
  if (sets != null && sets !== '') out.push({ unit_id: U.sets, value: String(sets), varies: false, group: 0 })
  if (reps != null && reps !== '') out.push({ unit_id: U.reps, value: String(reps), varies: false, group: 0 })
  if (rpe != null && rpe !== '') out.push({ unit_id: U.rpe, value: intRpe(rpe), varies: false, group: 0 })
  if (restSec != null && restSec !== '') {
    out.push({ unit_id: U.rest_s, value: secToMmSs(restSec), varies: false, group: 0 })
  }
  if (note) out.push({ unit_id: U.note, value: String(note), varies: false, group: 0 })
  return out
}

function flatFromRx(prescriptions) {
  const by = {}
  for (const p of prescriptions) {
    if ((p.group ?? 0) !== 0) continue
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

function overlayBlockRx(exercises, { rpe } = {}) {
  return exercises.map((ex) => {
    let prescriptions = (ex.prescriptions ?? []).filter((p) => p?.unit_id)
    if (rpe != null) {
      prescriptions = prescriptions.filter((p) => p.unit_id !== U.rpe)
      prescriptions = [
        ...prescriptions,
        { unit_id: U.rpe, value: intRpe(rpe), varies: false, group: 0 },
      ]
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
          type: item.type ?? 'warmup',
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

/** Progression volume débutant (pas de charge lourde). */
function phaseForWeek(w) {
  if (w <= 1) return 'base' // S1-2
  if (w <= 3) return 'build' // S3-4
  if (w <= 5) return 'dense' // S5-6
  if (w === 6) return 'peak' // S7
  return 'deload' // S8
}

function volumeForPhase(phase) {
  switch (phase) {
    case 'base':
      return { sets: 3, reps: '12-15', rpe: 6, rest: 60 }
    case 'build':
      return { sets: 3, reps: '15', rpe: 6, rest: 60 }
    case 'dense':
      return { sets: 4, reps: '12-15', rpe: 7, rest: 45 }
    case 'peak':
      return { sets: 4, reps: '15', rpe: 7, rest: 45 }
    case 'deload':
    default:
      return { sets: 2, reps: '10-12', rpe: 5, rest: 60 }
  }
}

function exo(exMap, name, vol, { note, restSec, reps, sets, rpe } = {}) {
  return {
    kind: 'exercise',
    exercise_id: exMap.get(name),
    name,
    prescriptions: rx({
      sets: sets ?? vol.sets,
      reps: reps ?? vol.reps,
      rpe: rpe ?? vol.rpe,
      restSec: restSec ?? vol.rest,
      note,
    }),
  }
}

function cardioHome(block, phase) {
  const rpe = phase === 'deload' ? 4 : 5
  return {
    kind: 'block',
    type: 'crosstraining',
    title: block.name,
    notes: block.notes,
    timer_note: block.timer_note,
    sport_id: block.sport_id,
    expected_result_unit_id: block.expected_result_unit_id,
    source_block_library_id: block.id,
    exercises: overlayBlockRx(block.exercises, { rpe }),
  }
}

/**
 * Cardio maison ponctuel (1 séance / certaines semaines, jamais en deload).
 * Quand présent : remplace les 3 derniers accessoires (bloc conséquent).
 * S2 Lun · S4 Mer · S5 Ven · S7 Lun
 */
function cardioDayForWeek(weekIndex, phase) {
  if (phase === 'deload') return null
  const map = { 1: 'A', 3: 'B', 4: 'C', 6: 'A' }
  return map[weekIndex] ?? null
}

/** Notes séance destinées au client (tutoiement, conseils pratiques). */
function clientSessionNotes({ phase, dayKey, hasCardio, weekIndex }) {
  if (phase === 'deload') {
    const deload = [
      'Semaine plus douce : écoute ton corps et garde des charges très confortables.',
      'Objectif récupération — respire bien entre les séries, pas besoin de forcer.',
      'Tu as bien avancé : aujourd’hui on allège pour mieux repartir la semaine prochaine.',
    ]
    return deload[weekIndex % deload.length]
  }

  if (hasCardio) {
    const cardio = [
      'Bloc cardio un peu corsé : n’hésite pas à souffler entre les tours et à adapter le rythme.',
      'Le cardio est long — prends des pauses si le souffle monte trop, la qualité prime.',
      'Adapte l’intensité à ton niveau : mieux vaut finir le bloc proprement que tout donner trop tôt.',
    ]
    return cardio[weekIndex % cardio.length]
  }

  const byDay = {
    A: [
      'Adapte les charges (élastique / haltères) à ton niveau — tu dois pouvoir finir toutes les séries.',
      'N’hésite pas à prendre des pauses entre les exercices si tu es essoufflé·e.',
      'Descends tranquillement sur les squats et fentes : le contrôle vaut mieux que la vitesse.',
      'Garde le dos confortable : si ça tire trop, réduis l’amplitude ou l’élastique.',
    ],
    B: [
      'Travaille en douceur sur les mouvements de dos : charge légère, dos droit, respiration calme.',
      'Si un exercice te paraît trop dur, diminue les reps ou allonge un peu le repos.',
      'Adapte la tension de l’élastique pour sentir l’effort sans forcer jusqu’à l’échec.',
      'Hydrate-toi et prends le temps de bien placer chaque série — pas de course.',
    ],
    C: [
      'Séance mixte : avance à ton rythme et note ce qui te paraît facile ou exigeant.',
      'N’hésite pas à marcher un peu entre deux exercices si tu as besoin de récupérer.',
      'Choisis des haltères / un élastique avec lesquels tu restes à l’aise jusqu’à la dernière série.',
      'Sourire et respiration : chaque séance compte, même sans charge lourde.',
    ],
  }
  const pool = byDay[dayKey] ?? byDay.A
  const phaseHint =
    phase === 'base'
      ? 'On pose les bases — priorise la technique.'
      : phase === 'build'
        ? 'Tu montes progressivement en volume : écoute la fatigue.'
        : phase === 'dense'
          ? 'Un peu plus dense cette semaine : les pauses sont tes amies.'
          : 'Semaine forte mais toujours contrôlée — arrête-toi avant de forcer trop.'

  return `${pool[weekIndex % pool.length]} ${phaseHint}`
}

/**
 * 3 full-body distincts (lun / mer / ven).
 * Majorité poids du corps + élastique ; quelques haltères simples.
 * Pas de traction / muscle-up / pistol / développé couché haltères / back extension machine.
 */
function makeDayTemplates(exMap, cardioBlock, phase, weekIndex) {
  const vol = volumeForPhase(phase)
  const late = weekIndex >= 4 // S5+ : un peu plus d’haltères / variété
  const cardioKey = cardioDayForWeek(weekIndex, phase)

  // ~5–6 exos / séance (−2 vs version précédente). Cardio ponctuel → −2 accessoires.
  const A = [
    exo(
      exMap,
      late ? 'Goblet squat' : 'Squat poids du corps',
      vol,
      late
        ? { note: 'Choisis un haltère avec lequel tu restes stable jusqu’à la fin' }
        : { note: 'Pieds largeur d’épaules — descends à ton rythme' },
    ),
    exo(
      exMap,
      late ? 'Fentes haltères' : 'Fente poids du corps',
      vol,
      late
        ? { note: 'Charges légères ; appuie-toi au mur si l’équilibre est fragile' }
        : { note: 'Petit pas si besoin — le genou avant reste confortable' },
    ),
    exo(exMap, 'Développé militaire élastique', vol, {
      note: 'Adapte la tension de l’élastique : effort présent, jamais douloureux',
    }),
    exo(exMap, 'Rowing élastique', vol, {
      note: 'Tire vers toi sans te pencher en arrière — serre bien les omoplates',
    }),
    exo(exMap, 'Planche latérale', vol, {
      sets: Math.max(2, vol.sets - 1),
      reps: phase === 'deload' ? '20s' : phase === 'peak' ? '40s' : '30s',
      restSec: 45,
      note: 'Pose le genou si c’est trop dur — chaque côté compte',
    }),
  ]

  const B = [
    exo(exMap, late ? 'Romanian deadlift haltères' : 'Good morning', vol, {
      note: late
        ? 'Dos neutre, charges légères — arrête-toi si le bas du dos proteste'
        : 'Pousse les fesses en arrière, dos droit, amplitude confortable',
    }),
    exo(exMap, late ? 'Squat élastique' : 'Squat poids du corps', vol, {
      note: late
        ? 'Élastique confortable : tu dois pouvoir respirer jusqu’à la dernière rep'
        : 'Amplitude à ton aise — pas besoin d’aller trop bas',
    }),
    exo(exMap, 'Tirage vertical élastique', vol, {
      note: 'Ancre l’élastique haut et tire vers la poitrine, sans hausser les épaules',
    }),
    exo(exMap, late ? 'Rowing haltère' : 'Rowing élastique', vol, {
      note: late
        ? 'Un côté après l’autre — haltère léger, dos plat comme une table'
        : 'Adapte l’élastique pour sentir le dos sans forcer les bras seuls',
    }),
    exo(exMap, 'Hollow hold', vol, {
      sets: Math.max(2, vol.sets - 1),
      reps: phase === 'deload' ? '15s' : '25s',
      restSec: 45,
      note: 'Bas du dos collé au sol — plie les genoux si c’est trop dur',
    }),
  ]

  const C = [
    exo(exMap, 'Squat poids du corps', vol, {
      note: 'Tempo tranquille : 2 secondes pour descendre, 1 pour remonter',
    }),
    exo(exMap, late ? 'Fentes haltères' : 'Fente poids du corps', vol, {
      note: late
        ? 'Haltères légers ; raccourcis le pas si tu perds l’équilibre'
        : 'Garde le buste droit — n’hésite pas à t’aider d’un meuble',
    }),
    exo(
      exMap,
      late ? 'Développé militaire haltères' : 'Développé militaire élastique',
      vol,
      late
        ? { note: 'Assis ou debout selon ton confort — charges vraiment légères' }
        : { note: 'Élastique adapté à ton niveau, poussée verticale contrôlée' },
    ),
    exo(exMap, 'Rowing élastique', vol, {
      note: 'Expire en tirant — serre les omoplates une seconde en haut',
    }),
    exo(exMap, 'Crunch bicyclette', vol, {
      sets: Math.max(2, vol.sets - 1),
      reps: phase === 'deload' ? '10/côté' : '12/côté',
      restSec: 45,
      note: 'Lent et propre : le genou oppose le coude opposé',
    }),
    exo(exMap, 'Planche jambe levée', vol, {
      sets: Math.max(2, vol.sets - 1),
      reps: phase === 'deload' ? '20s' : '30s',
      restSec: 45,
      note: 'Si c’est trop dur, reste en planche classique sans lever la jambe',
    }),
  ]

  /** Cardio en tête + retire 2 accessoires (séances déjà allégées). */
  function withOptionalCardio(key, items) {
    if (cardioKey !== key) return items
    return [cardioHome(cardioBlock, phase), ...items.slice(0, Math.max(0, items.length - 2))]
  }

  return {
    A: withOptionalCardio('A', A),
    B: withOptionalCardio('B', B),
    C: withOptionalCardio('C', C),
  }
}

async function main() {
  const exNames = [
    'Squat poids du corps',
    'Squat élastique',
    'Goblet squat',
    'Fente poids du corps',
    'Fentes haltères',
    'Good morning',
    'Romanian deadlift haltères',
    'Développé militaire élastique',
    'Développé militaire haltères',
    'Rowing élastique',
    'Rowing haltère',
    'Tirage vertical élastique',
    'Planche latérale',
    'Planche jambe levée',
    'Hollow hold',
    'Crunch bicyclette',
  ]
  const exMap = await mustExercises(exNames)
  const cardioBlock = await loadBlock(CARDIO_HOME_BLOCK)

  // Idempotent : soft-delete anciens drafts même titre
  const { data: existing } = await supabase
    .from('programs')
    .select('id')
    .eq('coach_id', COACH_ID)
    .eq('title', TITLE)
    .eq('is_trainly_catalog', true)
    .is('deleted_at', null)
  for (const p of existing ?? []) {
    await supabase
      .from('programs')
      .update({ deleted_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq('id', p.id)
    console.log('archived previous', p.id)
  }

  const { data: prog, error: pErr } = await supabase
    .from('programs')
    .insert({
      coach_id: COACH_ID,
      title: TITLE,
      description:
        'Remise en forme débutant — full body à la maison (poids du corps, élastique, quelques haltères légers). 8 semaines · 3 séances/sem (lun / mer / ven) · volume progressif, pas de charges lourdes. Cardio maison ponctuel (remplace 3 exos). Pas de traction / muscle-up / pistol / développé couché.',
      goal: 'remise en forme',
      level: 'débutant',
      duration: '8 semaines',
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

  const weeks = Array.from({ length: 8 }, (_, i) => ({
    id: randomUUID(),
    program_id: programId,
    week_order: i,
    title: i === 7 ? 'Semaine 8 — Deload' : `Semaine ${i + 1}`,
  }))
  const { error: wErr } = await supabase.from('program_weeks').insert(weeks)
  if (wErr) throw new Error(wErr.message)

  const dayPlan = [
    { day: 0, key: 'A', title: 'Full body A — jambes / poussée' }, // lun
    { day: 2, key: 'B', title: 'Full body B — tirage / charnière' }, // mer
    { day: 4, key: 'C', title: 'Full body C — mix maison' }, // ven
  ]
  const dayLabel = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

  for (let w = 0; w < 8; w += 1) {
    const phase = phaseForWeek(w)
    const templates = makeDayTemplates(exMap, cardioBlock, phase, w)
    const cardioKey = cardioDayForWeek(w, phase)
    const weekId = weeks[w].id
    for (const slot of dayPlan) {
      const title = phase === 'deload' ? `${slot.title} (deload)` : slot.title
      const hasCardio = cardioKey === slot.key
      const { data: sess, error: sErr } = await supabase
        .from('sessions')
        .insert({
          week_id: weekId,
          title,
          session_order: encodeDaySessionOrder(slot.day, 0),
          notes: clientSessionNotes({
            phase,
            dayKey: slot.key,
            hasCardio,
            weekIndex: w,
          }),
          composition_version: 0,
        })
        .select('id')
        .maybeSingle()
      if (sErr || !sess) throw new Error(sErr?.message ?? 'create session failed')
      await writeComposition(sess.id, templates[slot.key])
      console.log(
        `S${w + 1} ${dayLabel[slot.day]} ${title} [${phase}]${hasCardio ? ' +cardio' : ''}`,
      )
    }
  }

  console.log(`\nOK draft → /admin/programs/${programId}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
