'use client'

import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'

function IconClock() {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4.5l3 1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconChart() {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M5 19V10M12 19V5M19 19v-7" strokeLinecap="round" />
    </svg>
  )
}

function IconApp() {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="7" y="3.5" width="10" height="17" rx="2.5" />
      <path d="M10 17.5h4" strokeLinecap="round" />
    </svg>
  )
}

function IconLibrary() {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M5 5.5h5.5a3 3 0 0 1 3 3V19a2.5 2.5 0 0 0-2.5-2.5H5V5.5Z" strokeLinejoin="round" />
      <path d="M19 5.5h-5.5a3 3 0 0 0-3 3V19a2.5 2.5 0 0 1 2.5-2.5H19V5.5Z" strokeLinejoin="round" />
    </svg>
  )
}

function SoftCard({
  icon,
  title,
  body,
  href,
  cta,
  featured,
  delay = 0,
}: {
  icon?: ReactNode
  title: string
  body: string
  href?: string
  cta?: string
  featured?: boolean
  delay?: number
}) {
  const style = { animationDelay: `${delay}ms` } as CSSProperties

  const content = (
    <>
      <div className="profil-soft-card-shine pointer-events-none absolute inset-0 rounded-[1.5rem]" aria-hidden />
      {featured ? (
        <div className="relative mx-auto max-w-2xl text-center">
          <h3 className="text-base font-extrabold tracking-tight text-[#9b6bb8] md:text-lg">{title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-black/60 md:text-[15px]">{body}</p>
        </div>
      ) : (
        <div className="relative flex gap-4">
          {icon ? (
            <span className="profil-soft-card-icon inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#d6c4e8] to-[#9b6bb8] text-white shadow-[0_8px_20px_rgba(155,107,184,0.28)]">
              {icon}
            </span>
          ) : null}
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-extrabold tracking-tight text-[#9b6bb8]">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-black/60">{body}</p>
            {href && cta ? (
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-extrabold text-[#9b6bb8] transition-all duration-300 group-hover:gap-2">
                {cta}
                <span aria-hidden>→</span>
              </span>
            ) : null}
          </div>
        </div>
      )}
    </>
  )

  const className =
    'profil-soft-card group relative block overflow-hidden rounded-[1.5rem] border border-[#9b6bb8]/25 bg-[#9b6bb8]/8 p-5 sm:p-6'

  if (href) {
    return (
      <Link href={href} className={className} style={style}>
        {content}
      </Link>
    )
  }

  return (
    <article className={className} style={style}>
      {content}
    </article>
  )
}

export default function ProfilClosingCards() {
  return (
    <div className="grid gap-4">
      <SoftCard
        featured
        delay={0}
        title="Tu postes. Krid tracke. Tu ajustes."
        body="Pas de publicité magique : un suivi clair pour savoir quels posts amènent de vrais prospects."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <SoftCard
          delay={80}
          icon={<IconClock />}
          title="Je n’ai pas le temps de « faire du marketing »"
          body="Tu postes comme d’habitude. Krid suit le lien et capture l’intérêt pendant que tu coaches."
        />
        <SoftCard
          delay={140}
          icon={<IconChart />}
          title="Je ne sais pas quoi mesurer"
          body="Trois compteurs suffisent : clics, personnes intéressées, inscriptions. Un lien par réseau."
        />
        <SoftCard
          delay={200}
          icon={<IconApp />}
          title="App personnalisée"
          body="Après la conversion : tes clients s’entraînent dans ton app."
          href="/mon-app"
          cta="Découvrir Mon app"
        />
        <SoftCard
          delay={260}
          icon={<IconLibrary />}
          title="Bibliothèque d’exercices"
          body="Tu livres plus vite → tu vends plus sereinement."
          href="/bibliotheque-exercices-gratuite"
          cta="Voir la bibliothèque"
        />
      </div>
    </div>
  )
}
