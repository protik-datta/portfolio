import type { Portfolio } from "@/lib/portfolio";
import { adminBasePath } from "../paths";

export type SavedContent = {
  content: Portfolio;
  revision: number;
  updatedAt?: string;
};

export class AdminRequestError extends Error {
  constructor(message: string, readonly sessionExpired: boolean) {
    super(message);
  }
}

export async function adminRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(adminBasePath + "/api" + path, init);
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    const fields = Array.isArray(payload.fields)
      ? payload.fields.map(
          ({ path, message }: { path: string; message: string }) =>
            [path, message].filter(Boolean).join(" — "),
        )
      : [];
    throw new AdminRequestError(
      fields.length
        ? fields.join("\n")
        : payload.error || "The request failed. Try again.",
      response.status === 401 && path !== "/login",
    );
  }
  return response.status === 204 ? (undefined as T) : response.json();
}

export function jsonRequest(method: string, body: unknown): RequestInit {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}
