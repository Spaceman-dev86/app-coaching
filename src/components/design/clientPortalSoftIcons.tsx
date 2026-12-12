'use client'

/**
 * Icônes soft-3D génériques (réf. Gymkee) — portail client.
 * Couleurs propres à chaque picto (pas la brand coach) → réutilisables dans toutes les apps.
 * Brand coach = CTA / chrome uniquement.
 */
import { useId, type ReactNode } from 'react'

export type SoftIconProps = {
  size?: number
  className?: string
}

function SoftSvg({
  size = 28,
  className,
  children,
  label,
}: SoftIconProps & { children: ReactNode; label: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={label}
      style={{ display: 'block', flexShrink: 0 }}
    >
      {children}
    </svg>
  )
}

function SoftShadow({ id }: { id: string }) {
  return (
    <filter id={id} x="-35%" y="-25%" width="170%" height="170%">
      <feDropShadow dx="0" dy="1.6" stdDeviation="1.35" floodColor="#0f172a" floodOpacity="0.22" />
    </filter>
  )
}

/** Haltère — séance / fitness */
export function SoftIconDumbbell(props: SoftIconProps) {
  const id = useId().replace(/:/g, '')
  const gBar = `${id}-bar`
  const gW = `${id}-w`
  const gHi = `${id}-hi`
  const f = `${id}-f`
  return (
    <SoftSvg {...props} label="Séance">
      <defs>
        <SoftShadow id={f} />
        <linearGradient id={gBar} x1="8" y1="16" x2="24" y2="16" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9ca3af" />
          <stop offset="0.45" stopColor="#f3f4f6" />
          <stop offset="1" stopColor="#6b7280" />
        </linearGradient>
        <linearGradient id={gW} x1="4" y1="9" x2="10" y2="23" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fb923c" />
          <stop offset="0.55" stopColor="#ea580c" />
          <stop offset="1" stopColor="#9a3412" />
        </linearGradient>
        <linearGradient id={gHi} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g filter={`url(#${f})`}>
        <rect x="2.8" y="9.5" width="5.4" height="13" rx="1.8" fill={`url(#${gW})`} />
        <rect x="6.2" y="11.8" width="3.4" height="8.4" rx="1.1" fill="#c2410c" />
        <rect x="23.8" y="9.5" width="5.4" height="13" rx="1.8" fill={`url(#${gW})`} />
        <rect x="22.4" y="11.8" width="3.4" height="8.4" rx="1.1" fill="#c2410c" />
        <rect x="9" y="14.2" width="14" height="3.6" rx="1.4" fill={`url(#${gBar})`} />
        <rect x="3.4" y="10.2" width="4.2" height="2.2" rx="1" fill={`url(#${gHi})`} />
        <rect x="24.4" y="10.2" width="4.2" height="2.2" rx="1" fill={`url(#${gHi})`} />
      </g>
    </SoftSvg>
  )
}

/** Assiette + fourchette + couteau — nutrition */
export function SoftIconNutrition(props: SoftIconProps) {
  const id = useId().replace(/:/g, '')
  const gPlate = `${id}-pl`
  const gMetal = `${id}-mt`
  const f = `${id}-f`
  return (
    <SoftSvg {...props} label="Nutrition">
      <defs>
        <SoftShadow id={f} />
        <radialGradient id={gPlate} cx="0.32" cy="0.28" r="0.8">
          <stop stopColor="#ffffff" />
          <stop offset="0.65" stopColor="#f1f5f9" />
          <stop offset="1" stopColor="#cbd5e1" />
        </radialGradient>
        <linearGradient id={gMetal} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#f8fafc" />
          <stop offset="0.4" stopColor="#94a3b8" />
          <stop offset="1" stopColor="#475569" />
        </linearGradient>
      </defs>
      <g filter={`url(#${f})`}>
        {/* assiette plein cadre */}
        <circle cx="16" cy="17.5" r="12" fill={`url(#${gPlate})`} />
        <circle cx="16" cy="17.5" r="8.2" fill="#fff" stroke="#e2e8f0" strokeWidth="1" />
        {/* fourchette (formes pleines) */}
        <rect x="8.1" y="7.2" width="1.7" height="7.2" rx="0.85" fill={`url(#${gMetal})`} />
        <rect x="10.15" y="7.2" width="1.7" height="7.2" rx="0.85" fill={`url(#${gMetal})`} />
        <rect x="12.2" y="7.2" width="1.7" height="7.2" rx="0.85" fill={`url(#${gMetal})`} />
        <rect x="9.55" y="13.6" width="2.9" height="11.2" rx="1.35" fill={`url(#${gMetal})`} />
        {/* couteau (lame + manche) */}
        <path
          d="M19.2 7.4c.2-.15.55-.15.75 0l3.1 2.2c1.35 1 1.55 2.85.45 4.15L20.2 18.3V24.8c0 .85-.7 1.5-1.5 1.5h-.2c-.85 0-1.5-.65-1.5-1.5V17.9c0-.45.15-.9.45-1.25l3.6-4.15c.35-.4.3-.95-.1-1.25l-1.75-1.2z"
          fill={`url(#${gMetal})`}
        />
        <ellipse cx="12.5" cy="12.5" rx="2.4" ry="1.1" fill="#fff" opacity="0.5" />
      </g>
    </SoftSvg>
  )
}

