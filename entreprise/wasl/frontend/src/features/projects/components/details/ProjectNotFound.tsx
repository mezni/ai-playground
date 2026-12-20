import { useNavigate } from "react-router-dom"

export function ProjectNotFound() {
  const navigate = useNavigate()

  return (
    <div className="project-not-found">
      <h1>Project not found</h1>

      <p>
        The project you're looking for doesn't exist
        or may have been deleted.
      </p>

      <button onClick={() => navigate("/projects")}>
        Back to Projects
      </button>
    </div>
  )
}