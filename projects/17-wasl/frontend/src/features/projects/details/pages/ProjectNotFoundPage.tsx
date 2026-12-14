
import { FolderSearch } from "lucide-react";
import { Link } from "react-router";

export default function ProjectNotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="rounded-full bg-slate-100 p-4 text-slate-500">
        <FolderSearch size={32} />
      </div>

      <h1 className="mt-5 text-xl font-semibold text-slate-900">
        Project not found
      </h1>

      <p className="mt-2 max-w-md text-sm text-slate-500">
        This project does not exist or is no longer available.
      </p>

      <Link
        to="/projects"
        className="mt-6 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
      >
        Back to projects
      </Link>
    </div>
  );
}

