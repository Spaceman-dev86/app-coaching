/**
 * Illustrations collab — dégradés autour du titre section `#9b6bb8`
 * (clair #d6c4e8 → #9b6bb8 → #7d5299). Pas de peau / pêche, pas de #341c44.
 */

const CARDS = [
  {
    id: 'share',
    title: 'On se passe les biblos',
    subtitle: 'Échange entre coachs',
    Illustration: ShareIllustration,
  },
  {
    id: 'craft',
    title: 'Des packs soignés',
    subtitle: 'Qualité & intention',
    Illustration: CraftIllustration,
  },
  {
    id: 'network',
    title: 'Une communauté active',
    subtitle: 'Chacun y gagne',
    Illustration: NetworkIllustration,
  },
] as const

function CollabGradients({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-fill`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="var(--collab-grad-from)" />
        <stop offset="55%" stopColor="var(--collab-grad-via)" />
        <stop offset="100%" stopColor="var(--collab-grad-to)" />
      </linearGradient>
      <linearGradient id={`${id}-fill-soft`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="var(--collab-soft)" />
        <stop offset="100%" stopColor="var(--collab-soft-strong)" />
      </linearGradient>
      <linearGradient id={`${id}-fill-deep`} x1="100%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="var(--collab-grad-via)" />
        <stop offset="100%" stopColor="var(--collab-grad-to)" />
      </linearGradient>
    </defs>
  )
}

function ShareIllustration() {
  const gid = 'collab-share'
  return (
    <svg viewBox="0 0 280 180" className="h-full w-full" aria-hidden>
      <CollabGradients id={gid} />
      <circle cx="140" cy="90" r="70" fill={`url(#${gid}-fill-soft)`} opacity="0.7" />
      <g className="collab-float-a">
        <circle cx="78" cy="78" r="28" fill={`url(#${gid}-fill)`} />
        <circle className="collab-soft-strong" cx="78" cy="72" r="12" />
        <path className="collab-soft-strong" d="M52 108c4-16 14-24 26-24s22 8 26 24" />
        <rect
          className="collab-stroke-main"
          x="48"
          y="118"
          width="40"
          height="28"
          rx="6"
          fill="white"
          strokeWidth="2"
        />
        <path
          className="collab-stroke-main"
          d="M56 128h24M56 136h16"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
      <g className="collab-pulse">
        <path
          className="collab-stroke-main"
          d="M118 86h44"
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path fill={`url(#${gid}-fill)`} d="M158 80l12 6-12 6z" />
        <path
          className="collab-stroke-deep"
          d="M162 104H118"
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path fill={`url(#${gid}-fill-deep)`} d="M122 98l-12 6 12 6z" />
      </g>
      <g className="collab-float-b">
        <circle cx="202" cy="78" r="28" fill={`url(#${gid}-fill-deep)`} />
        <circle className="collab-soft-strong" cx="202" cy="72" r="12" />
        <path className="collab-soft-strong" d="M176 108c4-16 14-24 26-24s22 8 26 24" />
        <rect
          className="collab-stroke-deep"
          x="182"
          y="118"
          width="40"
          height="28"
          rx="6"
          fill="white"
          strokeWidth="2"
        />
        <path
          className="collab-stroke-deep"
          d="M190 128h24M190 136h16"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}

function CraftIllustration() {
  const gid = 'collab-craft'
  return (
    <svg viewBox="0 0 280 180" className="h-full w-full" aria-hidden>
      <CollabGradients id={gid} />
      <rect
        x="70"
        y="28"
        width="140"
        height="124"
        rx="18"
        fill={`url(#${gid}-fill-soft)`}
        opacity="0.75"
      />
      <g className="collab-float-a">
        <rect x="92" y="48" width="96" height="64" rx="12" fill={`url(#${gid}-fill)`} />
        <rect className="collab-soft-strong" x="104" y="60" width="48" height="8" rx="4" />
        <rect className="collab-soft-strong" x="104" y="74" width="72" height="6" rx="3" opacity="0.9" />
        <rect className="collab-soft-strong" x="104" y="86" width="56" height="6" rx="3" opacity="0.75" />
      </g>
      <g className="collab-float-b">
        <rect
          className="collab-stroke-deep"
          x="108"
          y="100"
          width="96"
          height="44"
          rx="10"
          fill="white"
          strokeWidth="2.5"
        />
        <circle cx="128" cy="122" r="8" fill={`url(#${gid}-fill-deep)`} />
        <path
          className="collab-stroke-main"
          d="M144 118h44M144 128h32"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
      <g className="collab-pulse">
        <circle cx="196" cy="136" r="16" fill={`url(#${gid}-fill)`} />
        <path
          d="M188 136l5 5 11-12"
          fill="none"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}

function NetworkIllustration() {
  const gid = 'collab-network'
  return (
    <svg viewBox="0 0 280 180" className="h-full w-full" aria-hidden>
      <CollabGradients id={gid} />
      <circle cx="140" cy="92" r="62" fill={`url(#${gid}-fill-soft)`} opacity="0.7" />
      <g className="collab-pulse" strokeWidth="2" fill="none">
        <path className="collab-stroke-main" d="M140 92L88 58" />
        <path className="collab-stroke-deep" d="M140 92L196 54" />
        <path className="collab-stroke-main" d="M140 92L74 118" />
        <path className="collab-stroke-deep" d="M140 92L210 120" />
        <path className="collab-stroke-main" d="M140 92L140 148" />
      </g>
      <g className="collab-float-a">
        <circle cx="140" cy="92" r="22" fill={`url(#${gid}-fill)`} />
        <circle className="collab-soft-strong" cx="140" cy="86" r="8" />
        <path className="collab-soft-strong" d="M124 112c3-10 10-15 16-15s13 5 16 15" />
      </g>
      <g className="collab-float-b">
        <circle cx="88" cy="58" r="14" fill={`url(#${gid}-fill-deep)`} />
        <circle cx="196" cy="54" r="12" fill={`url(#${gid}-fill)`} />
        <circle cx="74" cy="118" r="11" fill={`url(#${gid}-fill-deep)`} />
        <circle cx="210" cy="120" r="13" fill={`url(#${gid}-fill)`} />
        <circle cx="140" cy="148" r="10" fill={`url(#${gid}-fill-deep)`} />
      </g>
    </svg>
  )
}

export default function CollabIllustrations() {
  return (
    <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
      {CARDS.map((card) => (
        <article key={card.id} className="collab-illu-card group flex flex-col items-center text-center">
          <div className="relative aspect-[16/11] w-full max-w-[18rem]">
            <card.Illustration />
          </div>
          <h3 className="mt-3 text-base font-extrabold text-[#9b6bb8] transition-colors duration-300 group-hover:text-[#7d5299]">
            {card.title}
          </h3>
          <p className="mt-1 text-sm text-black/50 transition-colors duration-300 group-hover:text-black/65">
            {card.subtitle}
          </p>
        </article>
      ))}
    </div>
  )
}
