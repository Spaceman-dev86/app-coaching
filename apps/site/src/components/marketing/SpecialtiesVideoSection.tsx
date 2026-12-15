'use client'

import SequencedBackgroundVideo from './SequencedBackgroundVideo'

const SPECIALTIES = [
  'Force & musculation',
  'Running',
  'Cross-training',
  'Mobilité',
  'Préparation physique',
  'Senior & reprise',
  'Hyrox / conditioning',
  'Nutrition liée à l’entraînement',
]

export default function SpecialtiesVideoSection({
  videoUrls,
}: {
  videoUrls: [string, string]
}) {
  return (
    <section className="relative isolate min-h-[36rem] overflow-hidden border-t border-black/5 md:min-h-[32rem]">
      <SequencedBackgroundVideo
        sources={videoUrls}
        label="Démos multi-spécialités — bibliothèque Krid"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-[1] hidden w-[72%] md:block"
        style={{
          background:
            'linear-gradient(to right, rgba(246,242,248,0.94) 0%, rgba(246,242,248,0.82) 36%, rgba(246,242,248,0.28) 70%, rgba(246,242,248,0) 100%)',
          WebkitBackdropFilter: 'blur(32px)',
          backdropFilter: 'blur(32px)',
          WebkitMaskImage:
            'linear-gradient(to right, #000 0%, #000 30%, rgba(0,0,0,0.45) 68%, transparent 100%)',
          maskImage:
            'linear-gradient(to right, #000 0%, #000 30%, rgba(0,0,0,0.45) 68%, transparent 100%)',
        }}
      />

      <div className="relative z-10 flex flex-col md:grid md:min-h-[32rem] md:grid-cols-2 md:items-center">
        <div aria-hidden className="h-52 shrink-0 md:hidden" />
        <div className="relative w-full px-6 py-10 sm:px-8 md:px-12 md:py-16 lg:px-16">
          <div
            aria-hidden
            className="absolute inset-0 md:hidden"
            style={{
              background:
                'linear-gradient(to top, rgba(246,242,248,0.94) 0%, rgba(246,242,248,0.7) 48%, rgba(246,242,248,0.08) 100%)',
              WebkitBackdropFilter: 'blur(28px)',
              backdropFilter: 'blur(28px)',
              WebkitMaskImage: 'linear-gradient(to top, #000 0%, #000 42%, transparent 100%)',
              maskImage: 'linear-gradient(to top, #000 0%, #000 42%, transparent 100%)',
            }}
          />
          <div className="relative">
          <div className="max-w-xl">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#9b6bb8] md:text-3xl">
              Toutes les spécialités ont leur place
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#341c44]/80 md:text-base">
              Musculation, running, mobilité, conditioning, reprise… Chaque coach apporte sa
              couleur. Tu trouves une biblio alignée avec ton style — et tu partages la tienne pour
              ceux qui te ressemblent.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#341c44]/70 md:text-base">
              La communauté enrichit le catalogue en continu : plus de domaines, plus d’approches,
              sans que tu aies à tout reconstruire seul.
            </p>

            <ul className="mt-8 flex flex-wrap gap-2.5">
              {SPECIALTIES.map((s) => (
                <li
                  key={s}
                  className="rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#9b6bb8] ring-1 ring-black/10"
                >
                  {s}
                </li>
              ))}
            </ul>
          </div>
          </div>
        </div>
      </div>
    </section>
  )
}