/** Carnet + crayon — habitudes */
export function SoftIconHabits(props: SoftIconProps) {
  const id = useId().replace(/:/g, '')
  const gNb = `${id}-nb`
  const gSp = `${id}-sp`
  const gPen = `${id}-pen`
  const f = `${id}-f`
  return (
    <SoftSvg {...props} label="Habitudes">
      <defs>
        <SoftShadow id={f} />
        <linearGradient id={gNb} x1="8" y1="4" x2="22" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#e4e4e7" />
        </linearGradient>
        <linearGradient id={gSp} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#fbbf24" />
          <stop offset="1" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id={gPen} x1="20" y1="16" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fde68a" />
          <stop offset="0.45" stopColor="#fbbf24" />
          <stop offset="1" stopColor="#b45309" />
        </linearGradient>
      </defs>
      <g filter={`url(#${f})`}>
        <rect x="6.5" y="4.5" width="15.5" height="21.5" rx="2.4" fill={`url(#${gNb})`} />
        <rect x="6.5" y="4.5" width="3.2" height="21.5" rx="1.2" fill={`url(#${gSp})`} opacity="0.95" />
        <path d="M11.5 10h7.5M11.5 14h7.5M11.5 18h5" stroke="#a1a1aa" strokeWidth="1.25" strokeLinecap="round" />
        <circle cx="8.2" cy="9" r="0.85" fill="#fff" opacity="0.8" />
        <circle cx="8.2" cy="14" r="0.85" fill="#fff" opacity="0.8" />
        <circle cx="8.2" cy="19" r="0.85" fill="#fff" opacity="0.8" />
        <path d="M20.2 18.2l6.2 6.2-2.3.55-.55-2.3z" fill={`url(#${gPen})`} />
        <path d="M20.2 18.2l1.35-1.35 2.15 2.15-1.35 1.35" fill="#fef3c7" />
        <path d="M25.2 25.5l1.2-.15-.35-1.35" fill="#78716c" />
        <path
          d="M12.2 22.6l1.55 1.55 3.6-3.85"
          stroke="#22c55e"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </SoftSvg>
  )
}

/** Flamme — calories / streak */
export function SoftIconFlame(props: SoftIconProps) {
  const id = useId().replace(/:/g, '')
  const gOut = `${id}-o`
  const gIn = `${id}-i`
  const f = `${id}-f`
  return (
    <SoftSvg {...props} label="Calories">
      <defs>
        <SoftShadow id={f} />
        <linearGradient id={gOut} x1="16" y1="3" x2="16" y2="29" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fdba74" />
          <stop offset="0.35" stopColor="#f97316" />
          <stop offset="0.75" stopColor="#ea580c" />
          <stop offset="1" stopColor="#9a3412" />
        </linearGradient>
        <linearGradient id={gIn} x1="16" y1="13" x2="16" y2="26" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff7ed" />
          <stop offset="0.55" stopColor="#fdba74" />
          <stop offset="1" stopColor="#fb923c" />
        </linearGradient>
      </defs>
      <g filter={`url(#${f})`}>
        <path
          d="M16.2 3.8c1.8 3.6 7.4 6.2 7.4 13.2a7.4 7.4 0 1 1-14.8 0c0-4.8 3.4-7.8 5.2-10.4.5 2.4 2.1 4 2.1 4S15.2 7.4 16.2 3.8z"
          fill={`url(#${gOut})`}
        />
        <path
          d="M16.1 14.2c1.15 1.5 3.15 2.55 3.15 5.15a3.15 3.15 0 1 1-6.3 0c0-1.9 1.35-3.15 2.1-4.4.35 1.05.95 1.7.95 1.7s.4-1.4 1.1-2.45z"
          fill={`url(#${gIn})`}
        />
        <ellipse cx="13.2" cy="11" rx="2.2" ry="1.1" fill="#fff" opacity="0.28" />
      </g>
    </SoftSvg>
  )
}

