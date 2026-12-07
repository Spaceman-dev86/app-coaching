import type { ReactNode } from 'react'

import { Card, Muted } from '@/src/components/ui'
import {
  UI_UNIFORM_LOTS,
  type UiProposal,
  type UiProposalStatus,
} from '@/src/lib/design/coachUiInventory'

function StatusBadge({ status }: { status: UiProposalStatus }) {
  const tone: Record<UiProposalStatus, string> = {
    fait: 'bg-[var(--success-bg)] text-[var(--success)] ring-[var(--success-border)]',
    'à valider': 'bg-[var(--brand)]/15 text-[var(--brand)] ring-[var(--brand)]/35',
    'plus tard': 'bg-[var(--accent)] text-[color:var(--muted)] ring-[var(--border)]',
  }
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ${tone[status]}`}
    >
      {status}
    </span>
  )
}

function Sketch({ kind }: { kind: NonNullable<UiProposal['visual']>['sketch'] }) {
  if (kind === 'builder') {
    return (
      <div className="grid gap-2 sm:grid-cols-2">
        <MiniFrame label="On garde" tone="keep">
          <div className="mb-1.5 h-1.5 w-2/3 rounded-full bg-[var(--brand)]/50" />
          <div className="grid grid-cols-4 gap-1">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex h-14 flex-col gap-1 rounded border border-[var(--border)] bg-[var(--page-bg)] p-1"
              >
                <span className="h-1 w-6 rounded bg-[color:var(--muted)]/40" />
                <span className="h-4 rounded bg-[var(--brand)]/25" />
                <span className="h-3 rounded bg-[var(--brand)]/15" />
              </div>
            ))}
          </div>
          <p className="mt-1.5 text-[9px] text-[color:var(--muted)]">Colonnes jour · day-board</p>
        </MiniFrame>
        <MiniFrame label="Retiré" tone="drop">
          <p className="text-[10px] font-semibold text-[var(--danger)]">Editor v2 · timeline</p>
          <p className="mt-1 text-[9px] text-[color:var(--muted)]">Plus dans le repo UI</p>
        </MiniFrame>
      </div>
    )
  }

  if (kind === 'calendar') {
    return (
      <div className="grid gap-2 sm:grid-cols-2">
        <MiniFrame label="On garde" tone="keep">
          <div className="mb-1 grid grid-cols-7 gap-0.5">
            {Array.from({ length: 21 }).map((_, i) => (
              <span
                key={i}
                className={`aspect-square rounded-[2px] ${
                  i === 9 || i === 14
                    ? 'bg-[var(--brand)]/45'
                    : 'bg-[color:var(--muted)]/15'
                }`}
              />
            ))}
          </div>
          <p className="mt-1.5 text-[9px] text-[color:var(--muted)]">Grille mois · board RDV</p>
        </MiniFrame>
        <MiniFrame label="Retiré" tone="drop">
          <p className="text-[10px] font-semibold text-[var(--danger)]">CoachWeekCalendar</p>
          <p className="mt-1 text-[9px] text-[color:var(--muted)]">Supprimé</p>
        </MiniFrame>
      </div>
    )
  }

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <MiniFrame label="On garde" tone="keep">
        <div className="flex flex-wrap gap-1.5">
          {['+', '✎', '✕', '☰', '📅'].map((g) => (
            <span
              key={g}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--page-bg)] text-[11px] font-bold text-[var(--brand)]"
            >
              {g}
            </span>
          ))}
        </div>
        <p className="mt-1.5 text-[9px] text-[color:var(--muted)]">@/components/ui Icon*</p>
      </MiniFrame>
      <MiniFrame label="Retiré" tone="drop">
        <p className="text-[10px] font-semibold text-[var(--danger)]">EditorIcons</p>
        <p className="mt-1 text-[9px] text-[color:var(--muted)]">Parti avec le v2</p>
      </MiniFrame>
    </div>
  )
}

function MiniFrame({
  label,
  tone,
  children,
}: {
  label: string
  tone: 'keep' | 'drop'
  children: ReactNode
}) {
  const ring =
    tone === 'keep'
      ? 'border-[var(--success-border)] bg-[var(--success-bg)]/30'
      : 'border-[var(--danger-border)] bg-[var(--danger-bg)]/25'
  const badge =
    tone === 'keep'
      ? 'bg-[var(--success-bg)] text-[var(--success)]'
      : 'bg-[var(--danger-bg)] text-[var(--danger)]'
  return (
    <div className={`rounded-[var(--radius-md)] border p-2.5 ${ring}`}>
      <span className={`mb-2 inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${badge}`}>
        {label}
      </span>
      {children}
    </div>
  )
}

function ProposalCard({ item, idx }: { item: UiProposal; idx: number }) {
  const v = item.visual
  return (
    <li
      className={`flex flex-col rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--page-bg)] p-4 ${
        v ? 'md:col-span-1 lg:col-span-1' : ''
      }`}
    >
      <p className="text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
        Choix {idx + 1}
      </p>
      <p className="mt-1 text-base font-extrabold text-[color:var(--fg)]">{item.title}</p>
      <p className="mt-3 text-sm leading-relaxed text-[color:var(--muted)]">
        <span className="font-semibold text-[color:var(--fg)]">Problème</span>
        <br />
        {item.problem}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-[color:var(--muted)]">
        <span className="font-semibold text-[var(--brand)]">Proposition</span>
        <br />
        {item.keep}
      </p>

      {v ? (
        <div className="mt-4 space-y-3 border-t border-[var(--border)] pt-4">
          <Sketch kind={v.sketch} />
          <div className="grid gap-2 text-[11px] sm:grid-cols-2">
            <div className="rounded-[var(--radius-sm)] border border-[var(--success-border)] bg-[var(--success-bg)]/40 px-2.5 py-2">
              <p className="font-extrabold text-[var(--success)]">✓ {v.keepName}</p>
              <p className="mt-0.5 font-mono text-[10px] text-[color:var(--muted)]">{v.keepWhere}</p>
              <p className="mt-1 text-[color:var(--muted)]">{v.keepHint}</p>
            </div>
            <div className="rounded-[var(--radius-sm)] border border-[var(--danger-border)] bg-[var(--danger-bg)]/40 px-2.5 py-2">
              <p className="font-extrabold text-[var(--danger)]">✕ {v.dropName}</p>
              <p className="mt-0.5 font-mono text-[10px] text-[color:var(--muted)]">{v.dropWhere}</p>
              <p className="mt-1 text-[color:var(--muted)]">{v.dropHint}</p>
            </div>
          </div>
        </div>
      ) : null}
    </li>
  )
}

/** Bloc mis en avant : lot à décider + déjà fait + ensuite. */
export function UiUniformProposals() {
  const current = UI_UNIFORM_LOTS.find((l) => l.items.some((i) => i.status === 'à valider'))
  const done = UI_UNIFORM_LOTS.filter((l) => l.items.every((i) => i.status === 'fait'))
  const later = UI_UNIFORM_LOTS.filter(
    (l) =>
      !l.items.some((i) => i.status === 'à valider') && !l.items.every((i) => i.status === 'fait'),
  )
  const hasVisuals = Boolean(current?.items.some((i) => i.visual))

  return (
    <div className="grid gap-8">
      {current ? (
        <Card className="rounded-[var(--radius-lg)] border-2 border-[var(--brand)] bg-[var(--surface)] p-5 shadow-da-md md:p-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brand)]">
            À décider maintenant · Lot {current.lot}
          </p>
          <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-[color:var(--fg)]">
            {current.title}
          </h3>
          <p className="mt-2 max-w-2xl text-base text-[color:var(--muted)]">{current.blurb}</p>
          <p className="mt-4 rounded-[var(--radius-md)] bg-[var(--brand)]/10 px-3 py-2.5 text-sm font-semibold text-[color:var(--fg)]">
            Réponds dans le chat : « oui lot {current.lot} », « non », ou « oui sauf le choix 2 »
          </p>
          <ul
            className={`mt-6 grid gap-4 ${
              hasVisuals ? 'lg:grid-cols-1 xl:grid-cols-3' : 'md:grid-cols-3'
            }`}
          >
            {current.items.map((item, idx) => (
              <ProposalCard key={item.id} item={item} idx={idx} />
            ))}
          </ul>
        </Card>
      ) : (
        <Card className="rounded-[var(--radius-lg)] p-5 ring-1 ring-[var(--border)]">
          <p className="text-sm font-extrabold">Rien à décider pour l’instant</p>
          <Muted className="mt-1">Tous les lots ouverts sont en « plus tard » ou déjà faits.</Muted>
        </Card>
      )}

      {done.length ? (
        <div>
          <p className="mb-3 text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
            Déjà fait
          </p>
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {done.flatMap((lot) =>
              lot.items.map((item) => (
                <li key={item.id}>
                  <Card className="h-full rounded-[var(--radius-lg)] p-4 opacity-85 ring-1 ring-[var(--border)]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-extrabold">{item.title}</p>
                      <StatusBadge status="fait" />
                    </div>
                    <p className="mt-2 text-[11px] text-[color:var(--muted)]">{item.keep}</p>
                  </Card>
                </li>
              )),
            )}
          </ul>
        </div>
      ) : null}

      {later.length ? (
        <div>
          <p className="mb-3 text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
            Ensuite (pas maintenant)
          </p>
          <div className="grid gap-4">
            {later.map((lot) => (
              <Card
                key={lot.lot}
                className="rounded-[var(--radius-lg)] p-4 ring-1 ring-[var(--border)] md:p-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[color:var(--muted)]">
                    Lot {lot.lot}
                  </p>
                  <StatusBadge status="plus tard" />
                </div>
                <h3 className="mt-1 text-base font-extrabold text-[color:var(--fg)]">{lot.title}</h3>
                <p className="mt-1 text-sm text-[color:var(--muted)]">{lot.blurb}</p>
                <ul className="mt-4 grid gap-2 sm:grid-cols-3">
                  {lot.items.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--page-bg)] px-3 py-2.5"
                    >
                      <p className="text-xs font-extrabold text-[color:var(--fg)]">{item.title}</p>
                      <p className="mt-1 text-[11px] text-[color:var(--muted)]">{item.keep}</p>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
