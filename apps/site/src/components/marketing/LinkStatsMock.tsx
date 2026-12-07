import Card from './Card'

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden className={className} fill="currentColor">
      <path d="M12 7.2A4.8 4.8 0 1 0 12 16.8 4.8 4.8 0 0 0 12 7.2Zm0 7.9a3.1 3.1 0 1 1 0-6.2 3.1 3.1 0 0 1 0 6.2Zm6.1-8.15a1.12 1.12 0 1 1-2.24 0 1.12 1.12 0 0 1 2.24 0ZM12 2.5c-2.45 0-2.76.01-3.72.05a6.6 6.6 0 0 0-4.37 1.6 6.6 6.6 0 0 0-1.6 4.37C2.51 9.49 2.5 9.8 2.5 12s.01 2.51.05 3.47a6.6 6.6 0 0 0 1.6 4.37 6.6 6.6 0 0 0 4.37 1.6c.96.04 1.27.05 3.72.05s2.76-.01 3.72-.05a6.6 6.6 0 0 0 4.37-1.6 6.6 6.6 0 0 0 1.6-4.37c.04-.96.05-1.27.05-3.72s-.01-2.76-.05-3.72a6.6 6.6 0 0 0-1.6-4.37 6.6 6.6 0 0 0-4.37-1.6C14.76 2.51 14.45 2.5 12 2.5Zm0 1.53c2.4 0 2.69.01 3.63.05a5.07 5.07 0 0 1 3.36 1.23 5.07 5.07 0 0 1 1.23 3.36c.04.94.05 1.23.05 3.63s-.01 2.69-.05 3.63a5.07 5.07 0 0 1-1.23 3.36 5.07 5.07 0 0 1-3.36 1.23c-.94.04-1.23.05-3.63.05s-2.69-.01-3.63-.05a5.07 5.07 0 0 1-3.36-1.23 5.07 5.07 0 0 1-1.23-3.36c-.04-.94-.05-1.23-.05-3.63s.01-2.69.05-3.63a5.07 5.07 0 0 1 1.23-3.36 5.07 5.07 0 0 1 3.36-1.23c.94-.04 1.23-.05 3.63-.05Z" />
    </svg>
  )
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden className={className} fill="currentColor">
      <path d="M12.04 2c-5.46 0-9.91 4.43-9.91 9.9 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.9-4.44 9.9-9.91C21.94 6.43 17.5 2 12.04 2zm5.77 14.19c-.24.68-1.4 1.25-1.93 1.33-.5.07-1.13.1-1.82-.11-.42-.14-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.94-4.36-.14-.19-1.19-1.58-1.19-3.02 0-1.43.75-2.14 1.02-2.43.26-.29.58-.36.77-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.37-.43.5-.14.14-.29.29-.12.56.16.28.73 1.2 1.56 1.94 1.08.96 1.99 1.26 2.27 1.4.28.14.44.12.6-.07.17-.19.7-.81.88-1.09.19-.28.37-.23.62-.14.26.1 1.63.77 1.91.91.28.14.47.21.54.33.07.12.07.68-.17 1.36z" />
    </svg>
  )
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden className={className} fill="currentColor">
      <path d="M13.5 22v-8.2h2.76l.41-3.2H13.5V8.55c0-.93.26-1.56 1.59-1.56h1.7V4.13C16.49 4.09 15.4 4 14.14 4 11.5 4 9.7 5.61 9.7 8.21v2.39H7v3.2h2.7V22h3.8z" />
    </svg>
  )
}

const CHANNELS = [
  {
    name: 'Instagram',
    clicks: 42,
    leads: 8,
    Icon: InstagramIcon,
    iconWrap: 'bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white',
  },
  {
    name: 'WhatsApp',
    clicks: 19,
    leads: 5,
    Icon: WhatsAppIcon,
    iconWrap: 'bg-[#25D366] text-white',
  },
  {
    name: 'Facebook',
    clicks: 11,
    leads: 2,
    Icon: FacebookIcon,
    iconWrap: 'bg-[#1877F2] text-white',
  },
] as const

export default function LinkStatsMock({ className }: { className?: string }) {
  return (
    <Card
      className={[
        'relative overflow-hidden p-6 shadow-[0_16px_40px_rgba(52,28,68,0.1)] ring-1 ring-[#9b6bb8]/20 sm:p-7',
        className ?? '',
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#341c44]">
            Exemple · cette semaine
          </p>
          <p className="mt-1.5 text-lg font-extrabold tracking-tight text-[#9b6bb8] md:text-xl">
            Tes liens qui travaillent
          </p>
          <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-black/55">
            Un lien par réseau : tu vois les clics et les personnes intéressées.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-[#9b6bb8]/12 px-2.5 py-1 text-[10px] font-extrabold text-[#9b6bb8] ring-1 ring-[#9b6bb8]/25">
          Démo
        </span>
      </div>

      <ul className="mt-6 grid gap-3">
        {CHANNELS.map((ch) => (
          <li
            key={ch.name}
            className="flex items-center justify-between gap-3 rounded-2xl bg-[#faf8fc] px-3.5 py-3 ring-1 ring-black/8 transition hover:ring-[#9b6bb8]/30"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={[
                  'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm',
                  ch.iconWrap,
                ].join(' ')}
              >
                <ch.Icon />
              </span>
              <span className="text-sm font-extrabold text-[#341c44]">{ch.name}</span>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-0.5 text-[11px] font-semibold text-black/50 sm:flex-row sm:items-center sm:gap-4">
              <span>
                <span className="font-extrabold text-[#341c44]">{ch.clicks}</span> clics
              </span>
              <span>
                <span className="font-extrabold text-[#9b6bb8]">{ch.leads}</span> intéressés
              </span>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-5 text-[11px] leading-snug text-black/45">
        Tu ajustes ton discours selon le canal qui convertit vraiment.
      </p>
    </Card>
  )
}
