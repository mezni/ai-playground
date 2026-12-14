import { useEffect, useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import { getProject, updateProject } from "../api/projects.js";
import ProjectForm, { FIELDS } from "../components/projects/ProjectForm.jsx";
import RuleList from "../components/rules/RuleList.jsx";

const TABS = [
  { name: "Overview" },
  { name: "Business rules", type: "business", prefix: "BR" },
  { name: "Functional rules", type: "functional", prefix: "FR" },
  { name: "Non-functional rules", type: "non_functional", prefix: "NFR" },
];

export default function ProjectDetailPage() {
  const { id } = useParams();
  return <Detail key={id} id={id} />;
}

function Detail({ id }) {
  const { reload } = useOutletContext();
  const [project, setProject] = useState(null);
  const [tab, setTab] = useState(TABS[0]);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { getProject(id).then(setProject).catch((e) => setError(e.message)); }, [id]);

  if (!project) return <p>{error || "Loading…"}</p>;

  async function save(data) {
    setProject(await updateProject(id, data));
    await reload();
    setEditing(false);
  }

  return (
    <>
      <h1>{project.name}</h1>
      <p>{project.code} · {project.category}</p>
      <div className="tabs">
        {TABS.map((t) => <button key={t.name} className={t === tab ? "" : "link"} onClick={() => setTab(t)}>{t.name}</button>)}
      </div>
      {tab.type ? (
        <RuleList key={tab.type} projectId={id} type={tab.type} prefix={tab.prefix} />
      ) : editing ? (
        <ProjectForm initial={project} submitLabel="Save changes" onSubmit={save} onCancel={() => setEditing(false)} />
      ) : (
        <div className="card">
          {FIELDS.slice(3).map(([key, label]) => (
            <div key={key}><h3>{label}</h3><p>{project[key] || "Not defined"}</p></div>
          ))}
          <button onClick={() => setEditing(true)}>Edit project</button>
        </div>
      )}
    </>
  );
}
