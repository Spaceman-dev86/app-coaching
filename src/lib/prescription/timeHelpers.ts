/** Helpers temps / steppers Rx — partagés day-board + fiches (hors UI editor v2). */

export function parseMmSsToSeconds(value: string): number | null {
  const raw = String(value ?? '').trim()
  if (!raw) return null
  const parts = raw.split(':')
  if (parts.length !== 2) return null
  const mm = Number.parseInt(parts[0] || '0', 10)
  const ss = Number.parseInt(parts[1] || '0', 10)
  if (!Number.isFinite(mm) || !Number.isFinite(ss)) return null
  if (mm < 0 || ss < 0) return null
  return mm * 60 + ss
}

/**
 * Saisie libre minuteur :
 * - "20" → 20:00 · "200" → 200:00 (minutes)
 * - "2000" → 20:00 (4 chiffres = mmss)
 * - "1:30" / "01:30" → mm:ss
 */
export function parseFlexibleTimeToSeconds(value: string): number | null {
  const raw = String(value ?? '').trim()
  if (!raw) return null
  if (raw.includes(':')) return parseMmSsToSeconds(raw)
  const digits = raw.replace(/\D/g, '')
  if (!digits) return null
  if (digits.length === 4) {
    const mm = Number.parseInt(digits.slice(0, 2), 10)
    const ss = Number.parseInt(digits.slice(2, 4), 10)
    if (!Number.isFinite(mm) || !Number.isFinite(ss) || ss > 59) return null
    return mm * 60 + ss
  }
  const mm = Number.parseInt(digits, 10)
  if (!Number.isFinite(mm) || mm < 0) return null
  return mm * 60
}

export function formatSecondsToMmSs(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds))
  const mm = Math.floor(clamped / 60)
  const ss = clamped % 60
  return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`
}

/**
 * Traduit une saisie téléphone (90, 1.30, 130, 1:30…) en mm:ss.
 * - avec : . , → minutes:secondes
 * - 3–4 chiffres → mmss (130 → 01:30)
 * - 2 chiffres ≤ 20 → minutes (15 → 15:00) ; sinon secondes (90 → 01:30)
 * - 1 chiffre → minutes (2 → 02:00)
 */
export function normalizeFlexibleMmSs(raw: string | null | undefined, fallbackSec = 90): string {
  const s = String(raw ?? '').trim()
  if (!s) return formatSecondsToMmSs(fallbackSec)

  if (/[:.,]/.test(s)) {
    const withColon = s.replace(/[.,]/g, ':')
    const parts = withColon.split(':')
    if (parts.length >= 2 && parts[1] !== '') {
      const mm = Number.parseInt(parts[0] || '0', 10)
      let ss = Number.parseInt(parts[1] || '0', 10)
      if (!Number.isFinite(mm) || !Number.isFinite(ss) || mm < 0 || ss < 0) {
        return formatSecondsToMmSs(fallbackSec)
      }
      return formatSecondsToMmSs(mm * 60 + ss)
    }
  }

  const digits = s.replace(/\D/g, '')
  if (!digits) return formatSecondsToMmSs(fallbackSec)

  if (digits.length >= 3) {
    const padded = digits.padStart(4, '0').slice(-4)
    const mm = Number.parseInt(padded.slice(0, 2), 10)
    const ss = Number.parseInt(padded.slice(2, 4), 10)
    if (ss <= 59) return formatSecondsToMmSs(mm * 60 + ss)
    return formatSecondsToMmSs(Number.parseInt(digits, 10))
  }

  const n = Number.parseInt(digits, 10)
  if (!Number.isFinite(n) || n < 0) return formatSecondsToMmSs(fallbackSec)
  if (digits.length === 1) return formatSecondsToMmSs(n * 60)
  if (n <= 20) return formatSecondsToMmSs(n * 60)
  return formatSecondsToMmSs(n)
}

export function stepNumberString(
  current: string,
  delta: number,
  opts?: { min?: number; max?: number },
): string {
  const n = Number.parseInt(String(current ?? '').trim() || '0', 10)
  const base = Number.isFinite(n) ? n : 0
  const nextRaw = base + delta
  const next = Math.max(opts?.min ?? -Infinity, Math.min(opts?.max ?? Infinity, nextRaw))
  return String(next)
}

export function parseOptionalInt(value: string): number | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const n = Number.parseInt(trimmed, 10)
  return Number.isFinite(n) ? n : null
}
