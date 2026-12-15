/** Créneaux proposés pour une démo, heure de Paris. */
export const DEMO_SLOTS = Array.from({ length: 19 }, (_, index) => {
  const minutes = 9 * 60 + index * 30
  const hour = Math.floor(minutes / 60)
  const minute = minutes % 60
  const value = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
  return { value, label: `${hour} h ${String(minute).padStart(2, '0')}` }
})

export function isDemoSlot(value: string) {
  return DEMO_SLOTS.some((slot) => slot.value === value)
}

export function parisToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date())
}
