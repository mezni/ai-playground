import { useNavigate } from "react-router";
import { toast } from "sonner";
import { createProject } from "@/features/projects/data/project-store";
import { ProjectForm } from "./ProjectForm";

interface CreateProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateProjectDialog({
  open,
  onOpenChange,
}: CreateProjectDialogProps) {
  const navigate = useNavigate();

  if (!open) return null;

  function handleSubmit(values: {
    name: string;
    description: string;
    type: "web_application" | "mobile_application" | "api_backend" |
      "data_platform" | "ai_ml" | "enterprise_solution" | "other";
  }) {
    const project = createProject(values);

    toast.success("Project created successfully.");
    onOpenChange(false);
    navigate(`/projects/${project.id}/overview`);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-project-title"
        className="w-full max-w-lg rounded-xl bg-background p-6 shadow-xl"
      >
        <h2 id="create-project-title" className="mb-2 text-lg font-semibold">
          Create project
        </h2>
        <p className="mb-6 text-sm text-muted-foreground">
          Enter the basic information for your new project.
        </p>

        <ProjectForm
          submitLabel="Create project"
          onSubmit={handleSubmit}
          onCancel={() => onOpenChange(false)}
        />
      </div>
    </div>
  );
}
