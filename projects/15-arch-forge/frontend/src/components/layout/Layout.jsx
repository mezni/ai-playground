import { useCallback, useEffect, useState } from "react";
import { Link, Navigate, NavLink, Outlet, useLocation, useMatch, useNavigate } from "react-router-dom";
import { listProjects } from "../../api/projects.js";
import { getToken, setToken } from "../../api/client.js";
import { downloadSpec, filled } from "../../lib/spec.js";

const STEPS = [["", "Create Project"], ["context", "Define Business Context"], ["requirements", "Capture Requirements"]];

export default function Layout() {
  const [projects, setProjects] = useState([]);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const match = useMatch("/projects/:id/*");
  const routeId = match && match.params.id !== "new" ? match.params.id : null;
  const reload = useCallback(
    () => listProjects().then((list) => { setProjects(list); setError(""); }).catch((e) => setError(e.message)),
    []
  );
  useEffect(() => { if (getToken()) reload(); }, [reload]);
  useEffect(() => { setOpen(false); if (routeId) localStorage.setItem("activeProject", routeId); }, [pathname, routeId]);
  if (!getToken()) return <Navigate to="/login" replace />;

  const find = (id) => projects.find((p) => String(p.id) === id);
  const active = find(routeId) || find(localStorage.getItem("activeProject")) || projects[0];
  const percent = active ? filled(active) * 20 : 0;
  const stepIndex = STEPS.findIndex(([path]) => path === (match?.params["*"] || ""));

  return (
    <div className="app">
      <aside className={open ? "side open" : "side"}>
        <Link className="brand" to="/"><span>◆</span><div><b>Arch Forge</b><small>Architecture intake</small></div></Link>
        <p className="label">Workspace</p>
        <NavLink className="navlink" to="/" end>Home</NavLink>
        <NavLink className="navlink" to="/projects" end>Projects <em>{projects.length}</em></NavLink>
        <p className="label">Active project <Link to="/projects/new">+ New</Link></p>
        {active ? (
          <>
            <div className="active-card">
              <div><span className="badge">{active.code}</span><em>{percent}%</em></div>
              <b>{active.name}</b>
              <small>{active.category}</small>
              <progress max="100" value={percent} aria-label="Business context completeness" />
            </div>
            <div className="steps">
              {STEPS.map(([path, label], i) => (
                <NavLink key={path} className="navlink" end to={`/projects/${active.id}${path && "/" + path}`}>
                  <span><i>0{i + 1}.</i> {label}</span>
                </NavLink>
              ))}
            </div>
          </>
        ) : <small>No project yet.</small>}
        <button className="ghost bottom" onClick={() => { setToken(null); localStorage.removeItem("activeProject"); navigate("/login"); }}>Sign out</button>
      </aside>
      {open && <div className="backdrop" onClick={() => setOpen(false)} />}
      <div className="stage">
        <div className="topbar">
          <button className="ghost menu" aria-label="Open navigation" onClick={() => setOpen(true)}>☰</button>
          <div className="crumbs">
            <Link to="/projects">Projects</Link>
            {routeId && active && <> › {active.name} › <b>0{stepIndex + 1}. {STEPS[stepIndex]?.[1]}</b></>}
          </div>
          {active && (
            <select aria-label="Active project" value={active.id} onChange={(e) => navigate(`/projects/${e.target.value}`)}>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.code} — {p.name}</option>)}
            </select>
          )}
          <button onClick={() => navigate("/projects/new")}>+ New project</button>
          {active && <button className="ghost" onClick={() => downloadSpec(active).catch((e) => setError(e.message))}>Export .MD</button>}
        </div>
        <main>
          {error && <p className="error" role="alert">{error}</p>}
          <Outlet context={{ projects, reload, active }} />
        </main>
      </div>
    </div>
  );
}
