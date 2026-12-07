import { CoachAppShell } from '@/src/components/coach/CoachAppShell'
import { requireCoachAppUser } from '@/src/lib/auth/requireCoachAppUser'
import { loadCoachShellContext } from '@/src/lib/coach/loadCoachShellContext'

export const dynamic = 'force-dynamic'

/** Layout partagé /settings/* — sidebar reste montée entre onglets. */
export default async function SettingsSectionLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { userId } = await requireCoachAppUser()
  const shell = await loadCoachShellContext(userId)

  return (
    <CoachAppShell
      appName={shell.branding?.app_name}
      trialLabel={shell.trialLabel}
      title="Paramètres"
      savUnread={shell.savUnread}
      chatUnread={shell.chatUnread}
      notifUnread={shell.notifUnread}
      notifHref={shell.notifHref}
    >
      {children}
    </CoachAppShell>
  )
}
