import { CoachSegmentLoading } from '@/src/components/ui/CoachSegmentLoading'

/** Transition — le shell admin (layout) reste monté. */
export default function AdminLoading() {
  return <CoachSegmentLoading label="Chargement…" />
}
