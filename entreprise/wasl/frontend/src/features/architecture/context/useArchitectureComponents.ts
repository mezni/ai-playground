import { useContext } from 'react';

import { ArchitectureComponentsContext } from './architectureComponentsContext';

export function useArchitectureComponents() {
  const context = useContext(ArchitectureComponentsContext);

  if (!context) {
    throw new Error(
      'useArchitectureComponents must be used inside ArchitectureComponentsProvider',
    );
  }

  return context;
}
