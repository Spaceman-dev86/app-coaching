'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

import { createClient } from '../../lib/supabase/client'
import {
  bindThemeUser,
  clearThemeUser,
  readGuestTheme,
  applyTheme,
} from '../../lib/design/theme'

function isClientSurface(path: string) {
  return path === '/c' || path.startsWith('/c/')
}

/** Keeps the coach Black/White preference scoped to the signed-in account. */
export function ThemeAccountSync() {
  const pathname = usePathname()

  useEffect(() => {
    if (isClientSurface(pathname)) return

    const supabase = createClient()
    let cancelled = false

    function sync(userId: string | undefined) {
      if (cancelled) return
      if (isClientSurface(window.location.pathname)) return
      if (userId) {
        bindThemeUser(userId)
        return
      }
      clearThemeUser()
      applyTheme(readGuestTheme())
    }

    void supabase.auth.getSession().then(({ data }) => {
      sync(data.session?.user?.id)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      sync(session?.user?.id)
    })

    return () => {
      cancelled = true
      subscription.unsubscribe()
    }
  }, [pathname])

  return null
}
