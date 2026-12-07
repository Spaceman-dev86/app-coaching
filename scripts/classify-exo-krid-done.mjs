/**
 * Classify C:/Users/remis/Downloads/exo krid/done → proposed KRID exercise rows.
 * Usage: node scripts/classify-exo-krid-done.mjs
 */
import fs from 'fs'
import path from 'path'

const DONE = 'C:/Users/remis/Downloads/exo krid/done'
const OUT = path.join(DONE, '_mapping_preview.json')
const OUT_MD = path.join(DONE, '_mapping_preview.md')

const inventoryRaw = fs
  .readFileSync(path.join(DONE, '_inventory.json'), 'utf8')
  .replace(/^\uFEFF/, '')
const inventory = JSON.parse(inventoryRaw)
const files = (Array.isArray(inventory) ? inventory : [inventory]).filter(
  (f) => f.ext && !String(f.name).startsWith('_'),
)

function norm(s) {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/[^a-z0-9\s&']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function titleCaseFr(s) {
  const small = new Set(['de', 'du', 'des', 'a', 'à', 'au', 'aux', 'et', 'en', 'sur', 'une', 'un', 'le', 'la', 'les'])
  return s
    .split(' ')
    .map((w, i) => {
      if (!w) return w
      if (i > 0 && small.has(w.toLowerCase())) return w.toLowerCase()
      return w.charAt(0).toUpperCase() + w.slice(1)
    })
    .join(' ')
}

/** Explicit filename → display name overrides */
const NAME_OVERRIDES = {
  'assault_bike': 'Assault bike',
  'back extention': 'Back extension',
  'barre au front': 'Barre au front',
  "barre au front haltère": 'Barre au front haltères',
  "bobine d'andrieu": "Bobine d'Andrieu",
  'box squat': 'Box squat',
  'butterfly': 'Butterfly',
  'corde a sauter': 'Corde à sauter',
  'crunch balon': 'Crunch ballon',
  'crunch bicyclette': 'Crunch bicyclette',
  'crunch latéral': 'Crunch latéral',
  'crunch machine': 'Crunch machine',
  'crunch poulie': 'Crunch poulie',
  'crunch surélevé': 'Crunch surélevé',
  'crunch': 'Crunch',
  'curl assie': 'Curl assis',
  'curl barre': 'Curl barre',
  'curl elastique': 'Curl élastique',
  'curl haltere': 'Curl haltères',
  'curl machine': 'Curl machine',
  'curl marteau': 'Curl marteau',
  'curl poignet': 'Curl poignet',
  'curl poulie': 'Curl poulie',
  'dev incline barre': 'Développé incliné barre',
  'dev incline haltère': 'Développé incliné haltères',
  'dev incline smith machine': 'Développé incliné smith machine',
  'dev militaire debout': 'Développé militaire debout',
  'dev militaire elestique': 'Développé militaire élastique',
  'dev militaire haltère': 'Développé militaire haltères',
  'dev militaire smith machine': 'Développé militaire smith machine',
  'developpe décliné haltère': 'Développé décliné haltères',
  'developpe décliné smith machine': 'Développé décliné smith machine',
  'developpe décliné': 'Développé décliné barre',
  'developpe militaire machine': 'Développé militaire machine',
  'developpe-couche prise séré': 'Développé couché prise serrée',
  'developpe-couche-halteres': 'Développé couché haltères',
  'developpe-couche-smith-machine': 'Développé couché smith machine',
  'developpe-couche': 'Développé couché barre',
  'developpe-machine-assis-pectoraux 5': 'Développé machine assis pectoraux',
  'developpe-machine-incliné assis': 'Développé machine incliné assis',
  'dips guidé': 'Dips guidé',
  'dips': 'Dips',
  'ecarte couche': 'Écarté couché haltères',
  'elevation frontal haltère': 'Élévation frontale haltères',
  'elevation frontale elastique': 'Élévation frontale élastique',
  'elevation frontale poulie': 'Élévation frontale poulie',
  'elevation lateral elastique': 'Élévation latérale élastique',
  'elevation lateral haltère': 'Élévation latérale haltères',
  'elevation lateral machine': 'Élévation latérale machine',
  'elevation lateral poulie': 'Élévation latérale poulie',
  'elliptique': 'Elliptique',
  'extention triceps barre': 'Extension triceps barre',
  'extention triceps cable': 'Extension triceps poulie',
  'extention triceps haltère': 'Extension triceps haltères',
  'extention triceps machine': 'Extension triceps machine',
  'face pull': 'Face pull',
  'fente lesté': 'Fente lestée barre',
  'fente PDC': 'Fente poids du corps',
  'fentes box': 'Fentes box',
  'fentes bulgares': 'Fentes bulgares',
  'fentes haltère': 'Fentes haltères',
  'front squat': 'Front squat',
  'gobelet squat': 'Goblet squat',
  'good morning': 'Good morning',
  'hack squat': 'Hack squat',
  'high pull': 'High pull',
  'hip extention poulie': 'Hip extension poulie',
  'hip trust barre': 'Hip thrust barre',
  'hip trust machine': 'Hip thrust machine',
  'leg curl alongé': 'Leg curl allongé',
  'leg curl assie': 'Leg curl assis',
  'leg extension 2': 'Leg extension',
  'leg press 45°': 'Leg press 45°',
  'leg press horizontal': 'Leg press horizontal',
  'mollet leg press': 'Mollets leg press',
  'mollets assis': 'Mollets assis',
  'mollets debout machine': 'Mollets debout machine',
  'mollets extention': 'Mollets extension',
  'mollets smith machine': 'Mollets smith machine',
  'montees de genoux': 'Montées de genoux',
  'oiseau à la poulie assie': 'Oiseau poulie assis',
  'oiseau à la poulie': 'Oiseau poulie',
  'overhead cable triceps extention': 'Extension triceps overhead poulie',
  'planche jambe levee': 'Planche jambe levée',
  'planche laterale': 'Planche latérale',
  'pull over poulie': 'Pull-over poulie',
  'rameur': 'Rameur',
  'releve de jambes': 'Relève de jambes',
  'releves de genoux': 'Relèves de genoux',
  'reverse fly haltère': 'Reverse fly haltères',
  'reverse fly machine': 'Reverse fly machine',
  'rowing banc': 'Rowing banc',
  'rowing barre': 'Rowing barre',
  'rowing elastique': 'Rowing élastique',
  'rowing haltère': 'Rowing haltère',
  'rowing inverssé': 'Rowing inversé',
  'rowing': 'Rowing',
  'russian twist': 'Russian twist',
  'SDT surélevé': 'Deadlift deficit',
  'rowing banc': 'Rowing banc incliné',
  'SDT tendu haltère': 'Romanian deadlift haltères',
  'SDT tendu smith machine': 'Romanian deadlift smith machine',
  'SDT trap barre': 'Deadlift trap bar',
  'SDT': 'Deadlift',
  'shrug barre': 'Shrug barre',
  'shrug haltère': 'Shrug haltères',
  'side box_jump': 'Side box jump',
  'ski_erg': 'Ski erg',
  'squat elastique': 'Squat élastique',
  'squat haltère': 'Squat haltères',
  'squat pdc': 'Squat poids du corps',
  'squat smith machine': 'Squat smith machine',
  'squat': 'Squat barre',
  'sumo sdt': 'Sumo deadlift',
  'T barre': 'T-bar row',
  't horizontal machine': 'Tirage horizontal machine',
  't horizontal poulie': 'Tirage horizontal poulie',
  't horizontal prise large': 'Tirage horizontal prise large',
  'tapis de course': 'Tapis de course',
  'tirage vertical elastique': 'Tirage vertical élastique',
  'tirage vertical machine': 'Tirage vertical machine',
  'tirage vertical poulie': 'Tirage vertical poulie',
  'tirage vertical prise neutre': 'Tirage vertical prise neutre',
  'tirage vertical suplination': 'Tirage vertical supination',
  'tirage vertical une main': 'Tirage vertical une main',
  'abducteurs': 'Abducteurs',
  'adducteurs': 'Adducteurs',
  // crossfit
  'box_jump': 'Box jump',
  'burpees': 'Burpees',
  'clean&jerk': 'Clean & Jerk',
  'db_snath': 'DB snatch',
  'double_unders': 'Double unders',
  'free handstand_push_up': 'Handstand push-up free',
  'handstand_push_up wall': 'Handstand push-up wall',
  'hang_power_clean': 'Hang power clean',
  'hollow': 'Hollow hold',
  'jumping jack': 'Jumping jack',
  'kettlebell swing': 'Kettlebell swing',
  'muscle_up': 'Muscle-up',
  'overhead squat': 'Overhead squat',
  'power_clean': 'Power clean',
  'power_snatch': 'Power snatch',
  'snatch': 'Snatch',
  'squat jump': 'Squat jump',
  'squat pistolet': 'Pistol squat',
  'thruster': 'Thruster',
  'toes_to_bar': 'Toes-to-bar',
  'velo': 'Vélo',
  'wall_walk': 'Wall walk',
}

function inferType(rawName, displayName, isCrossfit) {
  const n = norm(rawName + ' ' + displayName)
  // Order matters
  if (
    /\b(poulie|cable|câble|face pull|tirage vertical|tirage horizontal|t horizontal|oiseau|pull over poulie|hip extension poulie|overhead cable)\b/.test(
      n,
    ) ||
    n.includes('face pull')
  ) {
    return 'Poulie'
  }
  if (/\b(elastique|elestique|élastique)\b/.test(n)) return 'Élastique'
  if (/\b(smith|machine|hack squat|leg press|leg curl|leg extension|butterfly|abducteurs|adducteurs|dips guide|hip thrust machine|crunch machine|curl machine)\b/.test(n)) {
    return 'Machine'
  }
  if (
    /\b(haltère|haltere|halteres|haltères|db snatch|kettlebell)\b/.test(n) ||
    n.includes('goblet')
  ) {
    return 'Haltères'
  }
  if (
    /\b(tapis|rameur|assault|ski erg|elliptique|corde a sauter|corde à sauter|velo|vélo|jumping jack|montees de genoux|montées de genoux)\b/.test(
      n,
    )
  ) {
    return 'Cardio'
  }
  if (
    /\b(pdc|poids du corps|planche|fente poids|squat poids|dips\b|hollow|burpees|wall walk|toes to bar|muscle up|handstand|jumping|box jump|squat jump|pistol|russian twist|releve|relève|crunch\b|crunch bal|crunch bic|crunch lat|crunch sure)\b/.test(
      n,
    ) ||
    displayName === 'Dips' ||
    displayName === 'Crunch' ||
    displayName.startsWith('Planche') ||
    displayName.startsWith('Crunch ')
  ) {
    // crunch poulie already caught; plain crunch = PDC
    if (n.includes('poulie') || n.includes('machine') || n.includes('elastique')) {
      /* fallthrough handled above */
    } else if (
      displayName === 'Crunch' ||
      displayName.startsWith('Crunch ') ||
      displayName.startsWith('Planche') ||
      displayName.includes('poids du corps') ||
      displayName === 'Dips' ||
      isCrossfit &&
        /burpees|hollow|wall walk|toes|muscle|handstand|box jump|jumping|pistol|squat jump/.test(n)
    ) {
      return 'Poids du corps'
    }
  }
  if (
    /\b(barre|deadlift|squat barre|front squat|good morning|shrug barre|rowing barre|curl barre|extension triceps barre|fente leste|hip thrust barre|t bar|sumo deadlift|clean|snatch|thruster|overhead squat|power clean|power snatch|hang power)\b/.test(
      n,
    ) ||
    displayName === 'Deadlift' ||
    displayName === 'Squat barre' ||
    displayName === 'Développé couché barre' ||
    displayName === 'Développé décliné barre'
  ) {
    return 'Barre'
  }
  if (isCrossfit) return null // doubt for remaining crossfit
  return null
}

function inferMuscle(displayName, type) {
  const n = norm(displayName)
  if (type === 'Cardio') return 'Full body'
  if (/\b(shrug|trape)\b/.test(n)) return 'Trapèzes'
  if (/\b(curl poignet|avant bras|poignet)\b/.test(n)) return 'Avant-bras'
  if (/\b(pec|developpe|ecarte|butterfly|pompe|dips guide|oiseau)\b/.test(n) && !/militaire|epaule/.test(n))
    return 'Pectoraux'
  if (/\b(militaire|elevation|reverse fly|face pull)\b/.test(n)) return 'Épaules'
  if (/\b(curl|biceps|marteau)\b/.test(n) && !/triceps|leg curl/.test(n)) return 'Biceps'
  if (/\b(triceps|barre au front|extension triceps|overhead)\b/.test(n)) return 'Triceps'
  if (/\b(tirage|rowing|pull|t bar|traction|dos|high pull)\b/.test(n)) return 'Dos'
  if (/\b(hip thrust|fessier|abduct|adduct|fente|lunge)\b/.test(n)) return 'Fessiers'
  if (/\b(leg curl|ischio|good morning|romanian|sdt tendu)\b/.test(n)) return 'Ischios'
  if (/\b(leg extension|quad|hack|leg press|squat|deadlift|sumo)\b/.test(n)) return 'Quadriceps'
  if (/\b(mollet)\b/.test(n)) return 'Mollets'
  if (/\b(crunch|abdo|planche|russian|releve|hollow|toes|sit)\b/.test(n)) return 'Abdos'
  if (/\b(jambes|box jump|jump|burpee|thruster|clean|snatch|wall walk|muscle)\b/.test(n))
    return 'Full body'
  if (/\b(back extension)\b/.test(n)) return 'Dos'
  return null
}

function defaultCue(name, type, muscle) {
  const bits = [
    `Exécute ${name} avec un contrôle strict.`,
    muscle ? `Cible : ${muscle}.` : null,
    type ? `Modalité : ${type}.` : null,
    'Garde le gainage et une amplitude confortable.',
  ].filter(Boolean)
  return bits.join(' ')
}

// Existing supabase snapshot (from MCP) — minimal for matching
const EXISTING = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'scripts/_existing_platform_exercises.json'), 'utf8'),
)

