import { WORKSPACE_HEADER, WORKSPACE_STORAGE_KEY } from "./types";

export function getWorkspaceId(): string {
  if (typeof window === "undefined") return "";
  const existing = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
  if (existing) return existing;
  const id = crypto.randomUUID();
  window.localStorage.setItem(WORKSPACE_STORAGE_KEY, id);
  return id;
}

export function workspaceHeaders(json = true): HeadersInit {
  const headers: Record<string, string> = {
    [WORKSPACE_HEADER]: getWorkspaceId(),
  };
  if (json) headers["Content-Type"] = "application/json";
  return headers;
}

export async function apiFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set(WORKSPACE_HEADER, getWorkspaceId());
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(input, { ...init, headers });
}
