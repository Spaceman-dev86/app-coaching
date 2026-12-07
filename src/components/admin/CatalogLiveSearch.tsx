'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'

import { Button, daFieldClass, daSelectClass } from '@/src/components/ui'

type Opt = { id: string; label: string }

type Props = {
  basePath: string
  mode: 'trainly' | 'coach'
  kind?: 'exercises' | 'blocks' | 'sessions'
  view?: string
  initialQ?: string
  initialCoach?: string
  initialSport?: string
  initialType?: string
  initialMuscle?: string
  showCoachFilter?: boolean
  sportOptions?: Opt[]
  typeOptions?: Opt[]
  /** Labels only (muscle_group text). */
  muscleOptions?: string[]
  titlePlaceholder?: string
  /** Feedback parent pendant le replace RSC (liste opacity…). */
  onPendingChange?: (pending: boolean) => void
}

function buildHref(
  basePath: string,
  opts: {
    kind?: string
    mode: string
    view?: string
    q: string
    coach: string
    sport?: string
    type?: string
    muscle?: string
  },
) {
  const params = new URLSearchParams()
  if (opts.kind === 'blocks' || opts.kind === 'sessions') params.set('kind', opts.kind)
  if (opts.mode === 'coach' || opts.view === 'coach') params.set('view', 'coach')
  else if (opts.view && opts.view !== 'all') params.set('view', opts.view)
  if (opts.q.trim()) params.set('q', opts.q.trim())
  if (opts.coach.trim()) params.set('coach', opts.coach.trim())
  if (opts.sport?.trim()) params.set('sport', opts.sport.trim())
  if (opts.type?.trim()) params.set('type', opts.type.trim())
  if (opts.muscle?.trim()) params.set('muscle', opts.muscle.trim())
  const s = params.toString()
  return s ? `${basePath}?${s}` : basePath
}

/** Recherche live (debounce) — met à jour l’URL sans bouton Chercher. */
export function CatalogLiveSearch({
  basePath,
  mode,
  kind = 'exercises',
  view = 'all',
  initialQ = '',
  initialCoach = '',
  initialSport = '',
  initialType = '',
  initialMuscle = '',
  showCoachFilter = false,
  sportOptions,
  typeOptions,
  muscleOptions,
  titlePlaceholder = 'Rechercher par titre…',
  onPendingChange,
}: Props) {
  const router = useRouter()
  const [q, setQ] = useState(initialQ)
  const [coach, setCoach] = useState(initialCoach)
  const [sport, setSport] = useState(initialSport)
  const [typeId, setTypeId] = useState(initialType)
  const [muscle, setMuscle] = useState(initialMuscle)
  const [pending, startTransition] = useTransition()
  const first = useRef(true)
  const onPendingChangeRef = useRef(onPendingChange)
  onPendingChangeRef.current = onPendingChange

  useEffect(() => {
    onPendingChangeRef.current?.(pending)
  }, [pending])

  useEffect(() => {
    setQ(initialQ)
    setCoach(initialCoach)
    setSport(initialSport)
    setTypeId(initialType)
    setMuscle(initialMuscle)
  }, [initialQ, initialCoach, initialSport, initialType, initialMuscle])

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const t = window.setTimeout(() => {
      const href = buildHref(basePath, {
        kind,
        mode,
        view,
        q,
        coach,
        sport,
        type: typeId,
        muscle,
      })
      startTransition(() => {
        router.replace(href, { scroll: false })
      })
    }, 350)
    return () => window.clearTimeout(t)
  }, [q, coach, sport, typeId, muscle, basePath, kind, mode, view, router])

  const showTaxonomy = Boolean(
    sportOptions?.length || typeOptions?.length || muscleOptions?.length,
  )
  const hasFilters = Boolean(q.trim() || coach.trim() || sport || typeId || muscle)

  return (
    <div className="mb-4 grid gap-2">
      {showTaxonomy ? (
        <div
          className={`grid gap-2 ${
            [sportOptions?.length, typeOptions?.length, muscleOptions?.length].filter(Boolean)
              .length >= 3
              ? 'sm:grid-cols-3'
              : 'sm:grid-cols-2'
          }`}
        >
          {sportOptions?.length ? (
            <label className="grid gap-1">
              <span className="text-[11px] font-semibold text-[color:var(--muted)]">Sport</span>
              <select
                value={sport}
                onChange={(e) => setSport(e.target.value)}
                className={daSelectClass}
              >
                <option value="">Tous les sports</option>
                {sportOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {typeOptions?.length ? (
            <label className="grid gap-1">
              <span className="text-[11px] font-semibold text-[color:var(--muted)]">Type</span>
              <select
                value={typeId}
                onChange={(e) => setTypeId(e.target.value)}
                className={daSelectClass}
              >
                <option value="">Tous les types</option>
                {typeOptions.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {muscleOptions?.length ? (
            <label className="grid gap-1">
              <span className="text-[11px] font-semibold text-[color:var(--muted)]">Muscle</span>
              <select
                value={muscle}
                onChange={(e) => setMuscle(e.target.value)}
                className={daSelectClass}
              >
                <option value="">Tous les groupes</option>
                {muscleOptions.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={titlePlaceholder}
          className={`${daFieldClass} min-w-[12rem] flex-1`}
          aria-label="Recherche titre"
        />
        {showCoachFilter ? (
          <input
            value={coach}
            onChange={(e) => setCoach(e.target.value)}
            placeholder="Filtrer par coach (nom / email)…"
            className={`${daFieldClass} min-w-[12rem] flex-1`}
            aria-label="Recherche coach"
          />
        ) : null}
        {pending ? (
          <span className="text-[11px] font-semibold text-[color:var(--muted)]">…</span>
        ) : null}
        {hasFilters ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              setQ('')
              setCoach('')
              setSport('')
              setTypeId('')
              setMuscle('')
            }}
          >
            Effacer
          </Button>
        ) : null}
      </div>
    </div>
  )
}
