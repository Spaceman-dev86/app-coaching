import { redirect } from 'next/navigation'
import type { ReactNode } from 'react'

import { canAccessCoachApp } from '@/src/lib/auth/roles'
import { coachHasEarlyAccess } from '@/src/lib/coach/earlyAccess'
import { loadCoachShellContext } from '@/src/lib/coach/loadCoachShellContext'
import { createClient } from '@/src/lib/supabase/server'

import { CoachAppShell } from './CoachAppShell'

/** Zone floutée, non cliquable, avec le message d’attente. */
export function ComingSoonPanel() {
  return (
    <div className="relative mx-auto min-h-[32rem] w-full max-w-5xl overflow-hidden px-3 py-5 md:px-6 md:py-8">
      <div className="pointer-events-none select-none blur-md" aria-hidden>
        <div className="h-8 w-56 rounded-lg bg-[var(--surface)]" />
        <div className="mt-3 h-4 w-80 max-w-full rounded bg-[var(--surface)]" />
        <div className="mt-8 grid gap-3">
          {['a', 'b', 'c', 'd'].map((key) => (
            <div
              key={key}
              className="h-24 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] shadow-da-sm"
            />
          ))}
        </div>
      </div>
      <div className="absolute inset-0 grid place-items-center">
        <p className="rounded-full bg-[var(--surface)] px-5 py-2.5 text-sm font-extrabold text-[color:var(--fg)] shadow-da-md ring-1 ring-[var(--border)]">
          Bientôt disponible
        </p>
      </div>
    </div>
  )
}

/** Laisse passer le compte anticipé. Les autres voient le shell coach + la zone floutée. */
export async function CoachComingSoonGate({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (!canAccessCoachApp(profile?.role)) redirect('/login')
  if (coachHasEarlyAccess(user.email)) return children

  const shell = await loadCoachShellContext(user.id)
  return (
    <CoachAppShell
      appName={shell.branding?.app_name}
      trialLabel={shell.trialLabel}
      title={title}
      savUnread={shell.savUnread}
      chatUnread={shell.chatUnread}
      notifUnread={shell.notifUnread}
      notifHref={shell.notifHref}
    >
      <ComingSoonPanel />
    </CoachAppShell>
  )
}
