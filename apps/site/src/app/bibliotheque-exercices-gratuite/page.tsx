import type { Metadata } from 'next'

import { appUrl } from '@/lib/urls'
import {
  Button,
  Container,
  ImagePlaceholder,
  SectionHeading,
} from '../../components/marketing'
import CollabIllustrations from '../../components/marketing/CollabIllustrations'
import SpecialtiesVideoSection from '../../components/marketing/SpecialtiesVideoSection'
import { createClient } from '../../lib/supabase/server'

export const metadata: Metadata = {
  title: 'Bibliothèque d’exercices gratuite',
  description:
    'Une bibliothèque d’exercices collaborative pour coachs : spécialités variées, partage entre professionnels, avantages in-app pour rentabiliser ton abonnement.',
}

const GESTES = [
  {
    n: '01',
    title: 'Explore',
    body: 'Parcours des bibliothèques créées par des coachs de toutes spécialités — cover, description, intention claire.',
    chips: [
      { label: 'Nouveaux domaines', icon: 'plus' as const },
      { label: 'Styles uniques', icon: 'arrow' as const },
      { label: 'Techniques fraîches', icon: 'plus' as const },
    ],
  },
  {
    n: '02',
    title: 'Inspire-toi',
    body: 'Récupère ce qui te parle pour composer plus vite pour tes clients, sans tout reconstruire.',
    chips: [
      { label: 'Nouvelles idées', icon: 'plus' as const },
      { label: 'Méthodes pro', icon: 'arrow' as const },
      { label: 'Approches métier', icon: 'plus' as const },
    ],
  },
  {
    n: '03',
    title: 'Contribue & gagne',
    body: 'Partage ta biblio : tu cumules des points Krid quand d’autres s’en servent — et ton abo devient un levier.',
    chips: [
      { label: 'Plus de stockage', icon: 'arrow' as const },
      { label: 'Plus de clients', icon: 'plus' as const },
      { label: 'Crédits abo', icon: 'arrow' as const },
      { label: 'Plus de visibilité', icon: 'arrow' as const },
    ],
  },
]