/** Basket — pas */
export function SoftIconSneaker(props: SoftIconProps) {
  const id = useId().replace(/:/g, '')
  const gBody = `${id}-b`
  const gSole = `${id}-so`
  const f = `${id}-f`
  return (
    <SoftSvg {...props} label="Pas">
      <defs>
        <SoftShadow id={f} />
        <linearGradient id={gBody} x1="4" y1="12" x2="28" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#f4f4f5" />
          <stop offset="1" stopColor="#d4d4d8" />
        </linearGradient>
        <linearGradient id={gSole} x1="4" y1="20" x2="28" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fb923c" />
          <stop offset="1" stopColor="#ea580c" />
        </linearGradient>
      </defs>
      <g filter={`url(#${f})`}>
        <path
          d="M3.8 19.2c0-2.1 1.3-3.6 3.7-4.3L13.8 13l3.1-3.6c1.05-.95 2.35-1.25 3.7-.85l5.2 1.55c1.45.45 2.55 1.85 2.55 3.4V21.4H7.6c-2.1 0-3.8-.85-3.8-2.2z"
          fill={`url(#${gBody})`}
        />
        <path d="M6.2 19.1h19.2" stroke={`url(#${gSole})`} strokeWidth="2.4" strokeLinecap="round" />
        <path
          d="M12.2 13.3l2.35 2.4M15.3 12.1l2.15 2.25M18.2 11.5l1.7 1.7"
          stroke="#a1a1aa"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <ellipse cx="9.2" cy="16.2" rx="1.5" ry="0.85" fill="#fff" opacity="0.65" />
        <path d="M22.5 14.2c1.1.2 1.8 1 1.8 2" stroke="#fb923c" strokeWidth="1.2" strokeLinecap="round" />
      </g>
    </SoftSvg>
  )
}

/** Balance — poids */
export function SoftIconScale(props: SoftIconProps) {
  const id = useId().replace(/:/g, '')
  const gBody = `${id}-b`
  const gFace = `${id}-fa`
  const f = `${id}-f`
  return (
    <SoftSvg {...props} label="Poids">
      <defs>
        <SoftShadow id={f} />
        <linearGradient id={gBody} x1="6" y1="8" x2="26" y2="26" gradientUnits="userSpaceOnUse">
          <stop stopColor="#60a5fa" />
          <stop offset="0.55" stopColor="#2563eb" />
          <stop offset="1" stopColor="#1e3a8a" />
        </linearGradient>
        <radialGradient id={gFace} cx="0.4" cy="0.35" r="0.7">
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#e2e8f0" />
        </radialGradient>
      </defs>
      <g filter={`url(#${f})`}>
        <rect x="5.5" y="9.5" width="21" height="15" rx="3.2" fill={`url(#${gBody})`} />
        <circle cx="16" cy="17.2" r="5.6" fill={`url(#${gFace})`} />
        <circle cx="16" cy="17.2" r="4" fill="#fff" />
        <path d="M16 17.2l2.6-3" stroke="#f97316" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="16" cy="17.2" r="1.15" fill="#1e3a8a" />
        <rect x="12" y="7.2" width="8" height="3.2" rx="1.2" fill="#cbd5e1" />
        <ellipse cx="10" cy="12" rx="2.4" ry="1" fill="#fff" opacity="0.3" />
      </g>
    </SoftSvg>
  )
}

/** Kettlebell — charge / Rx kg */
export function SoftIconKettlebell(props: SoftIconProps) {
  const id = useId().replace(/:/g, '')
  const gBody = `${id}-b`
  const gHandle = `${id}-h`
  const f = `${id}-f`
  return (
    <SoftSvg {...props} label="Charge">
      <defs>
        <SoftShadow id={f} />
        <radialGradient id={gBody} cx="0.35" cy="0.28" r="0.78">
          <stop stopColor="#78716c" />
          <stop offset="0.45" stopColor="#44403c" />
          <stop offset="1" stopColor="#1c1917" />
        </radialGradient>
        <linearGradient id={gHandle} x1="10" y1="3" x2="22" y2="12" gradientUnits="userSpaceOnUse">
          <stop stopColor="#d6d3d1" />
          <stop offset="0.5" stopColor="#a8a29e" />
          <stop offset="1" stopColor="#57534e" />
        </linearGradient>
      </defs>
      <g filter={`url(#${f})`}>
        {/* anse */}
        <path
          d="M10.5 11.5V8.2c0-3 2.4-5.2 5.5-5.2s5.5 2.2 5.5 5.2v3.3"
          stroke={`url(#${gHandle})`}
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M11.2 11.2V8.4c0-2.5 2-4.3 4.8-4.3s4.8 1.8 4.8 4.3v2.8"
          stroke="#f5f5f4"
          strokeWidth="1.1"
          strokeLinecap="round"
          fill="none"
          opacity="0.35"
        />
        {/* corps */}
        <ellipse cx="16" cy="21.2" rx="10.2" ry="8.6" fill={`url(#${gBody})`} />
        <ellipse cx="16" cy="21.2" rx="6.2" ry="5.2" fill="#292524" opacity="0.35" />
        <ellipse cx="12.2" cy="17.5" rx="3.2" ry="1.6" fill="#fff" opacity="0.18" />
      </g>
    </SoftSvg>
  )
}

