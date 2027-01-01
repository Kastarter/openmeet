import { workspaceFetch } from "@/lib/workspaces/browser";

export interface ApiEnvelope<T> {
  data?: T;
  error?: string;
  message?: string;
  ok: boolean;
}

export class MessagingRequestError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "MessagingRequestError";
    this.status = status;
  }
}

export async function apiJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await workspaceFetch(path, {
    ...init,
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });
  const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;
  if (!response.ok || !payload?.ok || payload.data === undefined) {
    throw new MessagingRequestError(
      payload?.message ?? "The messaging request failed.",
      response.status,
    );
  }
  return payload.data;
}
