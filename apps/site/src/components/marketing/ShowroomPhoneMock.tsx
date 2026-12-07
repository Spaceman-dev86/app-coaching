import PhoneMockupFrame from './PhoneMockupFrame'

type Screen = 'identity' | 'app' | 'offers' | 'cta'

const SCREENS: Record<
  Screen,
  { eyebrow: string; title: string; lines: string[] }
> = {
  identity: {
    eyebrow: 'Showroom',
    title: 'Alex Martin',
    lines: ['Coach force & running', 'Paris · en ligne', 'Programmes sur-mesure'],
  },
  app: {
    eyebrow: 'L’app',
    title: 'Alex Coaching',
    lines: ['À ton image', 'Programmes & suivi', 'Espace client mobile'],
  },
  offers: {
    eyebrow: 'Mes offres',
    title: '3 formules',
    lines: ['Starter · 79€', 'Premium · 129€', 'Accompagnement · sur devis'],
  },
  cta: {
    eyebrow: 'Conversion',
    title: 'Je suis intéressé',
    lines: ['Prénom + e-mail', 'Lead chez le coach', 'Relance au bon moment'],
  },
}

function ScreenContent({ screen }: { screen: Screen }) {
  const s = SCREENS[screen]

  return (
    <div className="flex h-full flex-col bg-[#f7f4fa]">
      <div className="relative h-[34%] min-h-[7.5rem] shrink-0 bg-gradient-to-br from-[#d6c4e8] via-[#9b6bb8] to-[#341c44]">
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#f7f4fa] to-transparent" />
        <div className="absolute -bottom-6 left-4 flex h-12 w-12 items-center justify-center rounded-full bg-white text-xs font-extrabold text-[#9b6bb8] ring-2 ring-white shadow-sm">
          AM
        </div>
      </div>

      <div className="flex flex-1 flex-col px-3.5 pb-4 pt-8">
        <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-[#9b6bb8]">
          {s.eyebrow}
        </p>
        <p className="mt-0.5 text-[15px] font-extrabold leading-tight text-[#341c44]">{s.title}</p>
        <ul className="mt-2.5 grid gap-1.5">
          {s.lines.map((line) => (
            <li
              key={line}
              className="rounded-lg bg-white px-2 py-1.5 text-[10px] font-semibold text-black/60 ring-1 ring-black/8"
            >
              {line}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-3">
          {screen === 'cta' ? (
            <div className="rounded-full bg-gradient-to-r from-[#d6c4e8] to-[#341c44] py-2 text-center text-[10px] font-extrabold text-white">
              Je suis intéressé
            </div>
          ) : (
            <div className="rounded-full bg-gradient-to-r from-[#d6c4e8] to-[#341c44] py-2 text-center text-[10px] font-extrabold text-white">
              Voir mes offres
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ShowroomPhoneMock({
  screen = 'identity',
  className,
}: {
  screen?: Screen
  className?: string
}) {
  return (
    <PhoneMockupFrame className={className} ariaLabel="Aperçu profil public coach">
      <ScreenContent screen={screen} />
    </PhoneMockupFrame>
  )
}
