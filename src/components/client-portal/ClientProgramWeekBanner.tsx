'use client'

import { useRouter } from 'next/navigation'

import { beginClientPortalNav } from './ClientPortalShell'

import type { PreviewWeekRow } from '../../lib/fetchProgramPreviewStructure'

type Props = {
  slug: string
  primaryColor: string
  weeks: PreviewWeekRow[]
  selectedWeekId: string
}

export function ClientProgramWeekBanner({
  slug,
  primaryColor,
  weeks,
  selectedWeekId,
}: Props) {
  const router = useRouter()

  if (!weeks.length) return null

  const selected =
    weeks.find((w) => w.id === selectedWeekId) ?? weeks[0]!
  const selectedLabel =
    selected.title?.trim() || `Semaine ${(selected.week_order ?? 0) + 1}`

  return (
    <div className="mt-4">
      <label className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-[0.12em] text-[color:var(--muted)]">
        Semaine
      </label>
      <div className="relative">
        <select
          value={selected.id}
          onChange={(e) => {
            const id = e.target.value
            beginClientPortalNav()
            router.push(`/c/${slug}/seance?week=${encodeURIComponent(id)}`)
          }}
          aria-label="Choisir la semaine"
          className="h-11 w-full appearance-none rounded-xl border border-[var(--border)] bg-[var(--accent)] py-2 pl-3.5 pr-10 text-sm font-semibold text-[color:var(--fg)] outline-none focus:border-[var(--brand)]"
          style={{ boxShadow: `inset 3px 0 0 ${primaryColor}` }}
        >
          {weeks.map((week) => {
            const label =
              week.title?.trim() || `Semaine ${(week.week_order ?? 0) + 1}`
            return (
              <option key={week.id} value={week.id}>
                {label}
              </option>
            )
          })}
        </select>
        <span
          className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[color:var(--muted)]"
          aria-hidden
        >
          ▾
        </span>
      </div>
      {weeks.length === 1 ? (
        <p className="mt-1.5 text-[11px] text-[color:var(--muted)]">{selectedLabel}</p>
      ) : null}
    </div>
  )
}
