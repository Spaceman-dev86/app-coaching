'use client'

import { useId, useMemo, useState } from 'react'

import { SoftIconDumbbell } from '../design/clientPortalSoftIcons'
import { ExerciseDemoThumb } from '../exercises/ExerciseDemoThumb'
import { contrastBrandFg } from '../../lib/coach/clientBrandTheme'
import { Dialog } from '../ui/Dialog'
import { ClientPortalSoftEmpty } from './ClientPortalSoftEmpty'

export type ClientExerciseListItem = {
  id: string
  name: string
  muscle_group: string | null
  exercise_type: string | null
  demo_media_path: string | null
  coach_id: string | null
  description?: string | null
  video_url?: string | null
  named_notes?: { title: string; body: string }[] | null
}

type Props = {
  exercises: ClientExerciseListItem[]
  primaryColor: string
}

/** Compact mobile-first (éviter zoom iOS → ≥16px). */
const searchClass =
  'min-w-0 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[16px] leading-snug text-[color:var(--fg)] outline-none placeholder:text-[13px] placeholder:text-[color:var(--muted)] focus:border-[var(--brand)]'
const filterClass =
  'h-[34px] w-[7.5rem] shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-1.5 text-[13px] font-semibold text-[color:var(--fg)] outline-none focus:border-[var(--brand)]'

export function ClientExercisesHub({ exercises, primaryColor }: Props) {
  const [query, setQuery] = useState('')
  const [muscle, setMuscle] = useState('all')
  const [aboutExo, setAboutExo] = useState<ClientExerciseListItem | null>(null)
  const aboutTitleId = useId()
  const brandFg = contrastBrandFg(primaryColor)

  const muscleOptions = useMemo(() => {
    const set = new Set<string>()
    for (const ex of exercises) {
      const m = ex.muscle_group?.trim()
      if (m) set.add(m)
    }
    return [...set].sort((a, b) => a.localeCompare(b, 'fr'))
  }, [exercises])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return exercises.filter((ex) => {
      if (muscle !== 'all' && (ex.muscle_group?.trim() || '') !== muscle) return false
      if (!q) return true
      const hay = [ex.name, ex.muscle_group, ex.exercise_type]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }, [exercises, muscle, query])

  if (!exercises.length) {
    return (
      <ClientPortalSoftEmpty Icon={SoftIconDumbbell}>
        Aucun exercice publié pour l’instant.
      </ClientPortalSoftEmpty>
    )
  }

  return (
    <div className="grid gap-2.5">
      <div className="flex items-center gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher…"
          aria-label="Rechercher un exercice"
          className={searchClass}
          style={{ caretColor: primaryColor }}
        />
        <select
          value={muscle}
          onChange={(e) => setMuscle(e.target.value)}
          aria-label="Filtrer par muscle"
          className={filterClass}
        >
          <option value="all">Muscle</option>
          {muscleOptions.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      {filtered.length ? (
        <ul className="overflow-hidden divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-da-sm">
          {filtered.map((ex) => {
            const meta = [ex.muscle_group, ex.exercise_type].filter(Boolean).join(' · ')
            return (
              <li key={ex.id}>
                <button
                  type="button"
                  onClick={() => setAboutExo(ex)}
                  className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition hover:bg-[var(--accent)]/50"
                >
                  <ExerciseDemoThumb
                    path={ex.demo_media_path}
                    size="md"
                    alt={ex.name?.trim() || 'Exercice'}
                    className="shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[color:var(--fg)]">
                      {ex.name?.trim() || 'Exercice'}
                    </p>
                    {meta ? (
                      <p className="mt-0.5 truncate text-[11px] text-[color:var(--muted)]">
                        {meta}
                      </p>
                    ) : null}
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <ClientPortalSoftEmpty Icon={SoftIconDumbbell} className="py-6">
          Aucun exercice pour cette recherche.
        </ClientPortalSoftEmpty>
      )}

      <Dialog
        open={Boolean(aboutExo)}
        title={aboutExo?.name ?? 'Exercice'}
        titleId={aboutTitleId}
        onClose={() => setAboutExo(null)}
        maxWidthClass="max-w-sm"
        align="center"
        brandColor={primaryColor}
        brandFg={brandFg}
      >
        {aboutExo ? (
          <div className="grid gap-3">
            {aboutExo.demo_media_path ? (
              <div className="overflow-hidden rounded-xl bg-[var(--accent)] ring-1 ring-[var(--border)]">
                <ExerciseDemoThumb
                  path={aboutExo.demo_media_path}
                  size="lg"
                  alt={aboutExo.name}
                  className="!ring-0"
                />
              </div>
            ) : null}
            {[aboutExo.muscle_group, aboutExo.exercise_type].filter(Boolean).length ? (
              <p className="text-sm font-medium text-[color:var(--fg)]">
                {[aboutExo.muscle_group, aboutExo.exercise_type].filter(Boolean).join(' · ')}
              </p>
            ) : null}
            {aboutExo.video_url?.trim() ? (
              <a
                href={aboutExo.video_url.trim()}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl px-3 py-2.5 text-sm font-semibold ring-1 ring-[var(--border)]"
                style={{ color: primaryColor }}
              >
                Ouvrir la vidéo
              </a>
            ) : null}
            {aboutExo.description?.trim() ? (
              <div className="rounded-xl bg-[var(--accent)]/40 px-3 py-2.5 ring-1 ring-[var(--border)]">
                <p className="text-[10px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                  Consignes
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-[color:var(--fg)]">
                  {aboutExo.description.trim()}
                </p>
              </div>
            ) : null}
            {aboutExo.named_notes?.length
              ? aboutExo.named_notes.map((note, i) => (
                  <div
                    key={`${note.title}-${i}`}
                    className="rounded-xl bg-[var(--accent)]/40 px-3 py-2.5 ring-1 ring-[var(--border)]"
                  >
                    <p className="text-[10px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
                      {note.title?.trim() || 'Note'}
                    </p>
                    {note.body?.trim() ? (
                      <p className="mt-1 whitespace-pre-wrap text-sm text-[color:var(--fg)]">
                        {note.body.trim()}
                      </p>
                    ) : null}
                  </div>
                ))
              : null}
            {!(
              aboutExo.muscle_group ||
              aboutExo.exercise_type ||
              aboutExo.video_url?.trim() ||
              aboutExo.description?.trim() ||
              aboutExo.named_notes?.length ||
              aboutExo.demo_media_path
            ) ? (
              <p className="text-sm text-[color:var(--muted)]">Pas de détail supplémentaire.</p>
            ) : null}
          </div>
        ) : null}
      </Dialog>
    </div>
  )
}
