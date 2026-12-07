'use client'

import Container from './Container'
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
    <section className="relative isolate min-h-[28rem] overflow-hidden border-t border-black/5 md:min-h-[32rem]">
      <SequencedBackgroundVideo
        sources={videoUrls}
        label="Démos multi-spécialités — bibliothèque Krid"
      />
      <div className="absolute inset-0 bg-black/35" aria-hidden />

      <Container className="relative z-10 flex min-h-[28rem] items-center py-14 md:min-h-[32rem] md:py-20">
        <div className="max-w-xl">
          <h2 className="text-2xl font-extrabold tracking-tight text-[#9b6bb8] md:text-3xl [text-shadow:0_1px_0_rgba(255,255,255,0.35),0_2px_18px_rgba(0,0,0,0.45)]">
            Toutes les spécialités ont leur place
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/90 md:text-base [text-shadow:0_1px_12px_rgba(0,0,0,0.55)]">
            Musculation, running, mobilité, conditioning, reprise… Chaque coach apporte sa
            couleur. Tu trouves une biblio alignée avec ton style — et tu partages la tienne pour
            ceux qui te ressemblent.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-white/75 md:text-base [text-shadow:0_1px_12px_rgba(0,0,0,0.55)]">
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
      </Container>
    </section>
  )
}
