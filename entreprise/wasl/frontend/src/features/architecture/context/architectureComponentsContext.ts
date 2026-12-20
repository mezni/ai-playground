import { createContext } from 'react';

import type { ArchitectureComponent } from '../types/component';

export interface ArchitectureComponentsContextValue {
  components: ArchitectureComponent[];
  addComponent: (
    component: Omit<ArchitectureComponent, 'id'>,
  ) => ArchitectureComponent;
  updateComponent: (
    id: string,
    updates: Partial<ArchitectureComponent>,
  ) => void;
  deleteComponent: (id: string) => void;
  canDeleteComponent: (id: string) => {
    allowed: boolean;
    dependents: ArchitectureComponent[];
  };
}

export const ArchitectureComponentsContext =
  createContext<ArchitectureComponentsContextValue | undefined>(
    undefined,
  );
