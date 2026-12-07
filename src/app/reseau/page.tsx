import { redirect } from 'next/navigation'

import { CoachAppShell } from '@/src/components/coach/CoachAppShell'
import { Eyebrow, Muted, PageTitle } from '@/src/components/ui'
import { canAccessCoachApp } from '@/src/lib/auth/roles'
import { loadCoachShellContext } from '@/src/lib/coach/loadCoachShellContext'
import { createClient } from '@/src/lib/supabase/server'

export const dynamic = 'force-dynamic'

const DECIDED = [
  {
    title: 'Unité',
    body: 'Packs / bibliothèques d’exercices (sélection depuis Ma biblio) + titre, description, photo de couverture.',
  },
  {
    title: 'Publication',
    body: 'Standard V2.0 : min 20 exos (max 150), description ≥ 40 car., ≥ 60 % médias (bloquant), couverture recommandée (downrank si absente).',
  },
  {
    title: 'Récupération',
    body: 'Deep-copy dans Ma biblio · 1 crédit points / coach / pack · attribution auteur · retrait feed ≠ effacement des copies.',
  },
  {
    title: 'Points Krid',
    body: 'Bonus publish + points sur téléchargements · avantages statut / crédits produit / perks · ≠ argent.',
  },
  {
    title: 'Soft réciprocité',
    body: 'Récupérer dès le jour 1 OK · publier pour apparaître comme contributeur.',
  },
] as const

export default async function ReseauPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (!canAccessCoachApp(profile?.role)) redirect('/login')

  const shell = await loadCoachShellContext(user.id)

  return (
    <CoachAppShell
      appName={shell.branding?.app_name}
      trialLabel={shell.trialLabel}
      title="Réseau"
      savUnread={shell.savUnread}
      chatUnread={shell.chatUnread}
      notifUnread={shell.notifUnread}
      notifHref={shell.notifHref}
    >
      <main className="mx-auto w-full min-w-0 max-w-3xl px-3 py-5 md:px-6 md:py-8">
        <Eyebrow>Coach · V2</Eyebrow>
        <PageTitle className="mt-2 text-2xl md:text-3xl">Réseau</PageTitle>
        <Muted className="mt-2 max-w-2xl text-[13px] md:text-sm">
          Espace de bibliothèques partagées entre coachs —{' '}
          <strong className="text-[color:var(--fg)]">produit à venir</strong>. Spec figée dans le
          CDC.
        </Muted>

        <ol className="mt-8 grid list-none gap-3 p-0">
          {DECIDED.map((item, i) => (
            <li
              key={item.title}
              className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-da-sm md:p-5"
            >
              <p className="text-[11px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
                {String(i + 1).padStart(2, '0')} · {item.title}
              </p>
              <p className="mt-2 text-[13px] leading-snug text-[color:var(--fg)]">{item.body}</p>
            </li>
          ))}
        </ol>

        <p className="mt-6 text-[13px] text-[color:var(--muted)]">
          Spec :{' '}
          <code className="rounded bg-[var(--page-bg)] px-1.5 py-0.5 text-[12px]">
            docs/CDC-reseau-bibliotheques.md
          </code>
          {' · '}
          Com marketing : page site Bibliothèque d’exercices gratuite.
        </p>
      </main>
    </CoachAppShell>
  )
}
