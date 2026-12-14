import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";

interface ErrorStateProps {
  title?: string;
  message: string;
  action?: ReactNode;
}

export function ErrorState({
  title = "Something went wrong",
  message,
  action,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex min-h-48 flex-col items-center justify-center rounded-lg border border-red-200 bg-red-50 p-8 text-center"
    >
      <AlertCircle className="mb-3 h-6 w-6 text-red-600" />

      <h3 className="font-semibold text-red-900">{title}</h3>

      <p className="mt-2 max-w-md text-sm text-red-800">
        {message}
      </p>

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
