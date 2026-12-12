import { formatVolumeKgOrT } from '@/src/lib/client-portal/historyLand'
import { formatDurationLabel } from '@/src/lib/client-portal/receiptStats'
import type {
  RealizedSet,
  SessionRunRealized,
  SessionRunSnapshot,
  SessionRunStyle,
} from '@/src/lib/client-portal/sessionRuns'

/** Clés zones mannequin (Face / Dos). */
export type BodyZoneId =
  | 'pecs'
  | 'shoulders'
  | 'biceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'quads'
  | 'adductors'
  | 'tibialis'
  | 'traps'
  | 'lats'
  | 'lower_back'
  | 'triceps'
  | 'glutes'
  | 'hamstrings'
  | 'calves'

export const FRONT_ZONES: BodyZoneId[] = [
  'pecs',
  'shoulders',
  'biceps',
  'forearms',
  'abs',
  'obliques',
  'quads',
  'adductors',
  'tibialis',
]

export const BACK_ZONES: BodyZoneId[] = [
  'traps',
  'lats',
  'lower_back',
  'triceps',
  'shoulders',
  'glutes',
  'hamstrings',
  'calves',
  'forearms',
]

export const BODY_ZONE_LABELS: Record<BodyZoneId, string> = {
  pecs: 'Pecs',
  shoulders: 'Épaules',
  biceps: 'Biceps',
  forearms: 'Avant-bras',
  abs: 'Abdos',
  obliques: 'Obliques',
  quads: 'Quadriceps',
  adductors: 'Adducteurs',
  tibialis: 'Tibias',
  traps: 'Trapeze',
  lats: 'Dorsaux',
  lower_back: 'Lombaires',
  triceps: 'Triceps',
  glutes: 'Fessiers',
  hamstrings: 'Ischios',
  calves: 'Mollets',
}

export type QualitiesMuscleStat = {
  zoneId: BodyZoneId
  label: string
  tonnageKg: number
  tonnageLabel: string
  percent: number
  sessionCount: number
  setsDone: number
  topExercises: { name: string; tonnageKg: number; setsDone: number }[]
}

export type QualitiesCardioBlock = {
  title: string
  whenLabel: string
  durationLabel: string | null
  runId: string
}

export type QualitiesCardioStats = {
  blockCount: number
  durationMin: number
  durationLabel: string | null
  recent: QualitiesCardioBlock[]
}

export type QualitiesGeneralStats = {
  windowLabel: string
  sessionCount: number
  tonnageKg: number
  tonnageLabel: string
  setsDone: number
  topMuscles: string[]
}

export type QualitiesLandData = {
  general: QualitiesGeneralStats
  muscles: QualitiesMuscleStat[]
  intensityByZone: Record<BodyZoneId, number>
  cardio: QualitiesCardioStats
}

