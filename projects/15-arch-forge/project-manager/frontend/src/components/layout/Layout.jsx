import { useCallback, useEffect, useState } from "react";
import { Navigate, NavLink, Outlet, useNavigate } from "react-router-dom";
import { listProjects } from "../../api/projects.js";
import { getToken, setToken } from "../../api/client.js";

export default function Layout() {
  const [projects, setProjects] = useState([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const reload = useCallback(
    () => listProjects().then((list) => { setProjects(list); setError(""); }).catch((e) => setError(e.message)),
    []
  );
  useEffect(() => { if (getToken()) reload(); }, [reload]);
  if (!getToken()) return <Navigate to="/login" replace />;

  return (
    <>
      <header>
        <strong>Workspace</strong>
        <input type="search" aria-label="Search projects" placeholder="Search projects" value={query}
          onChange={(e) => { setQuery(e.target.value); navigate("/projects"); }} />
        <button onClick={() => navigate("/projects/new")}>+ New</button>
        <button className="link" onClick={() => { setToken(null); navigate("/login"); }}>Sign out</button>
      </header>
      <div className="shell">
        <nav>
          <NavLink to="/projects" end>Projects</NavLink>
          {projects.map((p) => <NavLink key={p.id} to={`/projects/${p.id}`}>{p.name}</NavLink>)}
        </nav>
        <main>
          {error && <p className="error" role="alert">{error}</p>}
          <Outlet context={{ projects, query, reload }} />
        </main>
      </div>
    </>
  );
}
