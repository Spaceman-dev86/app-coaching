import type { CalendarEventRow, RdvModality, RdvStatus } from '../calendar/rdv'

export type CoachRdvEvent = {
  id: string
  title: string
  starts_at: string | null
  ends_at: string | null
  modality: RdvModality | null
  location: string | null
  status: RdvStatus
  notes: string | null
  client_message: string | null
  dateIso: string
}

/** Map row → payload sérialisable pour le calendrier Coach (client). */
export function toCoachRdvEvent(
  ev: Pick<
    CalendarEventRow,
    | 'id'
    | 'title'
    | 'starts_at'
    | 'ends_at'
    | 'modality'
    | 'location'
    | 'status'
    | 'notes'
    | 'client_message'
  >,
  dateIso: string
): CoachRdvEvent {
  return {
    id: ev.id,
    title: ev.title?.trim() || 'RDV',
    starts_at: ev.starts_at,
    ends_at: ev.ends_at,
    modality: ev.modality,
    location: ev.location,
    status: ev.status,
    notes: ev.notes,
    client_message: ev.client_message,
    dateIso,
  }
}
