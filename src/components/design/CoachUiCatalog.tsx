import type { ReactNode } from 'react'

import {
  AutoGrowTextarea,
  Button,
  Card,
  EmptyState,
  ErrorState,
  FilePickField,
  IconBack,
  LoadingZone,
  IconBell,
  IconBook,
  IconCalendar,
  IconChat,
  IconCheck,
  IconClock,
  IconClose,
  IconDumbbell,
  IconDuplicate,
  IconEdit,
  IconFilter,
  IconFolder,
  IconGrip,
  IconHome,
  IconKey,
  IconLink,
  IconList,
  IconMenu,
  IconMinus,
  IconMove,
  IconNote,
  IconOpen,
  IconPalette,
  IconPanelLeft,
  IconPlus,
  IconRest,
  IconSearch,
  IconSend,
  IconSettings,
  IconShare,
  IconStats,
  IconTrash,
  IconUser,
  IconUsers,
  IconWallet,
  Muted,
  SectionTitle,
  daFieldClass,
} from '@/src/components/ui'
import {
  CATALOG_STATUS_LEGEND,
  CHROME_ITEMS,
  DIALOG_ITEMS,
  DOMAIN_SURFACES,
  FEEDBACK_ITEMS,
  HUB_ITEMS,
  MEDIA_ITEMS,
  PRIMITIVES_EXTRA,
  SAVE_ERROR_MATRIX,
  STATE_GAPS,
  type CatalogItem,
  type CatalogStatus,
} from '@/src/lib/design/coachUiInventory'

import { CoachUiSaveErrorDemos } from './CoachUiSaveErrorDemos'
import { UiUniformProposals } from './UiUniformProposals'

function LibSection({
  id,
  title,
  hint,
  children,
}: {
  id: string
  title: string
  hint?: string
  children: ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-28">
      <SectionTitle>{title}</SectionTitle>
      {hint ? <Muted className="mt-2">{hint}</Muted> : null}
      <div className="mt-6">{children}</div>
    </section>
  )
}

