'use client'

import type { ComponentType } from 'react'

import {
  CLIENT_PORTAL_DEMO_BRAND,
  CLIENT_PORTAL_ICON_STYLE,
  CLIENT_PORTAL_MODULE_PILLS,
  CLIENT_PORTAL_OWNERSHIP,
} from '@/src/lib/design/clientPortalInventory'
import { contrastBrandFg } from '@/src/lib/coach/clientBrandTheme'
import {
  CLIENT_SOFT_ICON_SET,
  SoftIconDumbbell,
  SoftIconFlame,
  SoftIconHabits,
  SoftIconHome,
  SoftIconHourglass,
  SoftIconKettlebell,
  SoftIconLock,
  SoftIconNutrition,
  SoftIconProfil,
  SoftIconReps,
  SoftIconScale,
  SoftIconSneaker,
} from '@/src/components/design/clientPortalSoftIcons'
import { clientPortalModuleSoftIcon } from '@/src/lib/design/clientPortalModuleSoftIcon'
import {
  Card,
  IconCheck,
  IconDumbbell,
  IconHome,
  IconList,
  IconShare,
  IconUser,
  IconUsers,
  Muted,
} from '@/src/components/ui'

type SoftIconComp = ComponentType<{ size?: number; className?: string }>

const brand = CLIENT_PORTAL_DEMO_BRAND.primary
const brandFg = contrastBrandFg(brand)

const TODAY_ROWS: {
  Icon: SoftIconComp
  title: string
  sub: string
  status: 'todo' | 'partial' | 'done'
}[] = [
  {
    Icon: SoftIconDumbbell,
    title: 'Faire ma séance',
    sub: 'Full body · 45 min',
    status: 'todo',
  },
  {
    Icon: SoftIconNutrition,
    title: 'Valider mes repas',
    sub: '2 / 3 renseignés',
    status: 'partial',
  },
  {
    Icon: SoftIconHabits,
    title: 'Mes habitudes',
    sub: 'Hydratation · sommeil',
    status: 'done',
  },
]

const RX_ROWS: { Icon: SoftIconComp; main: string; sub: string }[] = [
  { Icon: SoftIconKettlebell, main: '60 kg', sub: 'Charge' },
  { Icon: SoftIconReps, main: '8 répétitions', sub: 'Série 1 / 4' },
  { Icon: SoftIconHourglass, main: '1:30 de repos', sub: 'Entre les séries' },
]

const HEALTH_CHIPS: { Icon: SoftIconComp; label: string; value: string }[] = [
  { Icon: SoftIconFlame, label: 'Calories', value: '742' },
  { Icon: SoftIconSneaker, label: 'Pas', value: '6 420' },
  { Icon: SoftIconScale, label: 'Poids', value: '72,4' },
]


const MOCK_PRESTAS = [
  {
    id: '1',
    name: 'Remise en forme',
    price: '89 € / mois',
    modules: ['fitness', 'messaging'] as const,
    grant: 'active' as const,
    cover: 'linear-gradient(135deg, #002058 0%, #3d6ea5 45%, #9b6bb8 100%)',
  },
  {
    id: '2',
    name: 'Nutrition + suivi',
    price: '59 € / mois',
    modules: ['nutrition', 'drive'] as const,
    grant: 'locked' as const,
    cover: 'linear-gradient(135deg, #0f766e 0%, #5eead4 55%, #eab308 100%)',
  },
  {
    id: '3',
    name: 'Pack complet',
    price: '129 € / mois',
    modules: ['fitness', 'nutrition', 'drive', 'messaging'] as const,
    grant: 'active' as const,
    cover: 'linear-gradient(145deg, #4c1d95 0%, #8b5cf6 40%, #0ea5e9 100%)',
  },
]

function rowBorderClass(index: number, total: number) {
  return total - 1 > index ? 'border-b border-black/5' : ''
}

/**
 * Catalogue DA portail client — `/admin/design#clients`.
 * Soft-3D génériques (couleurs fixes) · brand coach = CTA / chrome seulement.
 */
