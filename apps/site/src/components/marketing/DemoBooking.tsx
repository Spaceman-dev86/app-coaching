'use client'

import { useMemo, useState, type FormEvent } from 'react'

import { Button } from '../ui'
import { DEMO_SLOTS, parisToday } from '../../lib/demoSlots'

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as const

function monthLabel(year: number, month: number) {
  const label = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(
    new Date(year, month, 1),
  )
  return label.charAt(0).toUpperCase() + label.slice(1)
}

function dateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function formatLong(key: string) {
  const [year, month, day] = key.split('-').map(Number)
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(year, month - 1, day))
}

export default function DemoBooking() {
  const today = parisToday()
  const [cursor, setCursor] = useState(() => {
    const [year, month] = today.split('-').map(Number)
    return { year, month: month - 1 }
  })
  const [picked, setPicked] = useState<string | null>(null)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [slot, setSlot] = useState(DEMO_SLOTS[2]?.value ?? '10:00')
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState<string | null>(null)

  const cells = useMemo(() => {
    const first = new Date(cursor.year, cursor.month, 1)
    const lead = (first.getDay() + 6) % 7
    const count = new Date(cursor.year, cursor.month + 1, 0).getDate()
    const days: Array<{ key: string; day: number } | null> = Array.from({ length: lead }, () => null)
    for (let day = 1; day <= count; day += 1) days.push({ key: dateKey(cursor.year, cursor.month, day), day })
    return days
  }, [cursor])

  const atCurrentMonth =
    cursor.year === Number(today.slice(0, 4)) && cursor.month === Number(today.slice(5, 7)) - 1

  function close() {
    if (pending) return
    setPicked(null)
    setError(null)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!picked) return
    setPending(true)
    setError(null)
    try {
      const response = await fetch('/api/demo-request', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ firstName, lastName, email, message, date: picked, time: slot }),
      })
      const body = (await response.json().catch(() => null)) as { error?: string } | null
      if (!response.ok) {
        setError(body?.error || 'Envoi impossible. Réessaie dans un instant.')
        return
      }
      const label = DEMO_SLOTS.find((item) => item.value === slot)?.label ?? slot
      setSent(`${formatLong(picked)} à ${label}`)
      setPicked(null)
      setFirstName('')
      setLastName('')
      setEmail('')
      setMessage('')
    } catch {
      setError('Envoi impossible. Réessaie dans un instant.')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          className="rounded-full px-3 py-1.5 text-sm font-bold text-[#341c44] hover:bg-[#f8f6fa] disabled:opacity-30"
          disabled={atCurrentMonth}
          onClick={() =>
            setCursor((current) => {
              const date = new Date(current.year, current.month - 1, 1)
              return { year: date.getFullYear(), month: date.getMonth() }
            })
          }
        >
          ←
        </button>
        <p className="text-sm font-extrabold text-[#341c44]">{monthLabel(cursor.year, cursor.month)}</p>
        <button
          type="button"
          className="rounded-full px-3 py-1.5 text-sm font-bold text-[#341c44] hover:bg-[#f8f6fa]"
          onClick={() =>
            setCursor((current) => {
              const date = new Date(current.year, current.month + 1, 1)
              return { year: date.getFullYear(), month: date.getMonth() }
            })
          }
        >
          →
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] font-extrabold text-[#9b6bb8]">
        {WEEKDAYS.map((label, index) => (
          <div key={`${label}-${index}`}>{label}</div>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((cell, index) => {
          if (!cell) return <div key={`empty-${index}`} />
          const past = cell.key < today
          return (
            <button
              key={cell.key}
              type="button"
              disabled={past}
              onClick={() => {
                setError(null)
                setPicked(cell.key)
              }}
              className={`h-10 rounded-xl text-sm font-semibold ${
                past
                  ? 'text-black/25'
                  : cell.key === today
                    ? 'bg-[#d6c4e8] text-[#341c44] hover:bg-[#9b6bb8]/30'
                    : 'text-[#341c44] hover:bg-[#f8f6fa]'
              }`}
            >
              {cell.day}
            </button>
          )
        })}
      </div>

      {sent ? (
        <p className="mt-4 text-center text-sm font-semibold text-[#341c44]">
          Demande envoyée pour le {sent}. Je te recontacte pour confirmer.
        </p>
      ) : null}

      {picked ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#341c44]/40 p-4" onClick={close}>
          <form
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-[0_16px_40px_rgba(52,28,68,0.18)]"
            onClick={(event) => event.stopPropagation()}
            onSubmit={submit}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-extrabold text-[#341c44]">{formatLong(picked)}</p>
                <p className="mt-0.5 text-xs text-black/55">Prénom, nom, et le créneau qui t’arrange.</p>
              </div>
              <button type="button" className="text-xs font-bold text-[#9b6bb8]" onClick={close}>
                Fermer
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1.5">
                <span className="text-xs font-semibold text-[#341c44]">Prénom</span>
                <input
                  required
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  className="h-11 rounded-xl bg-white px-3 text-sm ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#341c44]"
                />
              </label>
              <label className="grid gap-1.5">
                <span className="text-xs font-semibold text-[#341c44]">Nom</span>
                <input
                  required
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  className="h-11 rounded-xl bg-white px-3 text-sm ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#341c44]"
                />
              </label>
            </div>

            <label className="mt-3 grid gap-1.5">
              <span className="text-xs font-semibold text-[#341c44]">E-mail</span>
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="h-11 rounded-xl bg-white px-3 text-sm ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#341c44]"
              />
            </label>

            <label className="mt-3 grid gap-1.5">
              <span className="text-xs font-semibold text-[#341c44]">Créneau</span>
              <select
                required
                value={slot}
                onChange={(event) => setSlot(event.target.value)}
                className="h-11 rounded-xl bg-white px-3 text-sm ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#341c44]"
              >
                {DEMO_SLOTS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="mt-3 grid gap-1.5">
              <span className="text-xs font-semibold text-[#341c44]">Message</span>
              <textarea
                required
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                className="min-h-24 rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#341c44]"
              />
            </label>

            {error ? <p className="mt-3 text-sm font-semibold text-[#9b3b4a]">{error}</p> : null}

            <div className="mt-4">
              <Button type="submit" variant="gradient" disabled={pending} className="w-full px-5 py-3 text-sm">
                {pending ? 'Envoi…' : 'Valider'}
              </Button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  )
}
