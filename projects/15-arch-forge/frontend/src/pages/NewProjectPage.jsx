import { useNavigate, useOutletContext } from "react-router-dom";
import { createProject } from "../api/projects.js";
import ProjectForm, { STEP1 } from "../components/projects/ProjectForm.jsx";

export default function NewProjectPage() {
  const { reload } = useOutletContext();
  const navigate = useNavigate();
  async function create(data) {
    const project = await createProject(data);
    await reload();
    navigate(`/projects/${project.id}/context`);
  }
  return (
    <>
      <div className="card head"><div><span className="badge">STAGE 01</span><h1>Create Project</h1></div></div>
      <ProjectForm keys={STEP1} submitLabel="Create and define context" onSubmit={create} onCancel={() => navigate("/projects")} />
    </>
  );
}
