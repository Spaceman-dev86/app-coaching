import type {
  RealizedSet,
  SessionRunRealized,
  SessionRunSnapshot,
  SnapshotItem,
} from './sessionRuns'

export type ClientBodyForKcal = {
  weight_kg: number | null
  height_cm: number | null
  sex: string | null
  birth_date: string | null
}

export type SessionReceiptStats = {
  durationMin: number | null
  tonnageKg: number
  totalReps: number
  exerciseCount: number
  setsDone: number
  muscleGroups: string[]
  /** Estimation kcal à partir du poids client + durée (+ tonnage). null si données insuffisantes. */
  kcal: number | null
}

function parseLoadKg(load: string | null | undefined): number | null {
  if (load == null || load === '') return null
  const m = String(load).replace(',', '.').match(/(\d+(?:\.\d+)?)/)
  if (!m) return null
  const n = Number(m[1])
  return Number.isFinite(n) && n > 0 ? n : null
}

function parseRepsNum(reps: string | null | undefined): number | null {
  if (reps == null || reps === '') return null
  const m = String(reps).match(/(\d+(?:\.\d+)?)/)
  if (!m) return null
  const n = Number(m[1])
  return Number.isFinite(n) && n > 0 ? n : null
}

function setTonnage(set: RealizedSet): number {
  if (!set.done) return 0
  const w = parseLoadKg(set.load)
  const r = parseRepsNum(set.reps)
  if (w == null || r == null) return 0
  return w * r
}

function setReps(set: RealizedSet): number {
  if (!set.done) return 0
  return parseRepsNum(set.reps) ?? 0
}

function collectExerciseIds(items: SnapshotItem[]): string[] {
  const ids = new Set<string>()
  for (const item of items) {
    if (item.kind === 'exercise') {
      if (item.exercise_id) ids.add(item.exercise_id)
    } else {
      for (const ex of item.exercises) {
        if (ex.exercise_id) ids.add(ex.exercise_id)
      }
    }
  }
  return [...ids]
}

function countExercises(items: SnapshotItem[]): number {
  let n = 0
  for (const item of items) {
    if (item.kind === 'exercise') n += 1
    else n += item.exercises.length
  }
  return n
}

function ageYearsFromBirthDate(iso: string | null | undefined): number | null {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  const now = new Date()
  let age = now.getFullYear() - d.getFullYear()
  const m = now.getMonth() - d.getMonth()
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age -= 1
  return age > 0 && age < 120 ? age : null
}

function normalizeSex(sex: string | null | undefined): 'F' | 'M' | null {
  const s = String(sex ?? '')
    .trim()
    .toLowerCase()
  if (!s) return null
  if (s === 'f' || s === 'female' || s === 'femme' || s === 'woman' || s === 'w') return 'F'
  if (s === 'm' || s === 'male' || s === 'homme' || s === 'man' || s === 'h') return 'M'
  return null
}

/** Poids estimé si manquant : BMI ~22.5 × hauteur², sinon 70 kg. */
function resolveWeightKg(body: ClientBodyForKcal | null | undefined): number | null {
  if (!body) return null
  if (body.weight_kg != null && body.weight_kg > 0) return body.weight_kg
  if (body.height_cm != null && body.height_cm > 100) {
    const m = body.height_cm / 100
    return Math.round(22.5 * m * m * 10) / 10
  }
  return null
}

/**
 * Estimation kcal séance musculation :
 * MET ~5.5–6.5 × poids × heures, léger boost selon tonnage relatif.
 */
export function estimateSessionKcal(opts: {
  body: ClientBodyForKcal | null | undefined
  durationMin: number | null
  tonnageKg: number
}): number | null {
  const weight = resolveWeightKg(opts.body)
  const mins = opts.durationMin
  if (weight == null || weight <= 0 || mins == null || mins <= 0) return null

  const sex = normalizeSex(opts.body?.sex)
  const age = ageYearsFromBirthDate(opts.body?.birth_date)
  let met = sex === 'F' ? 5.5 : 6.0
  if (age != null && age >= 50) met *= 0.95
  if (age != null && age < 25) met *= 1.03

  const hours = mins / 60
  const relative = opts.tonnageKg / Math.max(weight * 40, 1)
  const intensity = 1 + Math.min(0.25, relative * 0.12)
  const kcal = met * intensity * weight * hours
  return Math.max(1, Math.round(kcal))
}

export function durationMinutesBetween(
  startedAt: string | null | undefined,
  finishedAt: string | null | undefined
): number | null {
  if (!startedAt || !finishedAt) return null
  const a = new Date(startedAt).getTime()
  const b = new Date(finishedAt).getTime()
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return null
  return Math.max(1, Math.round((b - a) / 60000))
}

export function buildSessionReceiptStats(opts: {
  snapshot: SessionRunSnapshot | null | undefined
  realized: SessionRunRealized | null | undefined
  startedAt?: string | null
  finishedAt?: string | null
  body?: ClientBodyForKcal | null
  /** muscle_group par exercise_id (library). */
  muscleByExerciseId?: Record<string, string | null | undefined>
}): SessionReceiptStats {
  const items = opts.snapshot?.items ?? []
  const realized = opts.realized
  let tonnageKg = 0
  let totalReps = 0
  let setsDone = 0

  for (const item of items) {
    if (item.kind !== 'exercise') continue
    const sets = realized?.items?.[item.id]?.sets
    if (!sets?.length) continue
    for (const set of sets) {
      tonnageKg += setTonnage(set)
      totalReps += setReps(set)
      if (set.done) setsDone += 1
    }
  }

  tonnageKg = Math.round(tonnageKg * 10) / 10

  const muscleGroups: string[] = []
  const seen = new Set<string>()
  const muscleMap = opts.muscleByExerciseId ?? {}
  for (const id of collectExerciseIds(items)) {
    const raw = muscleMap[id]?.trim()
    if (!raw) continue
    const key = raw.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    muscleGroups.push(raw)
  }

  const durationMin = durationMinutesBetween(opts.startedAt, opts.finishedAt)
  const kcal = estimateSessionKcal({
    body: opts.body,
    durationMin,
    tonnageKg,
  })

  return {
    durationMin,
    tonnageKg,
    totalReps: Math.round(totalReps),
    exerciseCount: countExercises(items),
    setsDone,
    muscleGroups,
    kcal,
  }
}

export function formatDurationLabel(mins: number | null): string | null {
  if (mins == null || mins <= 0) return null
  if (mins < 60) return `${mins} min`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m > 0 ? `${h} h ${m} min` : `${h} h`
}

export function formatTimeRangeLabel(
  startedAt: string | null | undefined,
  finishedAt: string | null | undefined
): string | null {
  if (!startedAt || !finishedAt) return null
  const a = new Date(startedAt)
  const b = new Date(finishedAt)
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null
  const fmt = (d: Date) =>
    d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  return `${fmt(a)} – ${fmt(b)}`
}
