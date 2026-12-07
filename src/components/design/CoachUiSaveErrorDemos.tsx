'use client'

import { useState, type ReactNode } from 'react'

import { FluidSpinner } from '@/src/components/admin/FluidSpinner'
import { ProfileFormSaveBar } from '@/src/components/coach/ProfileFormSaveBar'
import {
  BlockedState,
  Button,
  ConfirmSubmitButton,
  DaBanner,
  EphemeralFlash,
  PendingFormButton,
  StatusPastille,
  type FlashItem,
} from '@/src/components/ui'

/** Demos interactives — logique enregistrement / erreur (visuel = pastilles). */
export function CoachUiSaveErrorDemos() {
  const [flash, setFlash] = useState<FlashItem[] | null>(null)
  const [demoError, setDemoError] = useState(false)

  return (
    <div className="grid gap-6">
      {flash ? (
        <EphemeralFlash key={flash.map((f) => f.id).join('-')} items={flash} ttlMs={4000} />
      ) : null}

      <DemoCard
        title="1 · ProfileFormSaveBar — reste sur la fiche"
        hint="Hint inline à côté du bouton · pas de pastille haut · erreur en danger."
      >
        <form
          id="design-demo-save-form"
          className="grid gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--page-bg)] p-3"
        >
          <label className="grid gap-1 text-sm">
            <span className="text-xs font-semibold text-[color:var(--muted)]">Champ démo</span>
            <input
              name="demo"
              defaultValue="Studio KRID"
              className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
            />
          </label>
          <label className="flex items-center gap-2 text-xs text-[color:var(--muted)]">
            <input
              type="checkbox"
              checked={demoError}
              onChange={(e) => setDemoError(e.target.checked)}
            />
            Simuler erreur serveur
          </label>
          <ProfileFormSaveBar
            formId="design-demo-save-form"
            debounceMs={999999}
            savedMs={2500}
            saveAction={async () => {
              await wait(700)
              if (demoError) return { ok: false, error: 'Impossible d’enregistrer (démo).' }
              return { ok: true }
            }}
          />
        </form>
        <StateStrip
          items={[
            { label: 'idle', sample: null },
            { label: 'pending', sample: <Hint muted>Enregistrement…</Hint> },
            { label: 'saved', sample: <Hint brand>Enregistré</Hint> },
            { label: 'error', sample: <Hint danger>Impossible d’enregistrer</Hint> },
          ]}
        />
      </DemoCard>

      <DemoCard
        title="2 · PendingFormButton — CTA qui redirige"
        hint="Spinner sur le bouton + « Enregistrement… » · redirect sans ?saved=."
      >
        <form
          className="flex flex-wrap items-center gap-2"
          action={async () => {
            await wait(1200)
          }}
        >
          <PendingFormButton type="submit" variant="secondary">
            Garder en brouillon
          </PendingFormButton>
          <PendingFormButton type="submit">Publier → Ma biblio</PendingFormButton>
          <ConfirmSubmitButton type="submit" variant="secondary" pendingLabel="Suppression…">
            Supprimer
          </ConfirmSubmitButton>
        </form>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand)] px-3 py-1.5 text-[11px] font-bold text-[var(--brand-fg)]">
            <FluidSpinner size={12} className="text-[var(--brand-fg)]" />
            Enregistrement…
          </span>
          <span className="text-[11px] text-[color:var(--muted)]">
            Ordre fiches : destructive · secondaire ·{' '}
            <strong className="text-[color:var(--fg)]">primary à droite</strong>
          </span>
        </div>
      </DemoCard>

      <DemoCard
        title="3 · Flash — pastille qui disparaît (~5s)"
        hint="EphemeralFlash = StatusPastille en haut. CoachQueryFlash mappe ?error= / ?deleted= / ?forked=."
      >
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() =>
              setFlash([{ id: `ok-${Date.now()}`, tone: 'success', message: 'séance archivée' }])
            }
          >
            Flash ok
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() =>
              setFlash([{ id: `warn-${Date.now()}`, tone: 'warning', message: 'action partielle' }])
            }
          >
            Flash warn
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() =>
              setFlash([
                { id: `err-${Date.now()}`, tone: 'danger', message: 'suppression impossible' },
              ])
            }
          >
            Flash erreur
          </Button>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <StatusPastille tone="success">forké vers brouillon</StatusPastille>
          <StatusPastille tone="warning">code expiré</StatusPastille>
          <StatusPastille tone="danger">accès refusé</StatusPastille>
        </div>
        <p className="mt-3 text-[11px] text-[color:var(--muted)]">
          Interdit pour « Enregistré » après Publier / brouillon / save biblio — voir save bar ou pending bouton.
        </p>
      </DemoCard>

      <DemoCard
        title="4 · Sticky — pastille qui reste (DaBanner)"
        hint="Même pastille, reste sur la page (essai / billing / support)."
      >
        <div className="flex flex-col gap-2">
          <DaBanner tone="success">paiement enregistré</DaBanner>
          <DaBanner tone="warning">essai bientôt terminé</DaBanner>
          <DaBanner tone="danger">action impossible</DaBanner>
          <BlockedState
            title="Quota atteint"
            description="Archive des fichiers ou passe sur un plan supérieur (Paramètres → Stockage)."
            action={<span className="text-sm font-semibold text-[color:var(--brand)]">Voir mon stockage →</span>}
          />
        </div>
      </DemoCard>

      <DemoCard
        title="5 · Erreur champ & overlay zone"
        hint="Validation locale = danger sous champ · board = overlay local (pas freeze page)."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-1">
            <input
              aria-invalid
              className="rounded-[var(--radius-sm)] border border-[var(--danger-border)] bg-[var(--surface)] px-3 py-2 text-sm outline-none ring-2 ring-[var(--danger)]/30"
              defaultValue=""
              placeholder="Nom public"
            />
            <p className="text-[11px] font-semibold text-[var(--danger)]" role="alert">
              Le nom public est obligatoire.
            </p>
          </div>
          <div className="relative min-h-[88px] overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--page-bg)] p-3">
            <p className="text-xs text-[color:var(--muted)]">Contenu board…</p>
            <div className="absolute inset-0 flex items-center justify-center bg-[var(--page-bg)]/55 backdrop-blur-[1px]">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 shadow-da-sm">
                <FluidSpinner size={14} />
                <span className="text-[11px] font-semibold text-[color:var(--muted)]">Sauvegarde…</span>
              </div>
            </div>
          </div>
        </div>
      </DemoCard>
    </div>
  )
}

