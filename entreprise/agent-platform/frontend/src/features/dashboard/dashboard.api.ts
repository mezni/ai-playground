import type { DashboardSummary } from "./dashboard.types";

export class DashboardApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "DashboardApiError";
  }
}

export async function getDashboardSummary(
  signal?: AbortSignal,
): Promise<DashboardSummary> {
  let response: Response;
  try {
    response = await fetch("/api/v1/dashboard/summary", {
      method: "GET",
      credentials: "include",
      headers: { Accept: "application/json" },
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new DashboardApiError("The dashboard service could not be reached.", 0);
  }

  if (!response.ok) {
    const message =
      response.status === 401
        ? "Your session has expired. Sign in again to view your dashboard."
        : response.status === 403
          ? "You are not authorized to view this dashboard."
          : response.status >= 500
            ? "The dashboard service is temporarily unavailable."
            : "The dashboard request could not be completed.";
    throw new DashboardApiError(message, response.status);
  }

  return (await response.json()) as DashboardSummary;
}
