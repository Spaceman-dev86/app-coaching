import type { ComponentType } from 'react'

import {
  SoftIconChat,
  SoftIconDrive,
  SoftIconDumbbell,
  SoftIconHabits,
  SoftIconNutrition,
  SoftIconPlay,
  type SoftIconProps,
} from '@/src/components/design/clientPortalSoftIcons'
import { CLIENT_PORTAL_MODULE_PILLS } from '@/src/lib/design/clientPortalInventory'

export type SoftIconComp = ComponentType<SoftIconProps>

/** Soft-3D module → picto (couleurs génériques, jamais brand). */
export function clientPortalModuleSoftIcon(moduleId: string): SoftIconComp {
  switch (moduleId) {
    case 'fitness':
      return SoftIconDumbbell
    case 'nutrition':
      return SoftIconNutrition
    case 'drive':
      return SoftIconDrive
    case 'messaging':
      return SoftIconChat
    case 'habits':
      return SoftIconHabits
    case 'on_demand':
      return SoftIconPlay
    default:
      return SoftIconChat
  }
}

export function clientPortalModuleLabel(moduleId: string): string {
  return CLIENT_PORTAL_MODULE_PILLS.find((x) => x.id === moduleId)?.label ?? moduleId
}