function wait(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

function DemoCard({
  title,
  hint,
  children,
}: {
  title: string
  hint: string
  children: ReactNode
}) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm ring-1 ring-[var(--border)]">
      <p className="text-sm font-extrabold text-[color:var(--fg)]">{title}</p>
      <p className="mt-1 text-[11px] text-[color:var(--muted)]">{hint}</p>
      <div className="mt-4">{children}</div>
    </div>
  )
}

function Hint({
  children,
  brand,
  danger,
  muted,
}: {
  children: ReactNode
  brand?: boolean
  danger?: boolean
  muted?: boolean
}) {
  const cls = danger
    ? 'text-[var(--danger)]'
    : brand
      ? 'text-[color:var(--brand)]'
      : muted
        ? 'text-[color:var(--muted)]'
        : 'text-[color:var(--fg)]'
  return <span className={`text-[11px] font-semibold ${cls}`}>{children}</span>
}

function StateStrip({
  items,
}: {
  items: { label: string; sample: ReactNode }[]
}) {
  return (
    <ul className="mt-3 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((it) => (
        <li
          key={it.label}
          className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--page-bg)] px-2.5 py-2"
        >
          <p className="text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
            {it.label}
          </p>
          <div className="mt-1 min-h-[1.25rem] text-[11px]">
            {it.sample ?? <span className="text-[color:var(--muted)]">—</span>}
          </div>
        </li>
      ))}
    </ul>
  )
}
