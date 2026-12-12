import { contrastBrandFg } from '../../lib/coach/clientBrandTheme'
import {
  pauseFitnessPlanAction,
  resumeFitnessPlanAction,
} from '../../app/c/[slug]/actions'
import {
  PLAN_STATUS_LABELS,
  type ClientFitnessPlanRow,
  planProgramTitle,
} from '../../lib/client-portal/fitnessPlans'
import { StartFitnessPlanButton } from './StartFitnessPlanButton'

type Props = {
  slug: string
  primaryColor: string
  plans: ClientFitnessPlanRow[]
  returnTo: string
  planError?: string | null
  planStarted?: boolean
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

export function ClientFitnessPlansSection({
  slug,
  primaryColor,
  plans,
  returnTo,
  planError,
  planStarted,
}: Props) {
  const brandFg = contrastBrandFg(primaryColor)

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[11px] font-extrabold uppercase tracking-wide text-[color:var(--muted)]">
            Plans fitness
          </h2>
          <p className="mt-1 text-xs text-[color:var(--muted)]">
            Achat ≠ démarrage — tu choisis quand commencer.
          </p>
        </div>
        <span
          className="rounded-lg bg-[var(--accent)] px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]"
          title="Gestion des plans"
        >
          Book
        </span>
      </div>

      {planStarted ? (
        <div className="mt-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-sm font-semibold text-emerald-100">
          Programme démarré — les séances sont accessibles.
        </div>
      ) : null}

      {planError === 'already_active' ? (
        <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-950/40 px-3 py-2 text-sm text-amber-100">
          Un plan est déjà <strong>en cours</strong>. Mets-le en pause avant d’en démarrer un autre.
        </div>
      ) : planError && planError !== 'already_active' ? (
        <div className="mt-3 rounded-xl border border-red-500/30 bg-red-950/40 px-3 py-2 text-sm text-red-100">
          {planError === 'invalid'
            ? 'Plan introuvable ou déjà démarré.'
            : planError === 'invalid_date'
              ? 'Date de démarrage invalide.'
              : planError}
        </div>
      ) : null}

      {!plans.length ? (
        <p className="mt-3 text-sm text-[color:var(--muted)]">
          Aucun programme envoyé par ton coach pour l’instant.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-[var(--border)]">
          {plans.map((plan) => {
            const label = PLAN_STATUS_LABELS[plan.status as keyof typeof PLAN_STATUS_LABELS] ?? plan.status
            return (
              <li key={plan.id} className="py-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[color:var(--fg)]">
                      {planProgramTitle(plan)}
                    </p>
                    <p className="mt-0.5 text-xs text-[color:var(--muted)]">
                      {plan.created_at
                        ? `Envoyé le ${new Date(plan.created_at).toLocaleDateString('fr-FR')}`
                        : ''}
                      {plan.start_date
                        ? ` · démarré le ${new Date(plan.start_date).toLocaleDateString('fr-FR')}`
                        : ''}
                      {plan.is_calendar ? ' · mode calendrier' : ' · mode séances'}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ${statusBadgeClass(plan.status)}`}
                  >
                    {label}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap gap-2">
                  {plan.status === 'waiting' ? (
                    <StartFitnessPlanButton
                      slug={slug}
                      planId={plan.id}
                      returnTo={returnTo}
                      primaryColor={primaryColor}
                      programTitle={planProgramTitle(plan)}
                      isCalendar={Boolean(plan.is_calendar)}
                    />
                  ) : null}

                  {plan.status === 'started' ? (
                    <form action={pauseFitnessPlanAction}>
                      <input type="hidden" name="slug" value={slug} />
                      <input type="hidden" name="plan_id" value={plan.id} />
                      <input type="hidden" name="return_to" value={returnTo} />
                      <button
                        type="submit"
                        className="rounded-lg border border-[var(--border)] bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[color:var(--fg)]"
                      >
                        Pause
                      </button>
                    </form>
                  ) : null}

                  {plan.status === 'paused' ? (
                    <form action={resumeFitnessPlanAction}>
                      <input type="hidden" name="slug" value={slug} />
                      <input type="hidden" name="plan_id" value={plan.id} />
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
            )
          })}
        </ul>
      )}
    </section>
  )
}
