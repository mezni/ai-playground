import { useContext } from 'react'

import { RequirementsContext } from './requirementsContext'

export function useRequirements() {
  const context = useContext(RequirementsContext)

  if (!context) {
    throw new Error(
      'useRequirements must be used within RequirementsProvider',
    )
  }

  return context
}
