import { useState } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";
import { updateProject } from "../api/projects.js";
import ProjectForm, { STEP1 } from "../components/projects/ProjectForm.jsx";
import RuleList from "../components/rules/RuleList.jsx";
import { CONTEXT_KEYS, RULE_GROUPS, filled } from "../lib/spec.js";

export default function ProjectDetailPage() {
  const { id, step = "" } = useParams();
  const { projects, reload } = useOutletContext();
  const navigate = useNavigate();
  const [tab, setTab] = useState(RULE_GROUPS[0]);
  const project = projects.find((p) => String(p.id) === id);
  if (!project) return <p>Loading, or project not found.</p>;

  const save = (next) => async (data) => {
    await updateProject(id, data);
    await reload();
    navigate(next);
  };
  const [stage, title] = step === "requirements" ? ["03", "Capture Requirements"]
    : step === "context" ? ["02", "Define Business Context"] : ["01", "Create Project"];

  return (
    <>
      <div className="card head">
        <div><span className="badge">STAGE {stage}</span><h1>{title}</h1></div>
        {step === "context" && <span className="badge">{filled(project)}/5 sections</span>}
      </div>
      {step === "requirements" ? (
        <>
          <div className="tabs">
            {RULE_GROUPS.map((g) => <button key={g[1]} className={g === tab ? "" : "ghost"} onClick={() => setTab(g)}>{g[0]}</button>)}
          </div>
          <RuleList key={id + tab[1]} projectId={id} type={tab[1]} prefix={tab[2]} />
        </>
      ) : step === "context" ? (
        <ProjectForm key={id + step} keys={CONTEXT_KEYS} initial={project} submitLabel="Save and capture requirements" onSubmit={save(`/projects/${id}/requirements`)} />
      ) : (
        <ProjectForm key={id} keys={STEP1} initial={project} submitLabel="Save and continue" onSubmit={save(`/projects/${id}/context`)} />
      )}
    </>
  );
}
