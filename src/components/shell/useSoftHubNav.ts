'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useTransition } from 'react'

import { useOptionalShellNav } from '@/src/components/shell/ShellNavContext'

/**
 * Nav soft des hubs / sous-nav :
 * - barre top shell (`beginNav` → ShellNavProgress)
 * - contenu précédent reste (useTransition, pas de loading.tsx segment)
 * - chrome : `pending` → opacity-70
 */
export function useSoftHubNav() {
  const router = useRouter()
  const shellNav = useOptionalShellNav()
  const [pending, startTransition] = useTransition()

  const go = useCallback(
    (href: string, mode: 'push' | 'replace' = 'push') => {
      shellNav?.beginNav(href)
      startTransition(() => {
        if (mode === 'replace') router.replace(href)
        else router.push(href)
      })
    },
    [router, shellNav],
  )

  return { pending, go }
}
