import Link from 'next/link'

import { BlockedState } from '@/src/components/ui'

type Props = {
  quotaGo?: string | null
  plan?: string | null
}

/** Rappel quand Récupérer échoue faute d’espace Drive (quota plan). */
export function DocQuotaFullBanner({ quotaGo, plan }: Props) {
  const go = quotaGo || '?'
  const tier = plan || 'ton offre'
  return (
    <BlockedState
      className="mt-4"
      title="Quota atteint"
      description={
        <>
          Ton plan <span className="capitalize">{tier}</span> autorise {go} Go. Archive des fichiers ou
          passe à une offre supérieure pour récupérer ce document.
        </>
      }
      action={
        <Link
          href="/settings/storage"
          className="text-sm font-semibold text-[color:var(--brand)] underline underline-offset-2"
        >
          Voir mon stockage →
        </Link>
      }
    />
  )
}