/** Strict 1:1 only — variants (haltères / poulie / machine) = CREATE, not UPDATE. */
const STRICT_ALIASES = {
  // proposedName norm → existing name norms
  deadlift: ['souleve de terre'],
  'romanian deadlift haltères': ['romanian deadlift'],
  'développé couché barre': ['developpe couche barre'],
  'développé couché haltères': ['developpe couche halteres'],
  'développé incliné haltères': ['developpe incline haltere'],
  'développé militaire haltères': ['developpe militaire'],
  'élévation latérale haltères': ['elevation lateral'],
  'extension triceps machine': ['extention triceps'],
  'curl haltères': ['curl biceps halteres', 'curl'],
  'écarté couché haltères': ['ecarte couche halteres'],
  'hip thrust barre': ['hip thrust'],
  'leg extension': ['leg extention'],
  'leg curl allongé': ['leg curl'],
  'tirage horizontal poulie': ['tirage horizontal'],
  'tirage vertical prise neutre': ['tirage vertical prise neutre'],
  'rowing haltère': ['rowing haltere un bras'],
  'rowing': ['rowing buste penche'],
  't-bar row': ['t barre row'],
  'pull-over poulie': ['pull over'],
  'db snatch': ['db snatch'],
  'ski erg': ['ski erg'],
  'squat barre': ['squat'],
  'barre au front': ['barre au front'],
  butterfly: ['butterfly'],
  crunch: ['crunch'],
  dips: ['dips'],
  'assault bike': ['assault bike'],
  'box jump': ['box jump'],
  burpees: ['burpees'],
  'clean & jerk': ['clean & jerk'],
  'double unders': ['double unders'],
  'hang power clean': ['hang power clean'],
  'muscle-up': ['muscle up'],
  'power clean': ['power clean'],
  'power snatch': ['power snatch'],
  snatch: ['snatch'],
  thruster: ['thruster'],
  'toes-to-bar': ['toes to bar'],
  'wall walk': ['wall walk'],
  rameur: ['rameur'],
  'curl marteau': ['curl marteau'],
  'reverse fly haltères': ['reverse fly'],
}