/** Alias historique — charge = kettlebell */
export const SoftIconPlate = SoftIconKettlebell

/** Coach — bonhomme minimal + sifflet au cou (soft-3D) */
export function SoftIconCoach(props: SoftIconProps) {
  const id = useId().replace(/:/g, '')
  const gSkin = `${id}-sk`
  const gShirt = `${id}-sh`
  const gWhistle = `${id}-wh`
  const f = `${id}-f`
  return (
    <SoftSvg {...props} label="Coach">
      <defs>
        <SoftShadow id={f} />
        <radialGradient id={gSkin} cx="0.35" cy="0.3" r="0.75">
          <stop stopColor="#fed7aa" />
          <stop offset="0.5" stopColor="#fb923c" />
          <stop offset="1" stopColor="#c2410c" />
        </radialGradient>
        <linearGradient id={gShirt} x1="6" y1="18" x2="26" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7dd3fc" />
          <stop offset="0.45" stopColor="#0ea5e9" />
          <stop offset="1" stopColor="#0369a1" />
        </linearGradient>
        <linearGradient id={gWhistle} x1="13" y1="17" x2="23" y2="23" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f8fafc" />
          <stop offset="0.45" stopColor="#94a3b8" />
          <stop offset="1" stopColor="#475569" />
        </linearGradient>
      </defs>
      <g filter={`url(#${f})`}>
        {/* buste */}
        <path d="M6.5 29.5c0-5.4 4.2-9.2 9.5-9.2s9.5 3.8 9.5 9.2" fill={`url(#${gShirt})`} />
        <ellipse cx="11.8" cy="23.2" rx="2.4" ry="1" fill="#fff" opacity="0.28" />
        {/* cou */}
        <rect x="13.6" y="14" width="4.8" height="3.8" rx="2" fill={`url(#${gSkin})`} />
        {/* tête (sans casquette) */}
        <circle cx="16" cy="9" r="6.4" fill={`url(#${gSkin})`} />
        <ellipse cx="13.6" cy="7" rx="2.3" ry="1.15" fill="#fff" opacity="0.38" />
        {/* cordon */}
        <path
          d="M12.4 14.6c1.4 3.2 2.8 4.6 3.6 4.6s2.2-1.4 3.6-4.6"
          stroke="#64748b"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
        {/* sifflet */}
        <rect x="13.8" y="17.8" width="5.6" height="3.3" rx="1.5" fill={`url(#${gWhistle})`} />
        <rect x="18.6" y="18.3" width="3.2" height="2.3" rx="0.9" fill={`url(#${gWhistle})`} />
        <circle cx="16.2" cy="19.45" r="0.75" fill="#1e293b" opacity="0.5" />
        <ellipse cx="15.2" cy="18.5" rx="1.3" ry="0.5" fill="#fff" opacity="0.4" />
      </g>
    </SoftSvg>
  )
}

/** Historique — liste + pastille temps */
export function SoftIconHistory(props: SoftIconProps) {
  const id = useId().replace(/:/g, '')
  const gPage = `${id}-p`
  const gBadge = `${id}-b`
  const f = `${id}-f`
  return (
    <SoftSvg {...props} label="Historique">
      <defs>
        <SoftShadow id={f} />
        <linearGradient id={gPage} x1="6" y1="4" x2="24" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#e2e8f0" />
        </linearGradient>
        <linearGradient id={gBadge} x1="18" y1="16" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#38bdf8" />
          <stop offset="1" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      <g filter={`url(#${f})`}>
        <rect x="5.5" y="4.5" width="17" height="22" rx="2.6" fill={`url(#${gPage})`} />
        <circle cx="9.2" cy="10.2" r="1.15" fill="#94a3b8" />
        <circle cx="9.2" cy="15.2" r="1.15" fill="#94a3b8" />
        <circle cx="9.2" cy="20.2" r="1.15" fill="#94a3b8" />
        <path d="M12.2 10.2h7M12.2 15.2h7M12.2 20.2h4.5" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="23.2" cy="23.2" r="6.2" fill={`url(#${gBadge})`} />
        <path
          d="M23.2 19.8v3.6l2.4 1.4"
          stroke="#fff"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <ellipse cx="10" cy="7" rx="2.2" ry="0.9" fill="#fff" opacity="0.45" />
      </g>
    </SoftSvg>
  )
}

