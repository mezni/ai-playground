import { useState, type ReactNode } from 'react';

import { mockComponents } from '../data/mockComponents';
import { mockComponentRelationships } from '../data/mockComponentRelationships';
import type { ArchitectureComponent } from '../types/component';
import { ArchitectureComponentsContext } from './architectureComponentsContext';

export function ArchitectureComponentsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [components, setComponents] =
    useState<ArchitectureComponent[]>(mockComponents);

  const addComponent = (
    component: Omit<ArchitectureComponent, 'id'>,
  ) => {
    const projectComponents = components.filter(
      (item) => item.projectId === component.projectId,
    );

    const maxNumber = projectComponents.reduce((max, item) => {
      const number = Number(item.id.replace('CMP-', ''));
      return Number.isFinite(number) ? Math.max(max, number) : max;
    }, 0);

    const newComponent: ArchitectureComponent = {
      ...component,
      id: `CMP-${String(maxNumber + 1).padStart(3, '0')}`,
    };

    setComponents((current) => [...current, newComponent]);

    return newComponent;
  };

  const updateComponent = (
    id: string,
    updates: Partial<ArchitectureComponent>,
  ) => {
    setComponents((current) =>
      current.map((item) =>
        item.id === id ? { ...item, ...updates } : item,
      ),
    );
  };

  const deleteComponent = (id: string) => {
    setComponents((current) =>
      current.filter((item) => item.id !== id),
    );
  };

  const canDeleteComponent = (id: string) => {
    const dependents = components.filter((item) => {
      const relationship = mockComponentRelationships.find(
        (entry) => entry.componentId === item.id,
      );

      return relationship?.dependencies.includes(id);
    });

    return {
      allowed: dependents.length === 0,
      dependents,
    };
  };

  return (
    <ArchitectureComponentsContext.Provider
      value={{
        components,
        addComponent,
        updateComponent,
        deleteComponent,
        canDeleteComponent,
      }}
    >
      {children}
    </ArchitectureComponentsContext.Provider>
  );
}
