import type { Metadata } from 'next'

import { appUrl } from '@/lib/urls'
import { Card, Container, ImagePlaceholder, SectionHeading } from '../../components/marketing'

export const metadata: Metadata = {
  title: 'Liens trackés',
  robots: { index: false, follow: false },
}

const articles = [
  {
    title: 'Pourquoi créer une app de coaching',
    desc: 'Passe de coach “Excel + WhatsApp” à une expérience client premium.',
  },
  {
    title: 'Comment vendre ses programmes',
    desc: 'Showroom, paiements, et une offre claire pour convertir.',
  },
  {
    title: 'Comment fidéliser tes clients',
    desc: 'Automatisations, gamification, et une app qu’ils gardent sur le téléphone.',
  },
]

export default function LiensTrackesPage() {
  return (
    <main className="bg-white">
      <section>
        <Container className="py-12 md:py-16">
          <SectionHeading
            eyebrow="Conseils"
            eyebrowClassName="text-[#341c44]"
            title="Conseils business pour coachs"
            titleClassName="text-[#9b6bb8]"
            subtitle="Du contenu clair, orienté conversion, pour vendre plus et mieux avec une expérience premium."
          />

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {articles.map((a) => (
              <Card key={a.title} className="overflow-hidden">
                <div className="p-4">
                  <ImagePlaceholder label="Image placeholder · article" className="h-40" />
                </div>
                <div className="px-5 pb-5">
                  <div className="text-sm font-extrabold text-[#341c44]">{a.title}</div>
                  <div className="mt-2 text-sm text-black/70">{a.desc}</div>
                  <div className="mt-4">
                    <a
                      href={appUrl('/signup?plan=business&mode=signup')}
                      className="inline-flex h-11 w-full items-center justify-center rounded-full bg-white px-6 text-sm font-extrabold ring-1 ring-[#d6c4e8] transition hover:bg-[#f8f6fa] hover:ring-[#9b6bb8]/40 focus:outline-none focus:ring-2 focus:ring-[#9b6bb8] focus:ring-offset-2"
                    >
                      <span className="bg-gradient-to-r from-[#9b6bb8] to-[#341c44] bg-clip-text text-transparent">
                        Essai gratuit
                      </span>
                    </a>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </Container>
      </section>
    </main>
  )
}