/**
 * Répétitions — nouvelle idée : pastille « boucle × »
 * (cycle orange + croix de multipli · pas de rack).
 */
export function SoftIconReps(props: SoftIconProps) {
  const id = useId().replace(/:/g, '')
  const gDisc = `${id}-d`
  const gRing = `${id}-r`
  const f = `${id}-f`
  return (
    <SoftSvg {...props} label="Répétitions">
      <defs>
        <SoftShadow id={f} />
        <radialGradient id={gDisc} cx="0.35" cy="0.3" r="0.75">
          <stop stopColor="#fdba74" />
          <stop offset="0.55" stopColor="#f97316" />
          <stop offset="1" stopColor="#c2410c" />
        </radialGradient>
        <linearGradient id={gRing} x1="6" y1="6" x2="26" y2="26" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff7ed" />
          <stop offset="1" stopColor="#fed7aa" />
        </linearGradient>
      </defs>
      <g filter={`url(#${f})`}>
        <circle cx="16" cy="16" r="12.2" fill={`url(#${gDisc})`} />
        {/* anneau de cycle */}
        <circle
          cx="16"
          cy="16"
          r="7.4"
          fill="none"
          stroke={`url(#${gRing})`}
          strokeWidth="2.6"
          strokeDasharray="16 6"
          strokeLinecap="round"
        />
        {/* flèche de reprise */}
        <path
          d="M21.8 11.2l1.6 3.4-3.5-.2"
          fill="#fff7ed"
          stroke="#fff7ed"
          strokeWidth="0.6"
          strokeLinejoin="round"
        />
        {/* × au centre */}
        <path
          d="M12.4 12.4l7.2 7.2M19.6 12.4l-7.2 7.2"
          stroke="#fff"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <ellipse cx="11.5" cy="10.5" rx="2.6" ry="1.2" fill="#fff" opacity="0.28" />
      </g>
    </SoftSvg>
  )
}

/** Sablier — repos (sans montants latéraux) */
export function SoftIconHourglass(props: SoftIconProps) {
  const id = useId().replace(/:/g, '')
  const gCap = `${id}-c`
  const gGlass = `${id}-g`
  const gSand = `${id}-s`
  const gRim = `${id}-r`
  const f = `${id}-f`
  return (
    <SoftSvg {...props} label="Repos">
      <defs>
        <SoftShadow id={f} />
        <linearGradient id={gCap} x1="8" y1="3" x2="24" y2="8" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fde68a" />
          <stop offset="0.45" stopColor="#f59e0b" />
          <stop offset="1" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id={gRim} x1="10" y1="6" x2="22" y2="26" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fbbf24" />
          <stop offset="1" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id={gGlass} x1="12" y1="7" x2="20" y2="25" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#f1f5f9" />
          <stop offset="1" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id={gSand} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fef3c7" />
          <stop offset="0.4" stopColor="#fbbf24" />
          <stop offset="1" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <g filter={`url(#${f})`}>
        {/* cap haut / bas uniquement */}
        <rect x="8" y="3" width="16" height="3.6" rx="1.7" fill={`url(#${gCap})`} />
        <rect x="8" y="25.4" width="16" height="3.6" rx="1.7" fill={`url(#${gCap})`} />
        {/* silhouette verre (contour doux) */}
        <path
          d="M10.4 6.6h11.2c.35 0 .55.4.35.7L17.4 14c-.35.55-.35 1.25 0 1.8l4.55 6.7c.2.3 0 .7-.35.7H10.4c-.35 0-.55-.4-.35-.7L14.6 15.8c.35-.55.35-1.25 0-1.8L10.05 7.3c-.2-.3 0-.7.35-.7z"
          fill={`url(#${gRim})`}
        />
        <path
          d="M11.3 7.5h9.4L16.9 14.1c-.3.5-.3 1.1 0 1.6L20.7 24.5h-9.4l3.8-8.8c.3-.5.3-1.1 0-1.6L11.3 7.5z"
          fill={`url(#${gGlass})`}
        />
        {/* sable */}
        <path d="M12.5 8.4h7L16 13.9 12.5 8.4z" fill={`url(#${gSand})`} />
        <rect x="15.25" y="13.7" width="1.5" height="3.4" rx="0.6" fill={`url(#${gSand})`} />
        <path d="M12.7 23.8h6.6L16 17.5 12.7 23.8z" fill={`url(#${gSand})`} opacity="0.9" />
        <ellipse cx="14.2" cy="9.3" rx="2.1" ry="0.85" fill="#fff" opacity="0.5" />
        <ellipse cx="18.2" cy="21.5" rx="1.4" ry="0.55" fill="#fff" opacity="0.2" />
      </g>
    </SoftSvg>
  )
}

