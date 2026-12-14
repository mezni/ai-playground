import { Link, useOutletContext } from "react-router-dom";
import { filled } from "../lib/spec.js";

export default function HomePage() {
  const { projects, active } = useOutletContext();
  const average = projects.length ? Math.round(projects.reduce((sum, p) => sum + filled(p) * 20, 0) / projects.length) : 0;
  const base = active ? `/projects/${active.id}` : "/projects/new";
  const steps = [
    ["Create Project", "Name, category and ownership.", base],
    ["Define Business Context", "Problem, objectives, stakeholders and constraints.", active ? `${base}/context` : base],
    ["Capture Requirements", "Business, functional and non-functional rules.", active ? `${base}/requirements` : base],
  ];
  return (
    <>
      <div className="card">
        <h1>Welcome</h1>
        <p>Capture the business context and requirements before you write code.</p>
      </div>
      <div className="grid">
        <div className="card"><small>Projects</small><strong>{projects.length}</strong></div>
        <div className="card"><small>Average context completeness</small><strong>{average}%</strong></div>
      </div>
      <div className="grid">
        {steps.map(([title, text, to], i) => (
          <Link className="card" key={title} to={to}><span className="badge">0{i + 1}</span><b>{title}</b><small>{text}</small></Link>
        ))}
      </div>
    </>
  );
}
