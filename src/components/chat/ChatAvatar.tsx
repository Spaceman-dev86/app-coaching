'use client'

import type { ReactNode } from 'react'

import { initialsFromName } from '@/src/lib/chat/chat'

/**
 * Avatar fil chat — photo **uniquement** dans la pastille 40×40.
 * Pas de next/image `fill` (position absolute → fuyait sur tout le panneau).
 */
export function ChatAvatar({
  title,
  avatarUrl,
  fallback,
}: {
  title: string
  avatarUrl?: string | null
  fallback?: ReactNode
}) {
  if (avatarUrl) {
    return (
      <span className="coach-chat__avatar coach-chat__avatar--photo" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={avatarUrl} alt="" className="h-full w-full object-cover" draggable={false} />
      </span>
    )
  }
  return (
    <span className="coach-chat__avatar" aria-hidden>
      {fallback ?? initialsFromName(title)}
    </span>
  )
}
