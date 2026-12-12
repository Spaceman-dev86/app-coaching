import { contrastBrandFg } from '../../lib/coach/clientBrandTheme'
import {
  pauseNutritionPlanAction,
  resumeNutritionPlanAction,
  startNutritionPlanAction,
} from '../../app/c/[slug]/actions'
import {
  NUT_PLAN_STATUS_LABELS,
  type ClientNutritionPlanRow,
} from '../../lib/nutrition/plans'

type Props = {
  slug: string
  primaryColor: string
  plans: ClientNutritionPlanRow[]
  returnTo: string
  nutError?: string | null
  nutStarted?: boolean
}

function statusBadgeClass(status: string) {
  switch (status) {
    case 'started':
      return 'bg-emerald-500/15 text-emerald-200 ring-emerald-500/25'
    case 'paused':
      return 'bg-amber-500/15 text-amber-100 ring-amber-500/25'
    case 'done':
      return 'bg-[var(--accent)] text-[color:var(--muted)] ring-[var(--border)]'
    default:
      return 'bg-[var(--accent)] text-[color:var(--fg)] ring-[var(--border)]'
  }
}

export function ClientNutritionPlansSection({
  slug,
  primaryColor,
  plans,
  returnTo,
  nutError,
  nutStarted,
}: Props) {
  const brandFg = contrastBrandFg(primaryColor)

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
      <div className="min-w-0">
        <h2 className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
          Plans nutrition
        </h2>
        <p className="mt-1 text-xs text-[color:var(--muted)]">
          Indépendant du fitness — pause pour en changer.
        </p>
      </div>

      {nutStarted ? (
        <div className="mt-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-sm font-semibold text-emerald-100">
          Plan nutrition démarré — filtre Repas sur le calendrier.
        </div>
      ) : null}

      {nutError === 'already_active' ? (
        <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-950/40 px-3 py-2 text-sm text-amber-100">
          Un plan nutrition est déjà <strong>en cours</strong>. Mets-le en pause avant d’en démarrer un
          autre.
        </div>
      ) : nutError && nutError !== 'already_active' ? (
        <div className="mt-3 rounded-xl border border-red-500/30 bg-red-950/40 px-3 py-2 text-sm text-red-100">
          {nutError === 'invalid' ? 'Plan introuvable ou déjà démarré.' : nutError}
        </div>
      ) : null}

      {!plans.length ? (
        <p className="mt-3 text-sm text-[color:var(--muted)]">Aucun plan nutrition pour l’instant.</p>
      ) : (
        <ul className="mt-3 divide-y divide-[var(--border)]">
          {plans.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div>
                <p className="text-sm font-semibold text-[color:var(--fg)]">
                  {p.title?.trim() || 'Plan nutrition'}
                </p>
                <span
                  className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ${statusBadgeClass(p.status)}`}
                >
                  {NUT_PLAN_STATUS_LABELS[p.status]}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {p.status === 'waiting' ? (
                  <form action={startNutritionPlanAction}>
                    <input type="hidden" name="slug" value={slug} />
                    <input type="hidden" name="plan_id" value={p.id} />
                    <input type="hidden" name="return_to" value={returnTo} />
                    <button
                      type="submit"
                      className="rounded-lg px-3 py-1.5 text-xs font-bold on-brand"
                      style={{ backgroundColor: primaryColor, color: brandFg }}
                    >
                      Démarrer
                    </button>
                  </form>
                ) : null}
                {p.status === 'started' ? (
                  <form action={pauseNutritionPlanAction}>
                    <input type="hidden" name="slug" value={slug} />
                    <input type="hidden" name="plan_id" value={p.id} />
                    <input type="hidden" name="return_to" value={returnTo} />
                    <button
                      type="submit"
                      className="rounded-lg border border-[var(--border)] bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[color:var(--fg)]"
                    >
                      Pause
                    </button>
                  </form>
                ) : null}
                {p.status === 'paused' ? (
                  <form action={resumeNutritionPlanAction}>
                    <input type="hidden" name="slug" value={slug} />
                    <input type="hidden" name="plan_id" value={p.id} />
                    <input type="hidden" name="return_to" value={returnTo} />
                    <button
                      type="submit"
                      className="rounded-lg px-3 py-1.5 text-xs font-bold on-brand"
                      style={{ backgroundColor: primaryColor, color: brandFg }}
                    >
                      Reprendre
                    </button>
                  </form>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