/** Maison — accueil */
export function SoftIconHome(props: SoftIconProps) {
  const id = useId().replace(/:/g, '')
  const gRoof = `${id}-r`
  const gWall = `${id}-w`
  const f = `${id}-f`
  return (
    <SoftSvg {...props} label="Accueil">
      <defs>
        <SoftShadow id={f} />
        <linearGradient id={gRoof} x1="5" y1="6" x2="27" y2="16" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f87171" />
          <stop offset="0.55" stopColor="#ef4444" />
          <stop offset="1" stopColor="#b91c1c" />
        </linearGradient>
        <linearGradient id={gWall} x1="8" y1="14" x2="24" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fffbeb" />
          <stop offset="1" stopColor="#fde68a" />
        </linearGradient>
      </defs>
      <g filter={`url(#${f})`}>
        <path
          d="M4.8 15.2L16 5.2l11.2 10"
          stroke={`url(#${gRoof})`}
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M8.2 14.8V26.5h15.6V14.8" fill={`url(#${gWall})`} />
        <rect x="13.2" y="18.2" width="5.6" height="8.3" rx="1" fill="#fb923c" />
        <rect x="10.2" y="16.2" width="3.4" height="3.4" rx="0.6" fill="#38bdf8" opacity="0.9" />
        <ellipse cx="12" cy="12" rx="2.4" ry="1" fill="#fff" opacity="0.35" />
      </g>
    </SoftSvg>
  )
}

/** Chat */
export function SoftIconChat(props: SoftIconProps) {
  const id = useId().replace(/:/g, '')
  const g = `${id}-g`
  const f = `${id}-f`
  return (
    <SoftSvg {...props} label="Messages">
      <defs>
        <SoftShadow id={f} />
        <linearGradient id={g} x1="6" y1="6" x2="26" y2="26" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7dd3fc" />
          <stop offset="0.45" stopColor="#0ea5e9" />
          <stop offset="1" stopColor="#0369a1" />
        </linearGradient>
      </defs>
      <g filter={`url(#${f})`}>
        <path
          d="M6.5 8.2c0-1.55 1.25-2.8 2.8-2.8h13.4c1.55 0 2.8 1.25 2.8 2.8v9.2c0 1.55-1.25 2.8-2.8 2.8H14.2L9.5 24.2v-3.2H9.3c-1.55 0-2.8-1.25-2.8-2.8V8.2z"
          fill={`url(#${g})`}
        />
        <circle cx="12.2" cy="12.8" r="1.35" fill="#fff" />
        <circle cx="16" cy="12.8" r="1.35" fill="#fff" />
        <circle cx="19.8" cy="12.8" r="1.35" fill="#fff" />
        <ellipse cx="11" cy="9.2" rx="2.5" ry="1.1" fill="#fff" opacity="0.3" />
      </g>
    </SoftSvg>
  )
}

/** Play — à la demande */
export function SoftIconPlay(props: SoftIconProps) {
  const id = useId().replace(/:/g, '')
  const g = `${id}-g`
  const f = `${id}-f`
  return (
    <SoftSvg {...props} label="À la demande">
      <defs>
        <SoftShadow id={f} />
        <radialGradient id={g} cx="0.34" cy="0.28" r="0.78">
          <stop stopColor="#c4b5fd" />
          <stop offset="0.45" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#5b21b6" />
        </radialGradient>
      </defs>
      <g filter={`url(#${f})`}>
        <circle cx="16" cy="16" r="12.2" fill={`url(#${g})`} />
        <path d="M12.8 10.2v11.6l9.2-5.8-9.2-5.8z" fill="#fff" />
        <ellipse cx="11.2" cy="11" rx="3" ry="1.4" fill="#fff" opacity="0.28" />
      </g>
    </SoftSvg>
  )
}

