import type { Metadata } from 'next'
import Link from 'next/link'

import { appUrl } from '@/lib/urls'
import {
  Button,
  Container,
  FaqAccordion,
  ImagePlaceholder,
  SectionHeading,
} from '../../components/marketing'
import AppPricingSection from '../../components/marketing/AppPricingSection'
import OfferSimulatorClient from '../../components/marketing/OfferSimulatorClient'
import { createClient } from '../../lib/supabase/server'
import { AMBASSADOR_CONTACT_MESSAGE, contactHref } from '../../lib/whatsapp'

export const metadata: Metadata = {
  title: 'Nos offres',
  description:
    'Offres Krid pour coachs : Starter pour lancer ton app, Business pour automatiser ton studio, Scale pour les stores, Studio pour racheter ton actif.',
}

const faqItems = [
  {
    q: 'Quelle est la différence entre Starter et Business ?',
    a: 'Starter te laisse lancer : app PWA, logo/couleurs, showroom, Stripe, Strava — avec un plafond clients et stockage. Business est le plan phare : marque plus complète, automatisations (relances, messages) et site lié à ton offre, pour faire tourner ton studio sans tout faire à la main.',
  },
  {
    q: 'Est-ce que je peux vendre dès Starter ?',
    a: 'Oui. Showroom + paiements Stripe sont dans Starter. Business ajoute ce qui fait encaisser et relancer en continu.',
  },
  {
    q: 'L’app est-elle installable sur mobile ?',
    a: 'Oui dès Starter via une PWA (icône sur l’écran d’accueil). Les stores Apple / Google arrivent avec Scale (et Studio pour une publication à ton nom + option de rachat).',
  },
  {
    q: 'Strava est-il réservé aux gros plans ?',
    a: 'Non : la sync Strava est prévue dès Starter. On ne bloque pas l’expérience client de base derrière un palier.',
  },
  {
    q: 'C’est quoi Studio ?',
    a: 'Sur devis : isolation, marque totale, et option de racheter l’app pour rester propriétaire de ton actif et de tes données.',
  },
]

function readPublicUrl(data: unknown): string | null {
  return (data as { publicUrl?: string } | null)?.publicUrl ?? null
}

export default async function NosOffresPage() {
  const supabase = await createClient()
  const ambassadorImageUrl = readPublicUrl(
    supabase.storage.from('home_page').getPublicUrl('4-offre/promo.png').data,
  )

  return (
    <main className="bg-white">
      <section>
        <Container className="py-12 md:py-16">
          <OfferSimulatorClient />
        </Container>
      </section>

      <AppPricingSection />

      <section id="ambassadeur" className="scroll-mt-24 border-t border-black/5 bg-[#faf8fc]">
        <Container className="py-12 md:py-16">
          <div className="mx-auto grid max-w-4xl gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div>
              <SectionHeading
                eyebrow="Partenariat"
                eyebrowClassName="text-[#341c44]"
                title="Devenir ambassadeur Krid"
                titleClassName="text-[#9b6bb8]"
                subtitle="Tu croises des coachs chaque semaine ? Deviens le relais Krid dans ton réseau : tu partages une app qui te ressemble, tu aides d’autres pros à structurer leur activité, et tu gagnes une place privilégiée auprès de l’équipe."
              />
              <ul className="mt-6 grid gap-2 text-sm font-semibold text-[#341c44]">
                <li className="flex gap-2">
                  <span className="text-[#9b6bb8]">✓</span> Accès early aux nouveautés produit
                </li>
                <li className="flex gap-2">
                  <span className="text-[#9b6bb8]">✓</span> Accompagnement direct avec Rémi
                </li>
                <li className="flex gap-2">
                  <span className="text-[#9b6bb8]">✓</span> Conditions partenaires sur ton abo
                </li>
              </ul>
              <div className="mt-8">
                <Link
                  href={contactHref({ message: AMBASSADOR_CONTACT_MESSAGE })}
                  className="inline-flex h-11 items-center justify-center rounded-full bg-gradient-to-r from-[#d6c4e8] to-[#341c44] px-6 text-sm font-extrabold text-white shadow-[0_8px_24px_rgba(52,28,68,0.22)] transition hover:opacity-95"
                >
                  Je veux devenir ambassadeur
                </Link>
              </div>
            </div>
            {ambassadorImageUrl ? (
              <div className="overflow-hidden rounded-[1.5rem] bg-white ring-1 ring-black/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ambassadorImageUrl}
                  alt="Devenir ambassadeur Krid"
                  className="h-full min-h-[16rem] w-full object-cover"
                />
              </div>
            ) : (
              <ImagePlaceholder
                label="Image placeholder · ambassadeur / communauté coachs"
                className="min-h-[16rem]"
              />
            )}
          </div>
        </Container>
      </section>

      <section>
        <Container className="py-12 md:py-16">
          <SectionHeading
            eyebrow="FAQ"
            eyebrowClassName="text-[#341c44]"
            title="Questions fréquentes"
            titleClassName="text-[#9b6bb8]"
            subtitle="Réponses rapides, orientées résultat, pour passer à l'action."
          />

          <div className="mt-6">
            <FaqAccordion items={faqItems} />
          </div>

          <div className="mt-8">
            <Button
              href={appUrl('/signup?plan=business&mode=signup')}
              className="bg-gradient-to-r from-[#d6c4e8] to-[#341c44] text-white shadow-[0_8px_24px_rgba(52,28,68,0.22)] transition hover:opacity-95 focus:ring-[#341c44]"
            >
              Essai gratuit
            </Button>
          </div>
        </Container>
      </section>
    </main>
  )
}