function StatusBadge({ status }: { status: CatalogStatus }) {
  const tone: Record<CatalogStatus, string> = {
    canon: 'bg-[var(--success-bg)] text-[var(--success)] ring-[var(--success-border)]',
    partagé: 'bg-[var(--brand)]/15 text-[var(--brand)] ring-[var(--brand)]/30',
    'ad-hoc': 'bg-[var(--warning-bg)] text-[var(--warning)] ring-[var(--warning-border)]',
    doublon: 'bg-[var(--danger-bg)] text-[var(--danger)] ring-[var(--danger-border)]',
    stub: 'bg-[var(--accent)] text-[color:var(--muted)] ring-[var(--border)]',
    déprécié: 'bg-[var(--accent)] text-[color:var(--muted)] line-through ring-[var(--border)]',
  }
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ${tone[status]}`}
    >
      {status}
    </span>
  )
}

function InventoryGrid({ items }: { items: CatalogItem[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <li key={`${item.name}-${item.path}`}>
          <Card className="h-full rounded-[var(--radius-lg)] p-4 ring-1 ring-[var(--border)]">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="text-sm font-extrabold text-[color:var(--fg)]">{item.name}</p>
              <StatusBadge status={item.status} />
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[color:var(--muted)]">{item.role}</p>
            <p className="mt-2 truncate font-mono text-[10px] text-[color:var(--muted)]">{item.path}</p>
            {item.usedIn ? (
              <p className="mt-1 text-[10px] text-[color:var(--muted)]">→ {item.usedIn}</p>
            ) : null}
          </Card>
        </li>
      ))}
    </ul>
  )
}

/** Catalogue bibliothèque UI coach — propositions d’abord, inventaire ensuite. */
export function CoachUiCatalog() {
  return (
    <div className="grid gap-14">
      <LibSection
        id="lib-proposals"
        title="Dis-moi ce que tu veux"
        hint="Choix pour uniformiser l’UI coach. Le lot encadré = à décider maintenant. Réponds dans le chat."
      >
        <UiUniformProposals />
      </LibSection>

      <LibSection
        id="lib-save"
        title="Enregistrement & erreurs"
        hint="Logique + mise en forme visuelle — source de vérité avant toute nouvelle fiche coach."
      >
        <Card className="mb-6 rounded-[var(--radius-lg)] p-4 ring-1 ring-[var(--border)] md:p-5">
          <p className="text-sm font-extrabold">Matrice canon</p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] text-[10px] uppercase tracking-wide text-[color:var(--muted)]">
                  <th className="py-2 pr-3 font-bold">Besoin</th>
                  <th className="py-2 pr-3 font-bold">Pattern</th>
                  <th className="py-2 pr-3 font-bold">Visuel</th>
                  <th className="py-2 font-bold">Interdit</th>
                </tr>
              </thead>
              <tbody>
                {SAVE_ERROR_MATRIX.map((row) => (
                  <tr key={row.need} className="border-b border-[var(--border)] align-top">
                    <td className="py-2.5 pr-3 font-semibold text-[color:var(--fg)]">{row.need}</td>
                    <td className="py-2.5 pr-3 font-mono text-[10px] text-[var(--brand)]">{row.pattern}</td>
                    <td className="py-2.5 pr-3 text-[color:var(--muted)]">{row.visual}</td>
                    <td className="py-2.5 text-[var(--danger)]">{row.avoid}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <CoachUiSaveErrorDemos />
      </LibSection>

      <LibSection
        id="lib-primitives"
        title="Primitives — compléments"
        hint="Button / Input / Typography / IconButton : voir #buttons #forms #type #icons. Ici = manques + doublons."
      >
        <div className="mb-6 grid gap-4 md:grid-cols-2">
          <Card className="rounded-[var(--radius-lg)] p-4 ring-1 ring-[var(--border)]">
            <p className="text-sm font-extrabold">AutoGrowTextarea</p>
            <AutoGrowTextarea
              className={`mt-3 w-full ${daFieldClass}`}
              minRows={2}
              defaultValue="Bio courte qui grandit…"
            />
          </Card>
          <Card className="rounded-[var(--radius-lg)] p-4 ring-1 ring-[var(--border)]">
            <p className="text-sm font-extrabold">FilePickField</p>
            <div className="mt-3">
              <FilePickField accept="image/*" hint="JPEG / PNG / WebP" />
            </div>
          </Card>
        </div>
        <InventoryGrid items={PRIMITIVES_EXTRA} />
        <Card className="mt-6 rounded-[var(--radius-lg)] p-4 ring-1 ring-[var(--border)]">
          <p className="text-sm font-extrabold">Set icônes complet (@/components/ui/icons)</p>
          <Muted className="mt-1">Complète #icons — soft tile seule pour inventaire.</Muted>
          <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
            {(
              [
                ['Plus', <IconPlus key="p" />],
                ['Minus', <IconMinus key="m" />],
                ['Back', <IconBack key="b" />],
                ['Search', <IconSearch key="s" />],
                ['Filter', <IconFilter key="f" />],
                ['Edit', <IconEdit key="e" />],
                ['Trash', <IconTrash key="t" />],
                ['Check', <IconCheck key="c" />],
                ['Close', <IconClose key="x" />],
                ['Menu', <IconMenu key="me" />],
                ['User', <IconUser key="u" />],
                ['Users', <IconUsers key="us" />],
                ['Home', <IconHome key="h" />],
                ['Chat', <IconChat key="ch" />],
                ['Send', <IconSend key="se" />],
                ['Bell', <IconBell key="be" />],
                ['Calendar', <IconCalendar key="ca" />],
                ['Clock', <IconClock key="cl" />],
                ['Folder', <IconFolder key="fo" />],
                ['Book', <IconBook key="bo" />],
                ['List', <IconList key="li" />],
                ['Link', <IconLink key="lk" />],
                ['Open', <IconOpen key="op" />],
                ['Share', <IconShare key="sh" />],
                ['Move', <IconMove key="mv" />],
                ['Duplicate', <IconDuplicate key="du" />],
                ['Settings', <IconSettings key="st" />],
                ['Panel', <IconPanelLeft key="pa" />],
                ['Wallet', <IconWallet key="wa" />],
                ['Key', <IconKey key="ke" />],
                ['Palette', <IconPalette key="pl" />],
                ['Dumbbell', <IconDumbbell key="db" />],
                ['Rest', <IconRest key="re" />],
                ['Grip', <IconGrip key="gr" />],
                ['Note', <IconNote key="no" />],
                ['Stats', <IconStats key="ss" />],
              ] as [string, ReactNode][]
            ).map(([label, icon]) => (
              <div
                key={label}
                className="flex flex-col items-center gap-1 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--page-bg)] px-1 py-2 text-[color:var(--fg)]"
                title={label}
              >
                <span className="text-[color:var(--brand)]">{icon}</span>
                <span className="truncate text-[9px] text-[color:var(--muted)]">{label}</span>
              </div>
            ))}
          </div>
        </Card>
      </LibSection>

      <LibSection
        id="lib-feedback"
        title="Feedback coach — composants"
        hint="Détail save/erreur : #lib-save. Tokens bannières : #feedback."
      >
        <InventoryGrid items={FEEDBACK_ITEMS} />
      </LibSection>

      <LibSection
        id="lib-chrome"
        title="Shell & navigation"
        hint="Canon soft hub : useSoftHubNav = barre top + transition (pas de loading.tsx segment)."
      >
        <div className="mb-6 grid gap-4 md:grid-cols-2">
          <Card className="rounded-[var(--radius-lg)] p-4 ring-1 ring-[var(--border)]">
            <p className="text-sm font-extrabold">Pill subnav (mock)</p>
            <div className="mt-3 flex flex-wrap gap-1 rounded-xl bg-[var(--accent)] p-1 opacity-70">
              {['Clients', 'Groupes', 'Bilans'].map((t, i) => (
                <span
                  key={t}
                  className={
                    i === 0
                      ? 'rounded-lg bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[color:var(--fg)] shadow-da-sm'
                      : 'rounded-lg px-3 py-1.5 text-xs font-semibold text-[color:var(--muted)]'
                  }
                >
                  {t}
                </span>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-[color:var(--muted)]">
              Pending chrome : <code>opacity-70</code>
            </p>
          </Card>
          <Card className="rounded-[var(--radius-lg)] p-4 ring-1 ring-[var(--border)]">
            <p className="text-sm font-extrabold">Zone bar underline (mock)</p>
            <div className="mt-3 flex gap-4 border-b border-[var(--border)]">
              {['Ma biblio', 'Catalogue Krid', 'Brouillons'].map((t, i) => (
                <span
                  key={t}
                  className={
                    i === 0
                      ? 'border-b-2 border-[var(--brand)] pb-2 text-xs font-bold text-[var(--brand)]'
                      : 'pb-2 text-xs font-semibold text-[color:var(--muted)]'
                  }
                >
                  {t}
                </span>
              ))}
            </div>
            <div className="relative mt-3 h-6 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--page-bg)]">
              <div className="shell-nav-progress-track" style={{ position: 'absolute' }} aria-hidden>
                <div className="shell-nav-progress-bar" />
              </div>
            </div>
            <p className="mt-2 text-[11px] text-[color:var(--muted)]">
              <code>useSoftHubNav</code> → <code>ShellNavProgress</code> (barre top shell) · contenu
              précédent reste
            </p>
          </Card>
        </div>
        <InventoryGrid items={CHROME_ITEMS} />
      </LibSection>

      <LibSection
        id="lib-dialogs"
        title="Dialogs & confirms"
        hint="Canon : Dialog + ConfirmDialog (@/components/ui). Create* migrés."
      >
        <InventoryGrid items={DIALOG_ITEMS} />
      </LibSection>

      <LibSection id="lib-media" title="Médias & previews" hint="Crop, cover, phone mockups, thumbs.">
        <InventoryGrid items={MEDIA_ITEMS} />
      </LibSection>

      <LibSection
        id="lib-hubs"
        title="Hubs, listes & filtres"
        hint="EmptyState sur les hubs clés — listes internes restantes = au fil de l’eau."
      >
        <InventoryGrid items={HUB_ITEMS} />
      </LibSection>

      <LibSection
        id="lib-domain"
        title="Surfaces métier coach"
        hint="Inventaire par route — composants lourds en cartes (pas montés live)."
      >
        <ul className="grid gap-3 sm:grid-cols-2">
          {DOMAIN_SURFACES.map((s) => (
            <li key={s.route}>
              <Card className="h-full rounded-[var(--radius-lg)] p-4 ring-1 ring-[var(--border)]">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="text-sm font-extrabold">{s.surface}</p>
                  <StatusBadge status={s.status} />
                </div>
                <p className="mt-1 font-mono text-[10px] text-[var(--brand)]">{s.route}</p>
                <p className="mt-2 text-xs text-[color:var(--muted)]">{s.patterns}</p>
              </Card>
            </li>
          ))}
        </ul>
      </LibSection>

      <LibSection
        id="lib-states"
        title="États transverses"
        hint="Lot 4 livré — Empty / Loading / Error. Checklist restante ci-dessous."
      >
        <div className="mb-6 grid gap-4 lg:grid-cols-3">
          <Card className="rounded-[var(--radius-lg)] p-4 ring-1 ring-[var(--border)]">
            <p className="text-sm font-extrabold">EmptyState</p>
            <p className="mt-1 text-[11px] text-[color:var(--muted)]">Titre + phrase + CTA optionnel</p>
            <div className="mt-3">
              <EmptyState
                title="Aucun exercice"
                description="Crée un exo (+) ou Ajoute depuis le catalogue."
                action={
                  <Button type="button" size="sm">
                    Créer
                  </Button>
                }
              />
            </div>
          </Card>
          <Card className="rounded-[var(--radius-lg)] p-4 ring-1 ring-[var(--border)]">
            <p className="text-sm font-extrabold">Loading</p>
            <p className="mt-1 text-[11px] text-[color:var(--muted)]">
              Hubs onglets = barre top via soft-nav · pages lourdes hors hub ={' '}
              <code>CoachSegmentLoading</code> · local = LoadingZone
            </p>
            <div className="mt-3 grid gap-3">
              <div className="relative h-8 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--page-bg)]">
                <div className="shell-nav-progress-track" style={{ position: 'absolute' }} aria-hidden>
                  <div className="shell-nav-progress-bar" />
                </div>
                <p className="absolute inset-x-0 bottom-1 text-center text-[10px] text-[color:var(--muted)]">
                  ShellNavProgress / CoachSegmentLoading
                </p>
              </div>
              <LoadingZone variant="inline" label="Chargement…" />
              <div className="relative min-h-[4.5rem] overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--page-bg)] p-3">
                <p className="text-xs text-[color:var(--muted)]">Contenu board…</p>
                <LoadingZone variant="overlay" label="Sauvegarde…" />
              </div>
            </div>
          </Card>
          <Card className="rounded-[var(--radius-lg)] p-4 ring-1 ring-[var(--border)]">
            <p className="text-sm font-extrabold">ErrorState</p>
            <p className="mt-1 text-[11px] text-[color:var(--muted)]">error.tsx hubs + Réessayer</p>
            <div className="mt-3">
              <ErrorState
                title="Une erreur est survenue"
                message="Réessaie dans un instant."
                action={
                  <Button type="button" size="sm">
                    Réessayer
                  </Button>
                }
              />
            </div>
          </Card>
        </div>
        <ul className="grid gap-3 md:grid-cols-2">
          {STATE_GAPS.map((g) => (
            <li key={g.name}>
              <Card className="h-full rounded-[var(--radius-lg)] p-4 ring-1 ring-[var(--border)]">
                <p className="text-sm font-extrabold">{g.name}</p>
                <p className="mt-2 text-xs text-[color:var(--muted)]">
                  <span className="font-semibold text-[color:var(--fg)]">Aujourd’hui</span> : {g.today}
                </p>
                <p className="mt-1 text-xs text-[color:var(--muted)]">
                  <span className="font-semibold text-[var(--brand)]">Cible</span> : {g.target}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      </LibSection>

      <LibSection
        id="lib-index"
        title="Inventaire composants"
        hint="Répertoire technique (après les propositions). Légende des statuts de cartes."
      >
        <Card className="rounded-[var(--radius-lg)] p-5 ring-1 ring-[var(--border)]">
          <p className="text-sm font-extrabold">Légende inventaire</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {CATALOG_STATUS_LEGEND.map((s) => (
              <li
                key={s.status}
                className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--page-bg)] px-2.5 py-1.5"
              >
                <StatusBadge status={s.status} />
                <span className="text-[11px] text-[color:var(--muted)]">{s.hint}</span>
              </li>
            ))}
          </ul>
          <Muted className="mt-4 text-xs">
            Décisions UI →{' '}
            <a href="#lib-proposals" className="font-semibold text-[var(--brand)] hover:underline">
              #lib-proposals
            </a>
            . DA tokens →{' '}
            <a href="#feedback" className="font-semibold text-[var(--brand)] hover:underline">
              #feedback
            </a>
            .
          </Muted>
        </Card>
      </LibSection>
    </div>
  )
}
