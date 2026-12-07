/**
 * Illustration profil public — phone + partage
 * Couleurs via tokens `.collab-illu-card` (hover comme bibliothèque)
 */

export default function ProfilePublicIllustration() {
  const gid = 'profil-public'

  return (
    <div className="collab-illu-card group relative mx-auto aspect-[16/11] w-full max-w-[22rem]">
      <svg viewBox="0 0 280 180" className="h-full w-full" aria-hidden>
        <defs>
          <linearGradient id={`${gid}-fill`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--collab-grad-from)" />
            <stop offset="55%" stopColor="var(--collab-grad-via)" />
            <stop offset="100%" stopColor="var(--collab-grad-to)" />
          </linearGradient>
          <linearGradient id={`${gid}-fill-soft`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--collab-soft)" />
            <stop offset="100%" stopColor="var(--collab-soft-strong)" />
          </linearGradient>
          <linearGradient id={`${gid}-fill-deep`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--collab-grad-via)" />
            <stop offset="100%" stopColor="var(--collab-grad-to)" />
          </linearGradient>
        </defs>

        <circle cx="140" cy="92" r="68" fill={`url(#${gid}-fill-soft)`} opacity="0.85" />

        <g className="collab-float-a">
          <rect x="108" y="28" width="64" height="112" rx="14" fill={`url(#${gid}-fill)`} />
          <rect x="114" y="38" width="52" height="88" rx="6" fill="white" />
          <rect x="114" y="38" width="52" height="28" rx="6" fill={`url(#${gid}-fill-soft)`} />
          <rect x="114" y="58" width="52" height="8" fill={`url(#${gid}-fill-soft)`} />
          <circle cx="140" cy="66" r="9" fill="white" />
          <circle className="collab-main" cx="140" cy="66" r="7" />
          <circle className="collab-soft-strong" cx="140" cy="63.5" r="3" />
          <path className="collab-soft-strong" d="M133 74c1.2-4.5 4.5-6.5 7-6.5s5.8 2 7 6.5" />
          <rect className="collab-soft-strong" x="122" y="82" width="36" height="5" rx="2.5" />
          <rect className="collab-soft-strong" x="126" y="91" width="28" height="4" rx="2" opacity="0.85" />
          <rect className="collab-soft-strong" x="124" y="99" width="32" height="4" rx="2" opacity="0.7" />
          <rect x="122" y="110" width="36" height="10" rx="5" fill={`url(#${gid}-fill-deep)`} />
        </g>

        <g className="collab-pulse">
          {/* Traits : bas court ; côtés un peu plus longs (écart icône plus large) */}
          {/* Petit gap téléphone → trait (comme le bas) */}
          <path
            className="collab-stroke-main"
            d="M103 70H92"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            className="collab-stroke-deep"
            d="M177 70h11"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            className="collab-stroke-main"
            d="M140 144v6"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        <g className="collab-float-b">
          {/* Côtés : écart téléphone→icône un peu plus large que le bas */}
          <circle cx="74" cy="70" r="16" fill={`url(#${gid}-fill-deep)`} />
          <circle className="collab-soft-strong" cx="74" cy="66" r="6" />
          <path className="collab-soft-strong" d="M64 84c2-8 6-12 10-12s8 4 10 12" />

          <circle cx="206" cy="70" r="16" fill={`url(#${gid}-fill)`} />
          <circle className="collab-soft-strong" cx="206" cy="66" r="6" />
          <path className="collab-soft-strong" d="M196 84c2-8 6-12 10-12s8 4 10 12" />

          <circle cx="140" cy="164" r="16" fill={`url(#${gid}-fill-deep)`} />
          <circle className="collab-soft-strong" cx="140" cy="160" r="6" />
          <path className="collab-soft-strong" d="M130 178c2-8 6-12 10-12s8 4 10 12" />
        </g>
      </svg>
    </div>
  )
}
