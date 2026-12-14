
import { useEffect, useState } from "react";
import type { Project } from "@/features/dashboard/types/project";
import { getProjects } from "../data/project-store";

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>(getProjects);

  useEffect(() => {
    const refresh = () => setProjects(getProjects());

    window.addEventListener("wasl:projects-updated", refresh);

    return () => {
      window.removeEventListener("wasl:projects-updated", refresh);
    };
  }, []);

  return projects;
}

