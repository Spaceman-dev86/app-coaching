import type { ReactNode } from 'react'

import { CoachComingSoonGate } from '@/src/components/coach/ComingSoonZone'

export const dynamic = 'force-dynamic'

export default function NutritionLayout({ children }: { children: ReactNode }) {
  return <CoachComingSoonGate title="Nutrition">{children}</CoachComingSoonGate>
}
