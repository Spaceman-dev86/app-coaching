import { Button } from '../ui'
import { Container, SectionHeading } from './index'

const milestones = [
  {
    title: 'Tu investis',
    description: 'Marque, premiers clients. Le mois payé pose la première pierre.',
  },
  {
    title: 'Tu remplis',
    description: 'Programmes, bilans, habitudes. L’actif de ton projet grossit.',
  },
  {
    title: 'Tu détaches',
    description: 'Tu rachètes l’app et tes données. Elle devient la tienne, hors Krid.',
  },
]

const curve = 'M48 156 C190 158, 450 52, 600 46'

export default function OwnershipLoyaltySection() {
  return (
    <section className="bg-white">
      <style>{`
        @keyframes ownership-toi {
          0% { transform: scale(0.7); opacity: 0.5; }
          75% { transform: scale(1.9); opacity: 0; }
          100% { transform: scale(1.9); opacity: 0; }
        }
        .ownership-toi {
          transform-box: fill-box;
          transform-origin: center;
          animation: ownership-toi 2.6s ease-out infinite;
        }
        .ownership-toi-delay { animation-delay: 0.9s; }
        @media (prefers-reduced-motion: reduce) {
          .ownership-toi { animation: none; opacity: 0.28; }
        }
      `}</style>
      <Container className="py-12 md:py-16">
        <SectionHeading
          eyebrow="Investissement"
          eyebrowClassName="text-[#341c44]"
          title="Ta fidélité est récompensée"
          subtitle="Chaque mois que tu paies construit ton projet de coaching. Au terme, l’app peut être la tienne — et quitter Krid."
        />
        <p className="mt-3 max-w-2xl text-sm font-bold leading-relaxed text-[#341c44] sm:text-base">
          Tu peux tout mettre dedans. Tu sais qu’à la fin, c’est la tienne.
        </p>

        <div className="mx-auto mt-8 w-full max-w-4xl md:mt-10">
          <svg
            viewBox="0 0 640 196"
            className="h-auto w-full"
            role="img"
            aria-label="Courbe de progression : plus les mois passent, plus l’app t’appartient, jusqu’au point À toi."
          >
            <defs>
              <linearGradient id="ownership-line" x1="48" y1="0" x2="600" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#d6c4e8" />
                <stop offset="38%" stopColor="#9b6bb8" />
                <stop offset="100%" stopColor="#9b6bb8" />
              </linearGradient>
            </defs>

            <text
              x="48"
              y="18"
              fill="#9b6bb8"
              fillOpacity="0.7"
              fontSize="11"
              letterSpacing="1.5"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
            >
              PROPRIÉTÉ
            </text>
            <text
              x="600"
              y="188"
              textAnchor="end"
              fill="#9b6bb8"
              fillOpacity="0.7"
              fontSize="11"
              letterSpacing="1.5"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
            >
              MOIS PAYÉS
            </text>

            <path d={curve} fill="none" stroke="url(#ownership-line)" strokeWidth="3" strokeLinecap="round" />

            <line x1="106" y1="162" x2="106" y2="176" stroke="#9b6bb8" strokeOpacity="0.35" />
            <line x1="321" y1="114" x2="321" y2="176" stroke="#9b6bb8" strokeOpacity="0.28" />
            <line x1="534" y1="68" x2="534" y2="176" stroke="#9b6bb8" strokeOpacity="0.28" />

            <circle cx="106" cy="152" r="6" fill="#ffffff" stroke="#9b6bb8" strokeWidth="2.5" />
            <circle cx="321" cy="104" r="6.5" fill="#9b6bb8" stroke="#ffffff" strokeWidth="2.5" />

            <circle className="ownership-toi" cx="534" cy="53" r="14" fill="none" stroke="#9b6bb8" strokeWidth="1.5" />
            <circle className="ownership-toi ownership-toi-delay" cx="534" cy="53" r="14" fill="none" stroke="#d6c4e8" strokeWidth="1.5" />
            <circle cx="534" cy="53" r="9" fill="#9b6bb8" />
            <circle cx="534" cy="53" r="3.5" fill="#ffffff" />
            <text
              x="534"
              y="30"
              textAnchor="middle"
              fill="#9b6bb8"
              fontSize="12"
              fontWeight="700"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
            >
              À toi
            </text>
          </svg>

          <ol className="mt-2 grid grid-cols-3 gap-3 sm:gap-6">
            {milestones.map((step, index) => (
              <li key={step.title} className="text-center">
                <p className="text-[11px] font-extrabold tabular-nums text-[#9b6bb8]/40">{String(index + 1).padStart(2, '0')}</p>
                <h3 className="mt-1 text-sm font-extrabold text-[#341c44] sm:text-base">{step.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-black/60 sm:text-sm">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>

        <Button href="/nos-offres" variant="gradient" className="mt-10 w-fit">
          Voir l’offre Studio
        </Button>
      </Container>
    </section>
  )
}
