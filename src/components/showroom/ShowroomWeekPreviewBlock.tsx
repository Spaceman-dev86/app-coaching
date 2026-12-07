import {
  contrastBrandFg,
  readableBrandInk,
} from '@/src/lib/coach/clientBrandTheme'
import { DEFAULT_CLIENT_PRIMARY_COLOR } from '@/src/lib/coach/defaultClientPrimaryColor'
import type {
  ShowroomWeekPreview,
  ShowroomWeekSessionItemPreview,
  ShowroomWeekSessionPreview,
} from '@/src/lib/prestations/loadShowroomWeekPreview'

type Props = {
  week: ShowroomWeekPreview
  brandColor: string
  /** Compact (fiche téléphone). */
  compact?: boolean
}

/** Compat HMR / ancien shape `{ blocks }` → items. */
function sessionItems(s: ShowroomWeekSessionPreview): ShowroomWeekSessionItemPreview[] {
  if (Array.isArray(s.items)) return s.items
  const legacy = s as ShowroomWeekSessionPreview & {
    blocks?: { id: string; title: string }[]
  }
  if (Array.isArray(legacy.blocks)) {
    return legacy.blocks.map((b) => ({ id: b.id, kind: 'block' as const, title: b.title }))
  }
  return []
}

function mixBrandSurface(brandHex: string, alphaHex: string): string {
  const brand = brandHex.trim()
  if (!/^#[0-9a-fA-F]{6}$/.test(brand)) {
    return `color-mix(in srgb, var(--brand) 10%, var(--surface))`
  }
  return `${brand}${alphaHex}`
}

/**
 * Aperçu semaine showroom — séances + blocs (titre) + exos hors bloc.
 * DA = uniquement couleur coach (Mon app) + tokens surface/fg/muted.
 */
export function ShowroomWeekPreviewBlock({ week, brandColor, compact = false }: Props) {
  const activeDays = (week.days ?? []).filter((d) => (d.sessions ?? []).length > 0)
  const brand = brandColor.trim() || DEFAULT_CLIENT_PRIMARY_COLOR
  const ink = readableBrandInk(brand)
  const onBrand = contrastBrandFg(brand)
  const softFill = mixBrandSurface(brand, '14')
  const softRing = mixBrandSurface(brand, '40')

  return (
    <div>
      <div className={`flex flex-wrap items-center gap-2 ${compact ? 'gap-1.5' : 'gap-2'}`}>
        <span
          className={`inline-flex items-center rounded-full font-extrabold uppercase tracking-wide ${
            compact ? 'px-2 py-0.5 text-[8px]' : 'px-2.5 py-1 text-[10px]'
          }`}
          style={{ background: brand, color: onBrand }}
        >
          Semaine type
        </span>
        <p
          className={`min-w-0 flex-1 font-semibold leading-snug text-[color:var(--fg)] ${
            compact ? 'text-[10px]' : 'text-xs'
          }`}
        >
          {week.title}
          {activeDays.length ? (
            <span className="font-medium text-[color:var(--muted)]">
              {' '}
              · {activeDays.length} jour{activeDays.length > 1 ? 's' : ''}
            </span>
          ) : null}
        </p>
      </div>

      {activeDays.length ? (
        <ul className={`mt-2.5 grid ${compact ? 'gap-2' : 'gap-2.5'}`}>
          {activeDays.map((day) => {
            const sessionCount = (day.sessions ?? []).length
            return (
              <li
                key={day.dayIndex}
                className={`overflow-hidden rounded-xl ${compact ? '' : 'shadow-da-sm'}`}
                style={{
                  background: 'var(--surface)',
                  boxShadow: `inset 0 0 0 1px ${softRing}`,
                }}
              >
                <div
                  className={`flex items-center justify-between gap-2 ${
                    compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
                  }`}
                  style={{ background: softFill }}
                >
                  <span
                    className={`inline-flex items-center rounded-md font-extrabold uppercase tracking-wide ${
                      compact ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-0.5 text-[10px]'
                    }`}
                    style={{ background: brand, color: onBrand }}
                  >
                    {day.label}
                  </span>
                  <span
                    className={`font-semibold text-[color:var(--muted)] ${
                      compact ? 'text-[9px]' : 'text-[10px]'
                    }`}
                  >
                    {sessionCount} séance{sessionCount > 1 ? 's' : ''}
                  </span>
                </div>

                <ul className={compact ? 'grid gap-2 px-2.5 py-2' : 'grid gap-2.5 px-3 py-2.5'}>
                  {(day.sessions ?? []).map((s) => {
                    const items = sessionItems(s)
                    return (
                      <li key={s.id} className="min-w-0">
                        <p
                          className={`font-bold leading-snug text-[color:var(--fg)] ${
                            compact ? 'text-[10px]' : 'text-[12px]'
                          }`}
                        >
                          {s.title}
                        </p>
                        {items.length ? (
                          <ul
                            className={`mt-1 grid ${compact ? 'gap-1' : 'gap-1.5'}`}
                          >
                            {items.map((item) =>
                              item.kind === 'block' ? (
                                <li key={item.id}>
                                  <span
                                    className={`inline-flex max-w-full truncate rounded-md font-semibold ${
                                      compact
                                        ? 'px-1.5 py-0.5 text-[9px]'
                                        : 'px-2 py-0.5 text-[10px]'
                                    }`}
                                    style={{
                                      background: softFill,
                                      color: ink,
                                      boxShadow: `inset 0 0 0 1px ${softRing}`,
                                    }}
                                  >
                                    {item.title}
                                  </span>
                                </li>
                              ) : (
                                <li
                                  key={item.id}
                                  className={`flex items-start gap-1.5 leading-snug text-[color:var(--muted)] ${
                                    compact ? 'text-[9px]' : 'text-[10px]'
                                  }`}
                                >
                                  <span
                                    className="mt-[0.35em] h-1 w-1 shrink-0 rounded-full"
                                    style={{ background: brand }}
                                    aria-hidden
                                  />
                                  <span className="min-w-0 text-[color:var(--fg)]">
                                    {item.title}
                                  </span>
                                </li>
                              ),
                            )}
                          </ul>
                        ) : null}
                      </li>
                    )
                  })}
                </ul>
              </li>
            )
          })}
        </ul>
      ) : (
        <p
          className={`mt-2.5 rounded-xl px-3 py-3 text-center text-[color:var(--muted)] ${
            compact ? 'text-[10px]' : 'text-[11px]'
          }`}
          style={{ boxShadow: `inset 0 0 0 1px ${softRing}` }}
        >
          Aucune séance sur cette semaine.
        </p>
      )}

      <p
        className={`mt-2.5 text-[color:var(--muted)] ${compact ? 'text-[9px]' : 'text-[11px]'}`}
      >
        Exemple — le programme complet s’ouvre après accès.
      </p>
    </div>
  )
}
