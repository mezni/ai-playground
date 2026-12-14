import { Link } from "react-router-dom";
import ConfirmButton from "../ConfirmButton.jsx";

export default function ProjectTable({ projects, onDelete }) {
  if (!projects.length) return <p className="card">No projects to show.</p>;
  return (
    <ul>
      {projects.map((p) => (
        <li key={p.id}>
          <b>{p.code}</b>
          <Link className="grow" to={`/projects/${p.id}`}>{p.name}</Link>
          <span>{p.category}</span>
          <span>{new Date(p.created_at).toLocaleDateString()}</span>
          <ConfirmButton onConfirm={() => onDelete(p.id)} />
        </li>
      ))}
    </ul>
  );
}
