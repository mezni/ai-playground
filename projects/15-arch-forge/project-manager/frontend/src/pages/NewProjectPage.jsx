import { useNavigate, useOutletContext } from "react-router-dom";
import { createProject } from "../api/projects.js";
import ProjectForm from "../components/projects/ProjectForm.jsx";

export default function NewProjectPage() {
  const { reload } = useOutletContext();
  const navigate = useNavigate();
  async function create(data) {
    await createProject(data);
    await reload();
    navigate("/projects");
  }
  return (
    <>
      <h1>New project</h1>
      <ProjectForm submitLabel="Create project" onSubmit={create} onCancel={() => navigate("/projects")} />
    </>
  );
}
