import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { deleteProject } from "../api/projects.js";
import ProjectTable from "../components/projects/ProjectTable.jsx";

export default function ProjectsPage() {
  const { projects, query, reload } = useOutletContext();
  const [error, setError] = useState("");
  const shown = projects.filter((p) => `${p.name} ${p.code}`.toLowerCase().includes(query.toLowerCase()));
  const remove = (id) => deleteProject(id).then(reload).catch((e) => setError(e.message));
  return (
    <>
      <h1>Projects</h1>
      {error && <p className="error">{error}</p>}
      <ProjectTable projects={shown} onDelete={remove} />
    </>
  );
}