type RunInput = {
  id: string
  title: string | null
  style: SessionRunStyle | string
  started_at: string | null
  finished_at: string | null
  actual_date: string | null
  created_at: string
  snapshot: SessionRunSnapshot | null
  realized: SessionRunRealized | null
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

function durationMinutes(startedAt: string | null, finishedAt: string | null): number | null {
  if (!startedAt || !finishedAt) return null
  const a = new Date(startedAt).getTime()
  const b = new Date(finishedAt).getTime()
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return null
  return Math.max(1, Math.round((b - a) / 60000))
}

/** Mappe un libellé muscle_group DB → zone mannequin. */
export function normalizeMuscleToZone(raw: string | null | undefined): BodyZoneId | null {
  const s = String(raw ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
  if (!s) return null

  if (/pec|poitr|chest|pector/.test(s)) return 'pecs'
  if (/epaule|shoulder|deltoid|delto/.test(s)) return 'shoulders'
  if (/bicep/.test(s)) return 'biceps'
  if (/tricep/.test(s)) return 'triceps'
  if (/avant.?bras|forearm|brachiorad/.test(s)) return 'forearms'
  if (/obliqu/.test(s)) return 'obliques'
  if (/abdo|abs|core|gainage|transverse/.test(s)) return 'abs'
  if (/quad|cuisse|jambe ant|leg.?ext/.test(s)) return 'quads'
  if (/adduct/.test(s)) return 'adductors'
  if (/tibia|tibialis/.test(s)) return 'tibialis'
  if (/trapez|trap\b/.test(s)) return 'traps'
  if (/dors|lat |lats|grand dorsal|back/.test(s) && !/lomb/.test(s)) return 'lats'
  if (/lomb|lower.?back|erector/.test(s)) return 'lower_back'
  if (/fess|glut/.test(s)) return 'glutes'
  if (/ischio|hamstring|jambe post/.test(s)) return 'hamstrings'
  if (/mollet|calf|gastroc|soleus/.test(s)) return 'calves'
  if (/jambe|leg/.test(s)) return 'quads'
  return null
}

export function isCrossfitBlockType(type: string | null | undefined): boolean {
  const t = String(type ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
  return t === 'crossfit' || t === 'crosstraining' || t === 'cross-training' || t === 'metcon'
}

type ExoAcc = { tonnageKg: number; setsDone: number }

type MuscleAcc = {
  tonnageKg: number
  setsDone: number
  sessions: Set<string>
  exercises: Map<string, ExoAcc>
}

export function buildQualitiesFromRuns(
  runs: RunInput[],
  muscleByExerciseId: Record<string, string | null | undefined>
): QualitiesLandData {
  const byZone = new Map<BodyZoneId, MuscleAcc>()
  function acc(zone: BodyZoneId): MuscleAcc {
    let a = byZone.get(zone)
    if (!a) {
      a = { tonnageKg: 0, setsDone: 0, sessions: new Set(), exercises: new Map() }
      byZone.set(zone, a)
    }
    return a
  }

  let totalTonnage = 0
  let totalSets = 0
  const cardioRecent: QualitiesCardioBlock[] = []
  let cardioBlockCount = 0
  let cardioDurationMin = 0

  for (const run of runs) {
    const snapshot = run.snapshot
    const realized = run.realized
    if (!snapshot?.items?.length) continue

    const runDur = durationMinutes(run.started_at, run.finished_at)
    let runHasCardio = false

    for (const item of snapshot.items) {
      if (item.kind === 'block' && isCrossfitBlockType(item.type)) {
        cardioBlockCount += 1
        runHasCardio = true
        const when = run.finished_at || run.actual_date || run.created_at
        cardioRecent.push({
          title: item.title?.trim() || run.title?.trim() || 'Bloc Crossfit',
          whenLabel: when
            ? new Date(when).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
            : '',
          durationLabel: runDur != null ? formatDurationLabel(runDur) : null,
          runId: run.id,
        })
      }

      if (item.kind === 'exercise') {
        const zone = normalizeMuscleToZone(
          item.exercise_id ? muscleByExerciseId[item.exercise_id] : null
        )
        if (!zone) continue
        const sets = realized?.items?.[item.id]?.sets ?? []
        let t = 0
        let setsDone = 0
        for (const set of sets) {
          t += setTonnage(set)
          if (set.done) setsDone += 1
        }
        if (t <= 0 && (realized?.items?.[item.id]?.status === 'fait' || setsDone > 0)) {
          t = 1
        }
        if (t <= 0 && setsDone <= 0) continue
        const a = acc(zone)
        a.tonnageKg += t
        a.setsDone += setsDone
        a.sessions.add(run.id)
        const prev = a.exercises.get(item.name) ?? { tonnageKg: 0, setsDone: 0 }
        a.exercises.set(item.name, {
          tonnageKg: prev.tonnageKg + t,
          setsDone: prev.setsDone + setsDone,
        })
        totalTonnage += t
        totalSets += setsDone
      } else {
        for (const ex of item.exercises) {
          const zone = normalizeMuscleToZone(
            ex.exercise_id ? muscleByExerciseId[ex.exercise_id] : null
          )
          if (!zone) continue
          const st = realized?.items?.[item.id]?.blockExercises?.[ex.id]?.status
          const blockSt = realized?.items?.[item.id]?.status
          if (st !== 'fait' && st !== 'partiel' && blockSt !== 'fait' && blockSt !== 'partiel') {
            continue
          }
          const t = 1
          const setsDone = st === 'fait' || blockSt === 'fait' ? 1 : 0
          const a = acc(zone)
          a.tonnageKg += t
          a.setsDone += setsDone
          a.sessions.add(run.id)
          const prev = a.exercises.get(ex.name) ?? { tonnageKg: 0, setsDone: 0 }
          a.exercises.set(ex.name, {
            tonnageKg: prev.tonnageKg + t,
            setsDone: prev.setsDone + setsDone,
          })
          totalTonnage += t
          totalSets += setsDone
        }
      }
    }

    if (runHasCardio && runDur != null) cardioDurationMin += runDur
  }

  const muscles: QualitiesMuscleStat[] = [...byZone.entries()]
    .map(([zoneId, a]) => {
      const tonnageKg = Math.round(a.tonnageKg * 10) / 10
      const percent =
        totalTonnage > 0 ? Math.round((a.tonnageKg / totalTonnage) * 1000) / 10 : 0
      const topExercises = [...a.exercises.entries()]
        .sort((x, y) => y[1].tonnageKg - x[1].tonnageKg)
        .slice(0, 4)
        .map(([name, ex]) => ({
          name,
          tonnageKg: Math.round(ex.tonnageKg * 10) / 10,
          setsDone: ex.setsDone,
        }))
      return {
        zoneId,
        label: BODY_ZONE_LABELS[zoneId],
        tonnageKg,
        tonnageLabel: tonnageKg > 0 ? formatVolumeKgOrT(tonnageKg) : '—',
        percent,
        sessionCount: a.sessions.size,
        setsDone: a.setsDone,
        topExercises,
      }
    })
    .sort((a, b) => b.tonnageKg - a.tonnageKg)

  const intensityByZone = {} as Record<BodyZoneId, number>
  for (const id of [...FRONT_ZONES, ...BACK_ZONES]) intensityByZone[id] = 0
  const maxT = muscles[0]?.tonnageKg ?? 0
  for (const m of muscles) {
    intensityByZone[m.zoneId] = maxT > 0 ? Math.min(1, m.tonnageKg / maxT) : 0
  }

  const topMuscles = muscles.slice(0, 3).map((m) => m.label)
  const tonnageKg = Math.round(totalTonnage * 10) / 10

  return {
    general: {
      windowLabel: `${runs.length} séances récentes`,
      sessionCount: runs.length,
      tonnageKg,
      tonnageLabel: tonnageKg > 0 ? formatVolumeKgOrT(tonnageKg) : '—',
      setsDone: totalSets,
      topMuscles,
    },
    muscles,
    intensityByZone,
    cardio: {
      blockCount: cardioBlockCount,
      durationMin: cardioDurationMin,
      durationLabel: formatDurationLabel(cardioDurationMin > 0 ? cardioDurationMin : null),
      recent: cardioRecent.slice(0, 8),
    },
  }
}

export function emptyQualitiesLand(): QualitiesLandData {
  const intensityByZone = {} as Record<BodyZoneId, number>
  for (const id of [...FRONT_ZONES, ...BACK_ZONES]) intensityByZone[id] = 0
  return {
    general: {
      windowLabel: 'Aucune séance',
      sessionCount: 0,
      tonnageKg: 0,
      tonnageLabel: '—',
      setsDone: 0,
      topMuscles: [],
    },
    muscles: [],
    intensityByZone,
    cardio: {
      blockCount: 0,
      durationMin: 0,
      durationLabel: null,
      recent: [],
    },
  }
}
