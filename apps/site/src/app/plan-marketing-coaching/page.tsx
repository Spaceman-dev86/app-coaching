import type { Metadata } from 'next'
import Link from 'next/link'

import { appUrl } from '@/lib/urls'
import {
  Button,
  Card,
  Container,
  SectionHeading,
} from '../../components/marketing'
import LinkStatsMock from '../../components/marketing/LinkStatsMock'
import MediaSlot from '../../components/marketing/MediaSlot'
import ProfilClosingCards from '../../components/marketing/ProfilClosingCards'
import ProfilePublicIllustration from '../../components/marketing/ProfilePublicIllustration'
import ShowroomPhoneMock from '../../components/marketing/ShowroomPhoneMock'
import { createClient } from '../../lib/supabase/server'

export const metadata: Metadata = {
  title: 'Profil public coach',
  description:
    'Une page publique à ton image pour te faire connaître, un site qui met en avant ton activité, et des liens trackés pour voir ce qui convertit.',
}

export default async function PlanMarketingCoachingPage() {
  const supabase = await createClient()
  const bucket = supabase.storage.from('home_page')
  const ctaImageUrl = bucket.getPublicUrl('exercice/noir_blanc.jpg').data.publicUrl
  const siteImageUrl = bucket.getPublicUrl('marketing/site.jpg').data.publicUrl

  return (
    <main className="bg-white">
      {/* 1 — Hero */}
      <section>
        <Container className="py-12 md:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-8 xl:gap-12">
            <div className="max-w-xl">
              <SectionHeading
                eyebrow="Visibilité coach"
                eyebrowClassName="text-[#341c44]"
                title="Ta page publique, prête à partager"
                titleClassName="text-[#9b6bb8]"
                subtitle="Photo, pitch, offres : une page à ton image pour te faire connaître auprès de ta communauté."
              />
              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  href={appUrl('/signup?plan=business&mode=signup')}
                  className="bg-gradient-to-r from-[#d6c4e8] to-[#341c44] text-white shadow-[0_8px_24px_rgba(52,28,68,0.22)]"
                >
                  Créer mon profil public
                </Button>
                <Button href="/contact" variant="mirror">
                  Demander une démo
                </Button>
              </div>
              <p className="mt-5 max-w-md text-xs font-semibold text-black/45">
                Tu partages un lien. Ils découvrent ton univers. Tu vois ce qui convertit.
              </p>
            </div>

            <div className="relative mx-auto flex w-full max-w-[22rem] flex-col items-center lg:max-w-none lg:flex-row lg:items-end lg:justify-center lg:gap-0">
              <div className="relative z-[1] w-[min(100%,17.5rem)] shrink-0 sm:w-[18.5rem] lg:w-[19rem]">
                <ShowroomPhoneMock screen="identity" className="max-w-none drop-shadow-[0_24px_48px_rgba(52,28,68,0.18)]" />
              </div>
              <div className="relative z-[2] -mt-6 w-full max-w-[17rem] lg:-ml-10 lg:mt-0 lg:mb-8 lg:w-[15.5rem]">
                <LinkStatsMock className="shadow-[0_16px_40px_rgba(52,28,68,0.14)]" />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2 — Profil public */}
      <section className="border-t border-black/5 bg-[#faf8fc]">
        <Container className="py-12 md:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#341c44]">
                Profil public
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#9b6bb8] md:text-3xl">
                Une page à ton image — pas une liste de liens froids
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-black/65 md:text-base">
                Identité, pitch, formules, bouton d’intérêt : le prospect entre dans ton univers.
                C’est ta page à partager en un lien.
              </p>
              <ul className="mt-6 grid gap-2 text-sm font-semibold text-[#341c44]">
                <li className="flex gap-2">
                  <span className="text-[#9b6bb8]">✓</span> Identité + couverture soignées
                </li>
                <li className="flex gap-2">
                  <span className="text-[#9b6bb8]">✓</span> Tes formules visibles en un coup d’œil
                </li>
                <li className="flex gap-2">
                  <span className="text-[#9b6bb8]">✓</span> Un lien à partager partout
                </li>
              </ul>
            </div>
            <div className="flex items-center justify-center">
              <ProfilePublicIllustration />
            </div>
          </div>
        </Container>
      </section>

      {/* 3 — Site inclus : activité + crédibilité */}
      <section>
        <Container className="py-12 md:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div className="order-2 flex justify-center lg:order-1">
              <div className="w-full max-w-[17.5rem] overflow-hidden rounded-[1.75rem] bg-[#f0ebf5] shadow-[0_16px_40px_rgba(52,28,68,0.14)] ring-1 ring-black/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={siteImageUrl}
                  alt="Site coach — vitrine d’activité"
                  className="h-auto w-full"
                />
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#341c44]">
                Site & crédibilité
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#9b6bb8] md:text-3xl">
                Un site qui met en avant ton activité
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-black/65 md:text-base">
                Ton profil, ton univers, ta façon de coacher — visibles en ligne. Les prospects te
                prennent au sérieux.
              </p>
              <ul className="mt-6 grid gap-2 text-sm font-semibold text-[#341c44]">
                <li className="flex gap-2">
                  <span className="text-[#9b6bb8]">✓</span> Vitrine de ton activité
                </li>
                <li className="flex gap-2">
                  <span className="text-[#9b6bb8]">✓</span> Profil & expertise mis en avant
                </li>
                <li className="flex gap-2">
                  <span className="text-[#9b6bb8]">✓</span> Crédibilité de coach pro
                </li>
              </ul>
              <p className="mt-5 text-sm font-semibold text-black/55">
                Tu ne partages pas seulement un lien : tu affirms qui tu es en tant que coach.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* 4 — Stats & liens trackés */}
      <section className="border-t border-black/5 bg-[#faf8fc]">
        <Container className="py-12 md:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#341c44]">
                Mesurer & ajuster
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#9b6bb8] md:text-3xl">
                Tu vois qui vient — et d’où
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-black/65 md:text-base">
                Un lien par réseau. Tu suis les clics et les personnes intéressées — puis tu
                renforces le discours qui convertit.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {[
                  { k: 'Clics', v: 'Qui arrive' },
                  { k: 'Intéressés', v: 'Qui laisse ses coordonnées' },
                  { k: 'Inscrits', v: 'Qui passe à l’offre' },
                ].map((m) => (
                  <Card key={m.k} className="p-4">
                    <p className="text-sm font-extrabold text-[#341c44]">{m.k}</p>
                    <p className="mt-1 text-xs text-black/55">{m.v}</p>
                  </Card>
                ))}
              </div>
              <ul className="mt-6 grid gap-2 text-sm font-semibold text-[#341c44]">
                <li className="flex gap-2">
                  <span className="text-[#9b6bb8]">→</span> Tu renforces le message qui marche
                </li>
                <li className="flex gap-2">
                  <span className="text-[#9b6bb8]">→</span> Tu priorises le réseau qui amène des leads
                </li>
              </ul>
            </div>
            <div>
              <LinkStatsMock />
            </div>
          </div>
        </Container>
      </section>

      {/* Cards de fin — icônes + hover */}
      <section className="bg-white">
        <Container className="py-10 md:py-14">
          <ProfilClosingCards />
        </Container>
      </section>

      {/* 6 — CTA */}
      <section className="bg-white">
        <Container className="py-12 md:py-16">
          <div className="rounded-[1.75rem] bg-gradient-to-r from-[#d6c4e8] to-[#341c44] p-6 text-white sm:p-10">
            <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">
                  Lance ton profil public
                </h2>
                <p className="mt-3 max-w-xl text-sm text-white/85 md:text-base">
                  Partage-le dès demain à ta communauté.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={appUrl('/signup?plan=business&mode=signup')}
                    className="inline-flex h-11 items-center justify-center rounded-full bg-white px-6 text-sm font-extrabold text-[#341c44]"
                  >
                    Essai gratuit
                  </a>
                  <Link
                    href="/contact"
                    className="inline-flex h-11 items-center justify-center rounded-full bg-white/10 px-6 text-sm font-extrabold text-white ring-1 ring-white/35 transition hover:bg-white/15"
                  >
                    Demander une démo
                  </Link>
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
