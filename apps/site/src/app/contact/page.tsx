import type { Metadata } from 'next'

import WhatsAppQrCard from '../../components/WhatsAppQrCard'
import { Container, SectionHeading } from '../../components/marketing'
import DemoBooking from '../../components/marketing/DemoBooking'
import ContactFormClient from './ContactFormClient'

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Contacte Rémi par e-mail ou WhatsApp, ou demande une démo. Réponse sous 24 h.',
}

type PageProps = {
  searchParams: Promise<{ offer?: string; clients?: string; message?: string }>
}

export default async function ContactPage({ searchParams }: PageProps) {
  const { offer, clients, message } = await searchParams

  return (
    <main className="bg-white">
      <section>
        <Container className="py-10 md:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <SectionHeading
              eyebrow="Contact"
              eyebrowClassName="text-[#341c44]"
              title="Parlons de ton projet"
              titleClassName="text-[#9b6bb8]"
              subtitle="E-mail, WhatsApp, ou une démo dans le calendrier — je te réponds sous 24 h."
              className="[&_p]:mx-auto [&_p]:max-w-xl"
            />
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#9b6bb8]/12 px-4 py-2 text-xs font-extrabold text-[#9b6bb8] ring-1 ring-[#9b6bb8]/25">
              Réponse sous 24 h · jours ouvrés
            </p>
          </div>

          <div className="mx-auto mt-10 grid max-w-5xl gap-6 lg:grid-cols-2 lg:items-stretch">
            <div className="flex flex-col">
              <h2 className="text-lg font-extrabold text-[#9b6bb8]">Écrire par e-mail</h2>
              <p className="mt-1 text-sm text-black/60">Laisse ton message — je te réponds rapidement.</p>
              <div className="mt-4 flex h-full flex-1 flex-col [&_>div]:h-full [&_>div]:flex-1">
                <ContactFormClient
                  offerId={offer}
                  clientCount={clients}
                  defaultMessage={message}
                />
              </div>
            </div>

            <div className="flex flex-col">
              <h2 className="text-lg font-extrabold text-[#9b6bb8]">WhatsApp</h2>
              <p className="mt-1 text-sm text-black/60">Discret, rapide — scanne et écris-moi.</p>
              <div className="mt-4 flex h-full flex-1 flex-col">
                <WhatsAppQrCard message={message} />
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-t border-black/5 bg-[#faf8fc]">
        <Container className="py-12 md:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#9b6bb8] md:text-3xl">
              Demander une démo
            </h2>
            <p className="mt-3 text-sm text-black/65 md:text-base">
              Choisis un jour, puis un créneau. Je reçois la demande et je te confirme.
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-3xl overflow-hidden rounded-[1.5rem] border border-black/10 bg-white shadow-[0_12px_32px_rgba(52,28,68,0.06)]">
            <DemoBooking />
          </div>
        </Container>
      </section>
    </main>
  )
}
