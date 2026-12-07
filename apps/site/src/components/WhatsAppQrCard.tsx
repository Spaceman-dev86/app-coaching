import { Card } from './marketing'
import { DEFAULT_WHATSAPP_MESSAGE, whatsappHref } from '../lib/whatsapp'

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden className={className} fill="currentColor">
      <path d="M12.04 2c-5.46 0-9.91 4.43-9.91 9.9 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.9-4.44 9.9-9.91C21.94 6.43 17.5 2 12.04 2zm5.77 14.19c-.24.68-1.4 1.25-1.93 1.33-.5.07-1.13.1-1.82-.11-.42-.14-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.94-4.36-.14-.19-1.19-1.58-1.19-3.02 0-1.43.75-2.14 1.02-2.43.26-.29.58-.36.77-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.37-.43.5-.14.14-.29.29-.12.56.16.28.73 1.2 1.56 1.94 1.08.96 1.99 1.26 2.27 1.4.28.14.44.12.6-.07.17-.19.7-.81.88-1.09.19-.28.37-.23.62-.14.26.1 1.63.77 1.91.91.28.14.47.21.54.33.07.12.07.68-.17 1.36z" />
    </svg>
  )
}

function qrImageSrc(data: string) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=148x148&margin=6&data=${encodeURIComponent(data)}`
}

export default function WhatsAppQrCard({ message }: { message?: string }) {
  const wa = whatsappHref(message?.trim() || DEFAULT_WHATSAPP_MESSAGE)

  if (!wa) {
    return (
      <Card className="flex h-full min-h-full flex-col justify-center bg-[#faf8fc]/80 p-5 ring-black/5">
        <p className="text-sm font-semibold text-[#341c44]">WhatsApp bientôt disponible</p>
        <p className="mt-2 text-xs text-black/55">
          Pose <code className="rounded bg-white px-1.5 py-0.5 text-[11px]">NEXT_PUBLIC_WHATSAPP_NUMBER</code>{' '}
          pour activer le QR.
        </p>
      </Card>
    )
  }

  return (
    <Card className="flex h-full min-h-full flex-col bg-[#faf8fc]/80 p-5 ring-black/5 sm:p-5">
      <div className="flex items-center gap-2">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366]/12 text-[#128C7E]">
          <WhatsAppIcon />
        </span>
        <div className="text-left">
          <p className="text-sm font-extrabold text-[#341c44]">Scanner pour écrire</p>
          <p className="text-[11px] text-black/50">Ouvre WhatsApp sur ton téléphone</p>
        </div>
      </div>

      <div className="mt-5 flex flex-1 flex-col items-center justify-center">
        <div className="rounded-xl bg-white p-2.5 ring-1 ring-black/8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrImageSrc(wa)}
            alt="QR code WhatsApp"
            width={148}
            height={148}
            className="h-[148px] w-[148px] opacity-90"
          />
        </div>
        <p className="mt-3 max-w-[22ch] text-center text-[11px] leading-snug text-black/45">
          Ou ouvre le lien depuis cet appareil
        </p>
      </div>

      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-white text-sm font-semibold text-[#128C7E] ring-1 ring-[#25D366]/30 transition hover:bg-[#25D366]/10"
      >
        <WhatsAppIcon /> WhatsApp
      </a>
    </Card>
  )
}
