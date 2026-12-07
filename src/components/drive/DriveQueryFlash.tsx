'use client'

import { useMemo } from 'react'
import { useSearchParams } from 'next/navigation'

import { EphemeralFlash, type FlashItem } from '@/src/components/ui'

/** Flash query Drive (`?error=` / `?ok=recovered`) — canal éphémère, pas sticky DaBanner. */
export function DriveQueryFlash() {
  const sp = useSearchParams()
  const items = useMemo(() => {
    const list: FlashItem[] = []
    const err = sp.get('error')
    if (err) list.push({ id: 'error', tone: 'danger', message: err })
    if (sp.get('ok') === 'recovered') {
      const name = sp.get('name')?.trim()
      list.push({
        id: 'recovered',
        tone: 'success',
        message: name
          ? `Document récupéré : ${name}. Il est à la racine du Drive.`
          : 'Document récupéré depuis Documentation. Il est à la racine du Drive.',
      })
    }
    return list
  }, [sp])

  return <EphemeralFlash items={items} />
}