export function ClientPortalUiCatalog() {
  return (
    <div className="grid gap-10">
      <Card className="rounded-[var(--radius-lg)] p-5 ring-1 ring-[var(--border)] sm:p-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--brand)]">
          Portail client · PWA
        </p>
        <h3 className="mt-1 text-lg font-extrabold text-[color:var(--fg)]">
          Soft-3D génériques + brand coach à part
        </h3>
        <Muted className="mt-2 max-w-2xl">
          Style type Gymkee : petits pictos illustrés avec volume. Leurs couleurs sont{' '}
          <strong className="font-semibold text-[color:var(--fg)]">fixes et génériques</strong> — la
          brand coach ne les reteint pas. Elle reste pour CTA, header et accents UI.
        </Muted>
        <ul className="mt-5 grid gap-1.5 text-xs text-[color:var(--muted)]">
          {CLIENT_PORTAL_ICON_STYLE.rules.map((rule) => (
            <li key={rule} className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand)]" />
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </Card>

      <div id="clients-rules" className="scroll-mt-28 grid gap-4 md:grid-cols-2">
        <Card className="rounded-[var(--radius-lg)] p-5 ring-1 ring-[var(--border)]">
          <div className="flex items-center gap-2">
            <SoftIconProfil size={28} />
            <p className="text-sm font-extrabold text-[color:var(--fg)]">Coach (Mon app / presta)</p>
          </div>
          <ul className="mt-3 grid gap-2 text-sm text-[color:var(--fg)]">
            {CLIENT_PORTAL_OWNERSHIP.coach.map((line) => (
              <li key={line} className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: brand }} />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="rounded-[var(--radius-lg)] p-5 ring-1 ring-[var(--border)]">
          <div className="flex items-center gap-2">
            <SoftIconHabits size={28} />
            <p className="text-sm font-extrabold text-[color:var(--fg)]">Krid (fixe)</p>
          </div>
          <ul className="mt-3 grid gap-2 text-sm text-[color:var(--fg)]">
            {CLIENT_PORTAL_OWNERSHIP.krid.map((line) => (
              <li key={line} className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f59e0b]" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div id="clients-icons" className="scroll-mt-28">
        <p className="text-sm font-extrabold text-[color:var(--fg)]">
          Set soft-3D · {CLIENT_PORTAL_ICON_STYLE.name}
        </p>
        <Muted className="mt-1">
          Couleurs d’objet (orange, métal, bleu…) — identiques sur toutes les apps coach.
        </Muted>

        <div className="mt-4 rounded-[1.5rem] bg-[#f3f4f6] p-4 shadow-da-sm ring-1 ring-black/5 sm:p-5">
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-4 md:grid-cols-8">
            {CLIENT_SOFT_ICON_SET.map((item) => {
              const ItemIcon = item.Icon
              return (
                <div key={item.id} className="flex flex-col items-center gap-1.5">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
                    <ItemIcon size={34} />
                  </div>
                  <p className="text-center text-[10px] font-bold text-[#1a1a1e]">{item.label}</p>
                </div>
              )
            })}
          </div>
        </div>

        <p className="mt-8 text-sm font-extrabold text-[color:var(--fg)]">Usage liste (accueil)</p>
        <Muted className="mt-1">Picto générique + texte · statut à droite.</Muted>
        <div className="mt-3 overflow-hidden rounded-[1.25rem] bg-white shadow-da-sm ring-1 ring-black/5">
          {TODAY_ROWS.map((row, index) => {
            const RowIcon = row.Icon
            return (
              <div
                key={row.title}
                className={`flex items-center gap-3.5 px-4 py-3.5 ${rowBorderClass(index, TODAY_ROWS.length)}`}
              >
                <RowIcon size={32} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-[#111827]">{row.title}</p>
                  <p className="text-xs text-[#6b7280]">{row.sub}</p>
                </div>
                {row.status === 'done' ? (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm">
                    <IconCheck size={14} />
                  </span>
                ) : null}
                {row.status === 'partial' ? (
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full shadow-sm"
                    style={{ background: 'conic-gradient(#22c55e 66%, #e5e7eb 0)' }}
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[9px] font-bold text-[#111827]">
                      2/3
                    </span>
                  </span>
                ) : null}
                {row.status === 'todo' ? (
                  <span className="h-7 w-7 rounded-full bg-white ring-2 ring-[#e5e7eb]" />
                ) : null}
              </div>
            )
          })}
        </div>

        <p className="mt-8 text-sm font-extrabold text-[color:var(--fg)]">Usage Rx (séance)</p>
        <Muted className="mt-1">Charge · reps · repos — comme Gymkee.</Muted>
        <div className="mt-3 overflow-hidden rounded-[1.25rem] bg-white shadow-da-sm ring-1 ring-black/5">
          {RX_ROWS.map((row, index) => {
            const RowIcon = row.Icon
            return (
              <div
                key={row.main}
                className={`flex items-center gap-3.5 px-4 py-3.5 ${rowBorderClass(index, RX_ROWS.length)}`}
              >
                <RowIcon size={30} />
                <div>
                  <p className="text-sm font-extrabold text-[#111827]">{row.main}</p>
                  <p className="text-xs text-[#6b7280]">{row.sub}</p>
                </div>
              </div>
            )
          })}
        </div>

        <p className="mt-8 text-sm font-extrabold text-[color:var(--fg)]">Usage santé</p>
        <div className="mt-3 flex flex-wrap gap-3">
          {HEALTH_CHIPS.map((chip) => {
            const ChipIcon = chip.Icon
            return (
              <div
                key={chip.label}
                className="flex min-w-[7.5rem] flex-1 items-center gap-2.5 rounded-[1rem] bg-white px-3 py-3 shadow-da-sm ring-1 ring-black/5"
              >
                <ChipIcon size={28} />
                <div>
                  <p className="text-[10px] font-semibold text-[#6b7280]">{chip.label}</p>
                  <p className="text-sm font-extrabold text-[#111827]">{chip.value}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div id="clients-cards" className="scroll-mt-28">
        <p className="text-sm font-extrabold text-[color:var(--fg)]">Cartes type portail</p>
        <Muted className="mt-1">
          Cover presta (brand / photo coach) + soft icons génériques pour les modules.
        </Muted>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MOCK_PRESTAS.map((presta) => {
            const locked = presta.grant === 'locked'
            return (
              <div
                key={presta.id}
                className="overflow-hidden rounded-[var(--radius-lg)] bg-[var(--surface)] shadow-da-md ring-1 ring-[var(--border)]"
              >
                <div className="relative h-28 w-full" style={{ background: presta.cover }}>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2 flex items-end justify-between gap-2">
                    <p className="text-sm font-extrabold text-white drop-shadow">{presta.name}</p>
                    {locked ? <SoftIconLock size={26} /> : null}
                  </div>
                </div>
                <div className="p-3">
                  <div className="flex flex-wrap gap-2">
                    {presta.modules.map((mid) => {
                      const ModIcon = clientPortalModuleSoftIcon(mid)
                      const pill = CLIENT_PORTAL_MODULE_PILLS.find((x) => x.id === mid)
                      return (
                        <span
                          key={mid}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] py-1 pl-1 pr-2.5 text-[10px] font-bold text-[color:var(--fg)] ring-1 ring-[var(--border)]"
                        >
                          <ModIcon size={18} />
                          {pill?.label ?? mid}
                        </span>
                      )
                    })}
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[color:var(--muted)]">{presta.price}</p>
                    <span
                      className="rounded-full px-2.5 py-1 text-[10px] font-extrabold"
                      style={
                        locked
                          ? { background: 'rgba(244,63,94,0.12)', color: '#e11d48' }
                          : { background: brand, color: brandFg }
                      }
                    >
                      {locked ? 'Voir offre' : 'Ouvrir'}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div id="clients-chrome" className="scroll-mt-28">
        <p className="text-sm font-extrabold text-[color:var(--fg)]">Chrome PWA · menu</p>
        <Muted className="mt-1">
          Menu décollé · icônes line teintées brand · onglet Profil = photo client si dispo (sinon
          IconUser).
        </Muted>
        <div className="relative mx-auto mt-4 w-full max-w-sm overflow-hidden rounded-[1.25rem] bg-[#f3f4f6] shadow-da-md ring-1 ring-black/5">
          <div className="px-3 py-10 text-center">
            <p className="text-sm font-extrabold text-[#111827]">Bonsoir</p>
            <p className="mt-1 text-xs text-[#6b7280]">
              Pas de top bar · brand = tokens + contenu
            </p>
          </div>
          <div className="px-3 pb-3 pt-2">
            <nav className="grid grid-cols-5 rounded-[1.35rem] bg-white px-1 py-1.5 shadow-[0_8px_28px_rgba(15,23,42,0.14)] ring-1 ring-black/5">
              {(
                [
                  { label: 'Profil', kind: 'avatar' as const },
                  { label: 'Historique', Icon: IconList, active: false },
                  { label: 'Accueil', Icon: IconHome, active: true },
                  { label: 'Séance', Icon: IconDumbbell, active: false },
                  { label: 'Coach', Icon: IconUsers, active: false },
                ] as const
              ).map((tab) => {
                const active = 'active' in tab ? Boolean(tab.active) : false
                return (
                  <div key={tab.label} className="flex flex-col items-center gap-0.5 py-1">
                    {'kind' in tab && tab.kind === 'avatar' ? (
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold"
                        style={{ background: `${brand}22`, color: brand }}
                      >
                        <IconUser size={16} />
                      </span>
                    ) : (
                      <span style={{ color: active ? brand : '#9ca3af' }}>
                        {'Icon' in tab ? <tab.Icon size={22} /> : null}
                      </span>
                    )}
                    <span
                      className="text-[9px] font-bold"
                      style={{ color: active ? brand : '#9ca3af' }}
                    >
                      {tab.label}
                    </span>
                  </div>
                )
              })}
            </nav>
          </div>
          <p className="px-4 pb-3 text-[10px] text-[#6b7280]">
            Si <code>clients.avatar_url</code> est renseigné → pastille photo à la place de IconUser.
          </p>
        </div>
      </div>

      <div id="clients-states" className="scroll-mt-28 grid gap-4 lg:grid-cols-3">
        <Card className="rounded-[var(--radius-lg)] p-5 ring-1 ring-[var(--border)]">
          <p className="text-sm font-extrabold">Vide</p>
          <Muted className="mt-2 text-xs">Picto soft générique + phrase courte.</Muted>
          <div className="mt-4 flex flex-col items-center gap-2 rounded-[var(--radius-md)] bg-[#f3f4f6] py-6 ring-1 ring-black/5">
            <SoftIconHome size={40} />
            <p className="text-xs font-semibold text-[#6b7280]">Rien pour aujourd’hui</p>
          </div>
        </Card>

        <Card className="rounded-[var(--radius-lg)] p-5 ring-1 ring-[var(--border)]">
          <p className="text-sm font-extrabold">Verrouillé</p>
          <Muted className="mt-2 text-xs">Sans grant → showroom. Install refusée.</Muted>
          <div className="mt-4 flex items-center gap-3 rounded-[var(--radius-md)] bg-[#f3f4f6] p-3 ring-1 ring-black/5">
            <SoftIconLock size={30} />
            <div>
              <p className="text-xs font-extrabold text-[#111827]">Accès non ouvert</p>
              <p className="text-[10px] text-[#6b7280]">Choisis une offre ou entre un code</p>
            </div>
          </div>
        </Card>

        <Card className="rounded-[var(--radius-lg)] p-5 ring-1 ring-[var(--border)]">
          <div className="flex items-center gap-2">
            <IconShare size={16} className="text-[var(--brand)]" />
            <p className="text-sm font-extrabold">Install PWA</p>
          </div>
          <Muted className="mt-2 text-xs">Après grant · 2 UX OS.</Muted>
          <div className="mt-4 grid gap-2">
            <div className="rounded-[var(--radius-md)] bg-[#f3f4f6] p-3 ring-1 ring-black/5">
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-[#111827]">
                iPhone · Safari
              </p>
              <p className="mt-1 text-[11px] leading-snug text-[#6b7280]">
                Partager → Sur l’écran d’accueil → Ajouter.
              </p>
            </div>
            <div className="rounded-[var(--radius-md)] bg-[#f3f4f6] p-3 ring-1 ring-black/5">
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-[#111827]">
                Android · Chrome
              </p>
              <p className="mt-1 text-[11px] leading-snug text-[#6b7280]">
                Bouton install via beforeinstallprompt.
              </p>
            </div>
          </div>
        </Card>
      </div>

      <p className="flex items-center gap-2 text-[11px] text-[color:var(--muted)]">
        <IconUsers size={14} />
        Code : <code>clientPortalSoftIcons.tsx</code> · inventaire{' '}
        <code>clientPortalInventory.ts</code>
      </p>
    </div>
  )
}