/** Profil */
export function SoftIconProfil(props: SoftIconProps) {
  const id = useId().replace(/:/g, '')
  const g = `${id}-g`
  const f = `${id}-f`
  return (
    <SoftSvg {...props} label="Profil">
      <defs>
        <SoftShadow id={f} />
        <linearGradient id={g} x1="8" y1="5" x2="24" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5eead4" />
          <stop offset="0.45" stopColor="#14b8a6" />
          <stop offset="1" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      <g filter={`url(#${f})`}>
        <circle cx="16" cy="11.5" r="5.8" fill={`url(#${g})`} />
        <path d="M5.8 27.2c0-5.3 4.5-9 10.2-9s10.2 3.7 10.2 9" fill={`url(#${g})`} />
        <ellipse cx="13.8" cy="9.5" rx="2.2" ry="1.1" fill="#fff" opacity="0.35" />
      </g>
    </SoftSvg>
  )
}

/** Cloche */
export function SoftIconBell(props: SoftIconProps) {
  const id = useId().replace(/:/g, '')
  const g = `${id}-g`
  const f = `${id}-f`
  return (
    <SoftSvg {...props} label="Notifications">
      <defs>
        <SoftShadow id={f} />
        <linearGradient id={g} x1="10" y1="4" x2="22" y2="27" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fde68a" />
          <stop offset="0.45" stopColor="#f59e0b" />
          <stop offset="1" stopColor="#b45309" />
        </linearGradient>
      </defs>
      <g filter={`url(#${f})`}>
        <path
          d="M16 4.8c-3.8 0-6.8 2.85-6.8 6.5v3.4c0 .85-.42 2.1-1.25 3.25-.32.42 0 1.05.52 1.05h15.06c.52 0 .84-.63.52-1.05-.83-1.15-1.25-2.4-1.25-3.25v-3.4C22.8 7.65 19.8 4.8 16 4.8z"
          fill={`url(#${g})`}
        />
        <path d="M13.3 24.5a2.7 2.7 0 0 0 5.4 0" fill={`url(#${g})`} />
        <ellipse cx="13" cy="9.5" rx="2.2" ry="1" fill="#fff" opacity="0.35" />
      </g>
    </SoftSvg>
  )
}

/** Drive / dossier */
export function SoftIconDrive(props: SoftIconProps) {
  const id = useId().replace(/:/g, '')
  const gTop = `${id}-t`
  const gBody = `${id}-b`
  const f = `${id}-f`
  return (
    <SoftSvg {...props} label="Drive">
      <defs>
        <SoftShadow id={f} />
        <linearGradient id={gTop} x1="4" y1="8" x2="20" y2="14" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fde68a" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id={gBody} x1="4" y1="14" x2="28" y2="26" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fcd34d" />
          <stop offset="0.55" stopColor="#f59e0b" />
          <stop offset="1" stopColor="#b45309" />
        </linearGradient>
      </defs>
      <g filter={`url(#${f})`}>
        <path
          d="M4.5 11.2c0-1.45 1.15-2.6 2.6-2.6h5.2l2.1 2.1h10.6c1.45 0 2.6 1.15 2.6 2.6v1.2H4.5v-3.3z"
          fill={`url(#${gTop})`}
        />
        <path
          d="M4.5 14.2h23v9.2c0 1.45-1.15 2.6-2.6 2.6H7.1c-1.45 0-2.6-1.15-2.6-2.6v-9.2z"
          fill={`url(#${gBody})`}
        />
        <ellipse cx="10" cy="12.2" rx="3" ry="1.1" fill="#fff" opacity="0.35" />
      </g>
    </SoftSvg>
  )
}

/** Fichier / document — lignes Drive */
export function SoftIconFile(props: SoftIconProps) {
  const id = useId().replace(/:/g, '')
  const gBody = `${id}-b`
  const gFold = `${id}-f`
  const gLine = `${id}-l`
  const sh = `${id}-sh`
  return (
    <SoftSvg {...props} label="Fichier">
      <defs>
        <SoftShadow id={sh} />
        <linearGradient id={gBody} x1="8" y1="4" x2="24" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#e0f2fe" />
          <stop offset="0.45" stopColor="#7dd3fc" />
          <stop offset="1" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id={gFold} x1="18" y1="4" x2="26" y2="12" gradientUnits="userSpaceOnUse">
          <stop stopColor="#bae6fd" />
          <stop offset="1" stopColor="#0384c7" />
        </linearGradient>
        <linearGradient id={gLine} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#e0f2fe" stopOpacity="0.75" />
        </linearGradient>
      </defs>
      <g filter={`url(#${sh})`}>
        <path
          d="M9.2 4.8h9.1L24.8 11.2V25c0 1.4-1.1 2.5-2.5 2.5H9.2c-1.4 0-2.5-1.1-2.5-2.5V7.3c0-1.4 1.1-2.5 2.5-2.5z"
          fill={`url(#${gBody})`}
        />
        <path d="M18.3 4.8v4.4c0 1.2 1 2.2 2.2 2.2h4.3L18.3 4.8z" fill={`url(#${gFold})`} />
        <rect x="10.2" y="15.2" width="11.2" height="1.7" rx="0.85" fill={`url(#${gLine})`} />
        <rect x="10.2" y="18.6" width="8.4" height="1.7" rx="0.85" fill={`url(#${gLine})`} opacity="0.85" />
        <rect x="10.2" y="22" width="9.6" height="1.7" rx="0.85" fill={`url(#${gLine})`} opacity="0.7" />
        <ellipse cx="12" cy="8.2" rx="2.4" ry="1" fill="#fff" opacity="0.35" />
      </g>
    </SoftSvg>
  )
}

