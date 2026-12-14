import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { deleteProject } from "../api/projects.js";
import ProjectTable from "../components/projects/ProjectTable.jsx";

export default function ProjectsPage() {
  const { projects, reload } = useOutletContext();
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const shown = projects.filter((p) => `${p.name} ${p.code} ${p.business_owner}`.toLowerCase().includes(query.toLowerCase()));
  const remove = (id) => deleteProject(id).then(reload).catch((e) => setError(e.message));
  return (
    <>
      <div className="card">
        <h1>Projects</h1>
        <input type="search" aria-label="Filter projects" placeholder="Filter by name, code or owner…" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <ProjectTable projects={shown} onDelete={remove} />
    </>
  );
}
