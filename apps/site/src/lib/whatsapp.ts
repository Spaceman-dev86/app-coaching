/** Message WhatsApp par défaut (page contact / QR). */
export const DEFAULT_WHATSAPP_MESSAGE =
  'Salut Rémi, je suis intéressé par l’application Krid — tu peux m’en dire un peu plus ?'

/** Lien WhatsApp prérempli (numéro international sans + ni espaces). */
export function whatsappHref(message = DEFAULT_WHATSAPP_MESSAGE): string | null {
  const raw = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '').replace(/\D/g, '')
  if (!raw) return null
  return `https://wa.me/${raw}?text=${encodeURIComponent(message)}`
}

/** Message ambassadeur (CTA Nos offres → Contact). */
export const AMBASSADOR_CONTACT_MESSAGE =
  'Salut Rémi, je suis intéressé pour devenir ambassadeur, tu serais disponible pour en discuter?'

export function contactHref(opts?: { message?: string; offer?: string }): string {
  const params = new URLSearchParams()
  if (opts?.message?.trim()) params.set('message', opts.message.trim())
  if (opts?.offer?.trim()) params.set('offer', opts.offer.trim())
  const q = params.toString()
  return q ? `/contact?${q}` : '/contact'
}

/** URL Calendly / Cal.com (embed RDV). */
export function bookingUrl(): string | null {
  const raw = (process.env.NEXT_PUBLIC_BOOKING_URL || '').trim()
  return raw || null
}
