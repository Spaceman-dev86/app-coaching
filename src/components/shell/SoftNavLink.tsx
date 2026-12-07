'use client'

import Link from 'next/link'
import type { ComponentProps, MouseEvent, ReactNode } from 'react'

import { useSoftHubNav } from '@/src/components/shell/useSoftHubNav'

type Props = {
  href: string
  children: ReactNode
  className?: string
  prefetch?: boolean
  replace?: boolean
  'aria-label'?: string
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void
} & Omit<ComponentProps<typeof Link>, 'href' | 'onClick' | 'prefetch' | 'replace'>

/** Link soft-hub : barre top + transition (contenu précédent). */
export function SoftNavLink({
  href,
  children,
  className,
  prefetch = true,
  replace = false,
  onClick,
  ...rest
}: Props) {
  const { go } = useSoftHubNav()

  return (
    <Link
      href={href}
      prefetch={prefetch}
      className={className}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        e.preventDefault()
        go(href, replace ? 'replace' : 'push')
      }}
      {...rest}
    >
      {children}
    </Link>
  )
}
