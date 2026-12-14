
import { toast } from "sonner";
import type { Project } from "@/features/dashboard/types/project";
import { updateProject } from "@/features/projects/data/project-store";
import { ProjectForm } from "./ProjectForm";

interface EditProjectDialogProps {
  project: Project;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditProjectDialog({
  project,
  open,
  onOpenChange,
}: EditProjectDialogProps) {
  if (!open) return null;

  function handleSubmit(values: {
    name: string;
    description: string;
    type: NonNullable<Project["type"]>;
  }) {
    const updated = updateProject(project.id, values);

    if (!updated) {
      toast.error("Project could not be found.");
      return;
    }

    toast.success("Project updated successfully.");
    onOpenChange(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-project-title"
        className="w-full max-w-lg rounded-xl bg-background p-6 shadow-xl"
      >
        <h2 id="edit-project-title" className="mb-2 text-lg font-semibold">
          Edit project
        </h2>
        <p className="mb-6 text-sm text-muted-foreground">
          Update the project information.
        </p>

        <ProjectForm
          key={project.id}
          initialValues={{
            name: project.name,
            description: project.description,
            type: project.type ?? "other",
          }}
          submitLabel="Save changes"
          onSubmit={handleSubmit}
          onCancel={() => onOpenChange(false)}
        />
      </div>
    </div>
  );
}