function ChipIcon({ kind }: { kind: 'plus' | 'arrow' }) {
  if (kind === 'plus') {
    return (
      <svg viewBox="0 0 16 16" width={11} height={11} aria-hidden fill="none" className="shrink-0">
        <path
          d="M8 3.5v9M3.5 8h9"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    )
  }
  return (
    <svg
      viewBox="0 0 16 16"
      width={11}
      height={11}
      aria-hidden
      fill="none"
      className="shrink-0 -rotate-45"
    >
      <path
        d="M3.5 8h9M8.5 4.5L12.5 8 8.5 11.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function MediaSlot({
  kind,
  label,
  className,
  src,
}: {
  kind: 'image' | 'video'
  label: string
  className?: string
  /** URL publique (ex. Supabase). */
  src?: string | null
}) {
  if (src) {
    return (
      <div
        className={[
          'relative overflow-hidden rounded-[1.5rem] bg-[#f0ebf5] ring-1 ring-black/8',
          className ?? '',
        ].join(' ')}
      >
        {kind === 'video' ? (
          <video
            src={src}
            className="absolute inset-0 h-full w-full object-cover object-center"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={label}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={label}
            className="absolute inset-0 h-full w-full object-cover object-center"
            loading="lazy"
          />
        )}
      </div>
    )
  }

  return (
    <div
      className={[
        'relative overflow-hidden rounded-[1.5rem] bg-[#f0ebf5] ring-1 ring-black/8',
        className ?? '',
      ].join(' ')}
    >
      <ImagePlaceholder
        label={
          <span className="grid gap-1">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#9b6bb8]">
              {kind === 'video' ? 'Emplacement vidéo' : 'Emplacement image'}
            </span>
            <span>{label}</span>
          </span>
        }
        className="h-full min-h-[12rem] rounded-none bg-transparent ring-0"
      />
      {kind === 'video' ? (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-[#341c44] shadow-md ring-1 ring-black/10">
            <svg viewBox="0 0 24 24" width={22} height={22} aria-hidden fill="currentColor">
              <path d="M8 5.5v13l11-6.5L8 5.5z" />
            </svg>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default async function BibliothequeExercicesPage() {
  const supabase = await createClient()
  const bucket = supabase.storage.from('home_page')
  const heroVideoUrl = bucket.getPublicUrl('exercice/muscu_4.mp4').data.publicUrl
  const multi1Url = bucket.getPublicUrl('exercice/Multi_1.mp4').data.publicUrl
  const multi2Url = bucket.getPublicUrl('exercice/Multi_2.mp4').data.publicUrl
  const ctaImageUrl = bucket.getPublicUrl('exercice/noir_blanc.jpg').data.publicUrl

  return (
    <main className="bg-white">
      {/* Hero */}
      <section>
        <Container className="py-12 md:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <SectionHeading
                eyebrow="Pour les coachs"
                eyebrowClassName="text-[#341c44]"
                title="Une bibliothèque d’exercices qui grandit avec la communauté"
                titleClassName="text-[#9b6bb8]"
                subtitle="Explore des exercices prêts à l’emploi, inspire-toi de bibliothèques créées par d’autres coachs, et fais fructifier ton propre travail : plus tu partages, plus tu gagnes d’avantages dans l’app."
              />
              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  href={appUrl('/signup?plan=business&mode=signup')}
                  className="bg-gradient-to-r from-[#d6c4e8] to-[#341c44] text-white shadow-[0_8px_24px_rgba(52,28,68,0.22)]"
                >
                  Essai gratuit
                </Button>
                <Button href="/nos-offres" variant="mirror">
                  Rentabiliser mon abonnement
                </Button>
              </div>
            </div>
            <MediaSlot
              kind="video"
              src={heroVideoUrl}
              label="Démonstration exercice — bibliothèque Krid"
              className="min-h-[18rem] lg:min-h-[22rem] [&_video]:object-center"
            />
          </div>
        </Container>
      </section>

      {/* Collab strip */}
      <section className="border-t border-black/5 bg-[#faf8fc]">
        <Container className="py-12 md:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#9b6bb8] md:text-3xl">
              Des coachs qui s’entraident vraiment
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-black/65 md:text-base">
              Plus besoin de tout reconstruire seul. Tu profites de bibliothèques soignées par des
              professionnels, et tu peux à ton tour faire gagner du temps à d’autres — tout en
              cumulant des avantages sur ton compte Krid.
            </p>
          </div>

          <CollabIllustrations />
        </Container>
      </section>

      <SpecialtiesVideoSection videoUrls={[multi1Url, multi2Url]} />

      {/* Trois gestes = parcours + rentabiliser (mix) */}
      <section className="border-t border-black/5 bg-[#faf8fc]">
        <Container className="py-12 md:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#9b6bb8] md:text-3xl">
              Trois gestes simples
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-black/60 md:text-base">
              Explore, inspire-toi, puis partage : les{' '}
              <span className="font-extrabold text-[#9b6bb8]">points Krid</span> transforment ton
              abo en avantages concrets dans l’app.
            </p>
          </div>

          <ol className="mt-12 grid list-none gap-5 p-0 md:grid-cols-3 md:gap-6">
            {GESTES.map((step) => (
              <li
                key={step.n}
                className="geste-card group relative overflow-hidden rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-7"
              >
                <div className="relative">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-r from-[#d6c4e8] to-[#341c44] text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(52,28,68,0.2)]">
                    {step.n}
                  </div>
                  <h3 className="mt-5 text-xl font-extrabold tracking-tight text-[#9b6bb8] md:text-2xl">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-black/60">{step.body}</p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {step.chips.map((chip) => (
                      <span
                        key={chip.label}
                        className="inline-flex items-center gap-1 rounded-full bg-[#f8f6fa] px-2.5 py-1 text-[11px] font-extrabold text-[#9b6bb8] ring-1 ring-black/10"
                      >
                        <ChipIcon kind={chip.icon} />
                        {chip.label}
                      </span>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ol>

          {/* Connecteurs graphiques desktop */}
          <div
            aria-hidden
            className="pointer-events-none mx-auto mt-2 hidden max-w-4xl items-center justify-between px-16 md:flex"
          >
            <span className="geste-arrow h-px flex-1 bg-[#9b6bb8]/35" />
            <span className="mx-3 text-xs font-extrabold text-[#9b6bb8]">→</span>
            <span className="geste-arrow h-px flex-1 bg-[#9b6bb8]/35" />
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="border-t border-black/5 bg-[#faf8fc]">
        <Container className="py-12 md:py-16">
          <div className="rounded-[1.75rem] bg-gradient-to-r from-[#d6c4e8] to-[#341c44] p-6 text-white sm:p-10">
            <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">
                  Rejoins des coachs qui construisent ensemble
                </h2>
                <p className="mt-3 max-w-xl text-sm text-white/85 md:text-base">
                  Lance ton essai : accède à la bibliothèque, prépare ton app client, et sois prêt
                  à partager ta biblio pour transformer ton abonnement en avantage compétitif.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={appUrl('/signup?plan=business&mode=signup')}
                    className="inline-flex h-11 items-center justify-center rounded-full bg-white px-6 text-sm font-extrabold text-[#341c44]"
                  >
                    Démarrer l’essai gratuit
                  </a>
                  <a
                    href="/nos-offres"
                    className="inline-flex h-11 items-center justify-center rounded-full bg-white/10 px-6 text-sm font-extrabold text-white ring-1 ring-white/35 transition hover:bg-white/15"
                  >
                    Voir les offres
                  </a>
                </div>
              </div>
              <MediaSlot
                kind="image"
                src={ctaImageUrl}
                label="Coachs — ambiance collaborative"
                className="min-h-[12rem] ring-white/25"
              />
            </div>
          </div>
        </Container>
      </section>
    </main>
  )
}