/** Cadenas — verrou / sans grant */
export function SoftIconLock(props: SoftIconProps) {
  const id = useId().replace(/:/g, '')
  const gBody = `${id}-b`
  const gSh = `${id}-sh`
  const f = `${id}-f`
  return (
    <SoftSvg {...props} label="Verrouillé">
      <defs>
        <SoftShadow id={f} />
        <linearGradient id={gBody} x1="8" y1="14" x2="24" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fb7185" />
          <stop offset="0.5" stopColor="#f43f5e" />
          <stop offset="1" stopColor="#9f1239" />
        </linearGradient>
        <linearGradient id={gSh} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#e4e4e7" />
          <stop offset="1" stopColor="#71717a" />
        </linearGradient>
      </defs>
      <g filter={`url(#${f})`}>
        <path
          d="M10.5 14.2V11a5.5 5.5 0 0 1 11 0v3.2"
          stroke={`url(#${gSh})`}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <rect x="7.5" y="14" width="17" height="12.5" rx="3" fill={`url(#${gBody})`} />
        <circle cx="16" cy="19.5" r="2.1" fill="#fff" opacity="0.9" />
        <rect x="15.15" y="19.5" width="1.7" height="3.6" rx="0.7" fill="#fff" opacity="0.9" />
        <ellipse cx="11.5" cy="16.2" rx="2.4" ry="1" fill="#fff" opacity="0.28" />
      </g>
    </SoftSvg>
  )
}

export const CLIENT_SOFT_ICON_SET = [
  { id: 'dumbbell', label: 'Séance', role: 'Tab / fitness', Icon: SoftIconDumbbell },
  { id: 'nutrition', label: 'Nutrition', role: 'Repas / module', Icon: SoftIconNutrition },
  { id: 'habits', label: 'Habitudes', role: 'Checklist jour', Icon: SoftIconHabits },
  { id: 'flame', label: 'Calories', role: 'Santé / streak', Icon: SoftIconFlame },
  { id: 'sneaker', label: 'Pas', role: 'Santé activité', Icon: SoftIconSneaker },
  { id: 'scale', label: 'Poids', role: 'Santé mesure', Icon: SoftIconScale },
  { id: 'kettlebell', label: 'Charge', role: 'Rx kg', Icon: SoftIconKettlebell },
  { id: 'reps', label: 'Répétitions', role: 'Rx · boucle ×', Icon: SoftIconReps },
  { id: 'hourglass', label: 'Repos', role: 'Sablier entre séries', Icon: SoftIconHourglass },
  { id: 'home', label: 'Accueil', role: 'Tab nav', Icon: SoftIconHome },
  { id: 'history', label: 'Historique', role: 'Tab nav', Icon: SoftIconHistory },
  { id: 'coach', label: 'Coach', role: 'Tab nav', Icon: SoftIconCoach },
  { id: 'play', label: 'À la demande', role: 'Tab / VOD', Icon: SoftIconPlay },
  { id: 'chat', label: 'Messages', role: 'Header / inbox', Icon: SoftIconChat },
  { id: 'profil', label: 'Profil', role: 'Tab nav', Icon: SoftIconProfil },
  { id: 'bell', label: 'Notifs', role: 'Header', Icon: SoftIconBell },
  { id: 'drive', label: 'Drive', role: 'Dossier', Icon: SoftIconDrive },
  { id: 'file', label: 'Fichier', role: 'Document Drive', Icon: SoftIconFile },
  { id: 'lock', label: 'Verrou', role: 'Sans grant', Icon: SoftIconLock },
] as const
