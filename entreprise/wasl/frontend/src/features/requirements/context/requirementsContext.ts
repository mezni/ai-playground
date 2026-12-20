import { createContext } from 'react'

import type { Requirement } from '../types/requirement'

export type RequirementData = Omit<Requirement, 'id' | 'createdAt'>

export interface RequirementsContextValue {
  requirements: Requirement[]
  addRequirement: (data: RequirementData) => Requirement
  updateRequirement: (id: string, data: RequirementData) => void
}

export const RequirementsContext =
  createContext<RequirementsContextValue | undefined>(undefined)
