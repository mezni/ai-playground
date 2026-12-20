import { useState, type ReactNode } from 'react'

import { mockRequirements } from '../data/mockRequirements'
import type { Requirement } from '../types/requirement'
import {
  RequirementsContext,
  type RequirementData,
} from './requirementsContext'

export function RequirementsProvider({
  children,
}: {
  children: ReactNode
}) {
  const [requirements, setRequirements] =
    useState<Requirement[]>(mockRequirements)

  const addRequirement = (data: RequirementData) => {
    const highestId = requirements.reduce((highest, requirement) => {
      const numericId = Number(requirement.id.replace('REQ-', ''))
      return Math.max(highest, numericId)
    }, 0)

    const newRequirement: Requirement = {
      ...data,
      id: `REQ-${String(highestId + 1).padStart(3, '0')}`,
      createdAt: new Date().toISOString().slice(0, 10),
    }

    setRequirements((current) => [newRequirement, ...current])

    return newRequirement
  }

  const updateRequirement = (id: string, data: RequirementData) => {
    setRequirements((current) =>
      current.map((requirement) =>
        requirement.id === id
          ? { ...requirement, ...data }
          : requirement,
      ),
    )
  }

  return (
    <RequirementsContext.Provider
      value={{ requirements, addRequirement, updateRequirement }}
    >
      {children}
    </RequirementsContext.Provider>
  )
}
