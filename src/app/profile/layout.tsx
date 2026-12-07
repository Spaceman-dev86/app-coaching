import { redirect } from 'next/navigation'

import { BrandingLiveSync } from '@/src/components/client-portal/BrandingLiveSync'
import { CoachAppShell } from '@/src/components/coach/CoachAppShell'
import { canAccessCoachApp } from '@/src/lib/auth/roles'
import { loadCoachShellContext } from '@/src/lib/coach/loadCoachShellContext'
import { createClient } from '@/src/lib/supabase/server'

export const dynamic = 'force-dynamic'

/**
 * Layout partagé /profile/* — sidebar + subnav restent montés (comme /clients).
 */
export default async function ProfileSectionLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (!canAccessCoachApp(profile?.role)) redirect('/login')

  const shell = await loadCoachShellContext(user.id)
  const brandingSlug = shell.branding?.slug?.trim() || null
  const brandingUpdatedAt =
    (shell.branding as { updated_at?: string | null } | null)?.updated_at?.trim() || null

  return (
    <CoachAppShell
      appName={shell.branding?.app_name}
      trialLabel={shell.trialLabel}
      title="Profil public"
      savUnread={shell.savUnread}
      chatUnread={shell.chatUnread}
      notifUnread={shell.notifUnread}
      notifHref={shell.notifHref}
    >
      {brandingSlug ? (
        <BrandingLiveSync slug={brandingSlug} initialUpdatedAt={brandingUpdatedAt} />
      ) : null}
      {children}
    </CoachAppShell>
  )
}
