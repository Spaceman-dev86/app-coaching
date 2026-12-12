import Link from 'next/link'
import type { ReactNode } from 'react'

import { SoftIconLock } from '@/src/components/design/clientPortalSoftIcons'
import {
  clientPortalModuleLabel,
  clientPortalModuleSoftIcon,
} from '@/src/lib/design/clientPortalModuleSoftIcon'

const FALLBACK_COVER =
  'linear-gradient(145deg, #1e1b4b 0%, #4c1d95 40%, #0ea5e9 100%)'

export function ClientPortalModulePills({ modules }: { modules: string[] }) {
  if (!modules.length) return null
  return (
    <div className="flex flex-wrap gap-2">
      {modules.map((mid) => {
        const ModIcon = clientPortalModuleSoftIcon(mid)
        return (
          <span
            key={mid}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] py-1 pl-1 pr-2.5 text-[10px] font-bold text-[color:var(--fg)] ring-1 ring-[var(--border)]"
          >
            <ModIcon size={18} />
            {clientPortalModuleLabel(mid)}
          </span>
        )
      })}
    </div>
  )
}

export function ClientPortalPrestaCard({
  name,
  photoUrl,
  modules = [],
  locked = false,
  href,
  priceLabel,
  meta,
  ctaLabel,
  primaryColor,
  brandFg = '#fff',
  footer,
  children,
}: {
  name: string
  photoUrl?: string | null
  modules?: string[]
  locked?: boolean
  href?: string
  priceLabel?: string | null
  meta?: ReactNode
  ctaLabel?: string
  primaryColor: string
  brandFg?: string
  /** Zone sous les pills (ex. paiements). */
  footer?: ReactNode
  children?: ReactNode
}) {
  const coverStyle = photoUrl
    ? undefined
    : ({ background: FALLBACK_COVER } as const)

  const body = (
    <>
      <div className="relative h-28 w-full overflow-hidden" style={coverStyle}>
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
        <div className="absolute bottom-2 left-2 right-2 flex items-end justify-between gap-2">
          <p className="text-sm font-extrabold text-white drop-shadow">{name}</p>
          {locked ? <SoftIconLock size={26} /> : null}
        </div>
      </div>
      <div className="p-3">
        <ClientPortalModulePills modules={modules} />
        {meta ? <div className="mt-2 text-xs text-[color:var(--muted)]">{meta}</div> : null}
        {children}
        {(priceLabel || ctaLabel) && (
          <div className="mt-3 flex items-center justify-between gap-2">
            {priceLabel ? (
              <p className="text-xs font-semibold text-[color:var(--muted)]">{priceLabel}</p>
            ) : (
              <span />
            )}
            {ctaLabel ? (
              <span
                className="rounded-full px-2.5 py-1 text-[10px] font-extrabold"
                style={
                  locked
                    ? { background: 'rgba(244,63,94,0.12)', color: '#e11d48' }
                    : { background: primaryColor, color: brandFg }
                }
              >
                {ctaLabel}
              </span>
            ) : null}
          </div>
        )}
        {footer}
      </div>
    </>
  )

  const shellClass =
    'overflow-hidden rounded-[var(--radius-lg)] bg-[var(--surface)] shadow-da-md ring-1 ring-[var(--border)]'

  if (href) {
    return (
      <Link href={href} className={`block ${shellClass}`}>
        {body}
      </Link>
    )
  }

  return <div className={shellClass}>{body}</div>
}
