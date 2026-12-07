'use client'

import { useState, type ReactNode } from 'react'

import { CatalogLiveSearch } from '@/src/components/admin/CatalogLiveSearch'

type SearchProps = React.ComponentProps<typeof CatalogLiveSearch>

type Props = {
  searchProps: SearchProps
  children: ReactNode
}

/** Recherche live + zone résultats avec feedback pending (opacity) pendant le RSC. */
export function CatalogSearchPending({ searchProps, children }: Props) {
  const [pending, setPending] = useState(false)
  return (
    <>
      <CatalogLiveSearch {...searchProps} onPendingChange={setPending} />
      <div
        className={`transition-opacity duration-150 ${pending ? 'pointer-events-none opacity-60' : 'opacity-100'}`}
        aria-busy={pending || undefined}
      >
        {children}
      </div>
    </>
  )
}
