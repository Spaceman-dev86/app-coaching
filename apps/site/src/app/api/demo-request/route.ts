import { NextResponse } from 'next/server'
import { Resend } from 'resend'

import { isDemoSlot, parisToday } from '../../../lib/demoSlots'

const TO = 'remi.sarro@gmail.com'

function clean(value: unknown, max: number) {
  return String(value ?? '').trim().slice(0, max)
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export async function POST(request: Request) {
  let payload: Record<string, unknown>
  try {
    payload = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: 'Demande illisible.' }, { status: 400 })
  }

  const firstName = clean(payload.firstName, 80)
  const lastName = clean(payload.lastName, 80)
  const email = clean(payload.email, 160)
  const message = clean(payload.message, 2000)
  const date = clean(payload.date, 10)
  const time = clean(payload.time, 5)

  if (!firstName || !lastName || !message) {
    return NextResponse.json({ error: 'Prénom, nom et message sont requis.' }, { status: 400 })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'E-mail invalide.' }, { status: 400 })
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < parisToday()) {
    return NextResponse.json({ error: 'Choisis une date à venir.' }, { status: 400 })
  }
  if (!isDemoSlot(time)) {
    return NextResponse.json({ error: 'Choisis un créneau proposé.' }, { status: 400 })
  }

  const key = String(process.env.RESEND_API_KEY ?? '').trim()
  if (!key) {
    return NextResponse.json({ error: 'Envoi indisponible pour le moment.' }, { status: 503 })
  }

  const from = String(process.env.RESEND_FROM ?? 'Krid <onboarding@resend.dev>').trim()
  const [year, month, day] = date.split('-').map(Number)
  const when = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, day))
  const [hour, minute] = time.split(':')
  const slotLabel = `${Number(hour)} h ${minute}`

  try {
    const { error } = await new Resend(key).emails.send({
      from,
      to: TO,
      replyTo: email,
      subject: `Démo Krid — ${firstName} ${lastName} — ${date} ${time}`,
      html: `
        <p><strong>${escapeHtml(firstName)} ${escapeHtml(lastName)}</strong> demande une démo.</p>
        <p>Date souhaitée : ${escapeHtml(when)} à ${escapeHtml(slotLabel)}</p>
        <p>E-mail : ${escapeHtml(email)}</p>
        <p>${escapeHtml(message).replace(/\n/g, '<br/>')}</p>
      `,
    })
    if (error) {
      console.error('[demo-request]', error.message)
      return NextResponse.json({ error: 'Envoi impossible. Réessaie dans un instant.' }, { status: 502 })
    }
  } catch {
    return NextResponse.json({ error: 'Envoi impossible. Réessaie dans un instant.' }, { status: 502 })
  }

  return NextResponse.json({ ok: true })
}
