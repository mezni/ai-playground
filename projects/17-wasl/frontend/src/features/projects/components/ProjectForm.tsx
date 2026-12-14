
import { useState, type FormEvent } from "react";
import type { ProjectType } from "@/features/dashboard/types/project";

export interface ProjectFormValues {
  name: string;
  description: string;
  type: ProjectType;
}

interface ProjectFormProps {
  initialValues?: ProjectFormValues;
  submitLabel: string;
  onSubmit: (values: ProjectFormValues) => void;
  onCancel: () => void;
}

const projectTypes: { value: ProjectType; label: string }[] = [
  { value: "web_application", label: "Web Application" },
  { value: "mobile_application", label: "Mobile Application" },
  { value: "api_backend", label: "API / Backend" },
  { value: "data_platform", label: "Data Platform" },
  { value: "ai_ml", label: "AI / Machine Learning" },
  { value: "enterprise_solution", label: "Enterprise Solution" },
  { value: "other", label: "Other" },
];

export function ProjectForm({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}: ProjectFormProps) {
  const [name, setName] = useState(initialValues?.name ?? "");
  const [description, setDescription] = useState(
    initialValues?.description ?? "",
  );
  const [type, setType] = useState<ProjectType | "">(
    initialValues?.type ?? "",
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: Record<string, string> = {};
    const trimmedName = name.trim();

    if (trimmedName.length < 3 || trimmedName.length > 100) {
      nextErrors.name = "Name must be between 3 and 100 characters.";
    }

    if (description.length > 500) {
      nextErrors.description = "Description cannot exceed 500 characters.";
    }

    if (!type) {
      nextErrors.type = "Please select a project type.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      name: trimmedName,
      description: description.trim(),
      type: type as ProjectType,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="project-name" className="text-sm font-medium">
          Project name <span className="text-red-500">*</span>
        </label>
        <input
          id="project-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={100}
          className="w-full rounded-md border px-3 py-2 text-sm"
          placeholder="Enter project name"
        />
        {errors.name && (
          <p className="text-sm text-red-600">{errors.name}</p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="project-description" className="text-sm font-medium">
          Description
        </label>
        <textarea
          id="project-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={500}
          rows={4}
          className="w-full rounded-md border px-3 py-2 text-sm"
          placeholder="Describe the project"
        />
        <p className="text-xs text-muted-foreground">
          {description.length}/500 characters
        </p>
        {errors.description && (
          <p className="text-sm text-red-600">{errors.description}</p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="project-type" className="text-sm font-medium">
          Project type <span className="text-red-500">*</span>
        </label>
        <select
          id="project-type"
          value={type}
          onChange={(event) => setType(event.target.value as ProjectType)}
          className="w-full rounded-md border px-3 py-2 text-sm"
        >
          <option value="">Select project type</option>
          {projectTypes.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        {errors.type && (
          <p className="text-sm text-red-600">{errors.type}</p>
        )}
      </div>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border px-4 py-2 text-sm"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