function matchExisting(displayName, mediaBase) {
  const dn = norm(displayName)
  const mb = norm(mediaBase)

  // 1) Exact name
  let hit = EXISTING.find((e) => norm(e.name) === dn)
  if (hit) return { ...hit, matchHow: 'exact-name' }

  // 2) Same demo basename (legacy file already linked)
  hit = EXISTING.find(
    (e) => e.demo_media_path && norm(path.parse(e.demo_media_path).name) === mb,
  )
  if (hit) return { ...hit, matchHow: 'media-basename' }

  // 3) Strict aliases only
  for (const [proposed, existingNames] of Object.entries(STRICT_ALIASES)) {
    if (dn !== norm(proposed)) continue
    hit = EXISTING.find((e) => existingNames.some((a) => norm(e.name) === norm(a)))
    if (hit) return { ...hit, matchHow: 'alias' }
  }

  return null
}

const rows = []
for (const f of files) {
  const rel = f.rel
  const base = f.name
  const isCrossfit = rel.toLowerCase().startsWith('crossfit/')
  const display =
    NAME_OVERRIDES[base] ||
    NAME_OVERRIDES[norm(base)] ||
    titleCaseFr(base.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim())
  let type = inferType(base, display, isCrossfit)
  // Fix crunch variants
  if (/^crunch/i.test(display)) {
    if (/poulie/i.test(display)) type = 'Poulie'
    else if (/machine/i.test(display)) type = 'Machine'
    else type = 'Poids du corps'
  }
  if (/^dips$/i.test(display)) type = 'Poids du corps'
  if (/^dips guid/i.test(display)) type = 'Machine'
  if (/rowing$/i.test(display) && !/halt|barre|elast|banc|invers/.test(norm(display))) type = null
  if (display === 'High pull') type = 'Barre'
  if (display === 'Face pull') type = 'Poulie'
  if (display === 'Good morning') type = 'Barre'
  if (display === 'Front squat') type = 'Barre'
  if (display === 'Box squat') type = 'Barre'
  if (display === 'Goblet squat') type = 'Haltères'
  if (display === 'Rowing inversé') type = 'Poids du corps'
  if (display === 'Back extension') type = 'Machine'
  if (display === "Bobine d'Andrieu") type = 'Haltères'
  if (display === 'Curl assis') type = 'Haltères'
  if (display === 'Russian twist') type = 'Poids du corps'
  if (display === 'Montées de genoux') type = 'Cardio'
  if (display === 'Corde à sauter') type = 'Cardio'
  if (display === 'Side box jump') type = 'Poids du corps'
  if (isCrossfit && /clean|snatch|thruster|overhead squat|kettlebell/.test(norm(display))) {
    if (/db snatch|kettlebell/.test(norm(display))) type = type || 'Haltères'
    else type = type || 'Barre'
  }
  if (isCrossfit && /velo|vélo/.test(norm(display))) type = 'Cardio'

  // User-confirmed overrides (2026-11-27)
  const USER_FIX = {
    'Curl poignet': { type: 'Haltères', muscle: 'Avant-bras' },
    'Curl marteau': { type: 'Haltères', muscle: 'Biceps' },
    'Développé couché prise serrée': { type: 'Barre', muscle: 'Pectoraux' },
    'Développé militaire debout': { type: 'Barre', muscle: 'Épaules' },
    'Fentes box': { type: 'Poids du corps', muscle: 'Jambes' },
    'Fentes bulgares': { type: 'Haltères', muscle: 'Jambes' },
    'Fentes haltères': { type: 'Haltères', muscle: 'Jambes' },
    'Hip extension poulie': { type: 'Poulie', muscle: 'Fessiers' },
    'Mollets assis': { type: 'Machine', muscle: 'Mollets' },
    'Mollets debout machine': { type: 'Machine', muscle: 'Mollets' },
    'Mollets extension': { type: 'Haltères', muscle: 'Mollets' },
    'Mollets smith machine': { type: 'Machine', muscle: 'Mollets' },
    'Relève de jambes': { type: 'Poids du corps', muscle: 'Abdos' },
    'Relèves de genoux': { type: 'Poids du corps', muscle: 'Abdos' },
    'Rowing banc incliné': { type: 'Haltères', muscle: 'Dos' },
    Rowing: { type: 'Barre', muscle: 'Dos' },
    Abducteurs: { type: 'Machine', muscle: 'Fessiers' },
    Adducteurs: { type: 'Machine', muscle: 'Fessiers' },
    "Bobine d'Andrieu": { type: 'Haltères', muscle: 'Avant-bras' },
    Dips: { type: 'Poids du corps', muscle: 'Triceps' },
    Burpees: { type: 'Poids du corps', muscle: 'Full body' },
    'Double unders': { type: 'Cardio', muscle: 'Full body' },
    'Handstand push-up free': { type: 'Poids du corps', muscle: 'Épaules' },
    'Handstand push-up wall': { type: 'Poids du corps', muscle: 'Épaules' },
    'Kettlebell swing': { type: 'Haltères', muscle: 'Full body' },
    'Deadlift deficit': { type: 'Barre', muscle: 'Jambes' },
  }
  let muscle = inferMuscle(display, type)
  const fix = USER_FIX[display]
  if (fix) {
    type = fix.type
    muscle = fix.muscle
  }
  const sport = isCrossfit ? 'Crossfit' : 'Musculation'
  const existing = matchExisting(display, base)
  const doubt =
    !type || !muscle
      ? [...(!type ? ['type'] : []), ...(!muscle ? ['muscle'] : [])]
      : []

  rows.push({
    rel,
    file: base + f.ext,
    proposedName: display,
    sport,
    type,
    muscle,
    action: existing ? 'UPDATE_MEDIA' : 'CREATE',
    matchId: existing?.id ?? null,
    matchName: existing?.name ?? null,
    matchType: existing?.type_label ?? existing?.exercise_type ?? null,
    doubt,
    cue: existing ? null : defaultCue(display, type, muscle),
    newMediaPath: isCrossfit ? `crossfit/${base}${f.ext}` : `${base}${f.ext}`,
  })
}

const maisonToDelete = EXISTING.filter(
  (e) => String(e.exercise_type || e.type_label || '').toLowerCase() === 'maison',
).map((e) => ({ id: e.id, name: e.name }))

const summary = {
  files: rows.length,
  updateMedia: rows.filter((r) => r.action === 'UPDATE_MEDIA').length,
  create: rows.filter((r) => r.action === 'CREATE').length,
  doubts: rows.filter((r) => r.doubt.length).length,
  maisonSoftDelete: maisonToDelete.length,
}

fs.writeFileSync(
  OUT,
  JSON.stringify({ summary, maisonToDelete, rows }, null, 2),
  'utf8',
)

const doubtRows = rows.filter((r) => r.doubt.length)
const md = [
  `# Mapping exo krid done`,
  ``,
  `- Fichiers: ${summary.files}`,
  `- UPDATE média (match existant): ${summary.updateMedia}`,
  `- CREATE: ${summary.create}`,
  `- Soft-delete Maison: ${summary.maisonSoftDelete}`,
  `- Doutes: ${summary.doubts}`,
  ``,
  `## Doutes (à trancher)`,
  ``,
  `| Fichier | Nom proposé | Sport | Type? | Muscle? | Action | Match |`,
  `|---|---|---|---|---|---|---|`,
  ...doubtRows.map(
    (r) =>
      `| ${r.rel} | ${r.proposedName} | ${r.sport} | ${r.type ?? '❓'} | ${r.muscle ?? '❓'} | ${r.action} | ${r.matchName ?? '—'} |`,
  ),
  ``,
  `## UPDATE média`,
  ``,
  ...rows
    .filter((r) => r.action === 'UPDATE_MEDIA')
    .map((r) => `- **${r.matchName}** ← \`${r.rel}\` → « ${r.proposedName} » (${r.type}/${r.muscle})`),
  ``,
  `## CREATE`,
  ``,
  ...rows
    .filter((r) => r.action === 'CREATE')
    .map((r) => `- **${r.proposedName}** ← \`${r.rel}\` (${r.type ?? '?'}/${r.muscle ?? '?'}/${r.sport})`),
].join('\n')

fs.writeFileSync(OUT_MD, md, 'utf8')
console.log(JSON.stringify(summary, null, 2))
console.log('Wrote', OUT)
console.log('Wrote', OUT_MD)
console.log('Doubts:', doubtRows.length)
