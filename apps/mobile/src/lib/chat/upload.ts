import { useSyncExternalStore } from "react";
import { ApiError, fallbackMessage, kindForStatus, type ApiClient } from "../api";
import type { Message } from "../api/types";
import type { LocalUpload } from "./message-cache";

/**
 * Chat file uploads. `fetch` reports no upload progress in React Native, so
 * uploads use XMLHttpRequest (same session cookie, `withCredentials` off) and
 * publish progress per pending message to a small store the row subscribes
 * to; progress never goes through the query cache (it would re-render the
 * whole timeline 10 times a second).
 */

const progress = new Map<string, number>();
const listeners = new Set<() => void>();

export const uploadProgress = {
  clear(clientId: string) {
    if (progress.delete(clientId)) listeners.forEach((listener) => listener());
  },
  get: (clientId: string) => progress.get(clientId) ?? 0,
  set(clientId: string, value: number) {
    const rounded = Math.round(Math.min(1, Math.max(0, value)) * 100) / 100;
    if (progress.get(clientId) === rounded) return;
    progress.set(clientId, rounded);
    listeners.forEach((listener) => listener());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

/** 0…1 for one pending upload. */
export function useUploadProgress(clientId: string | undefined) {
  return useSyncExternalStore(uploadProgress.subscribe, () => (clientId ? uploadProgress.get(clientId) : 0));
}

export interface UploadOptions {
  clientId: string;
  file: LocalUpload;
  roomId: string;
  signal?: AbortSignal;
  text?: string;
  threadId?: string | null;
  /** Default 5 minutes: 25 MB on a slow link. */
  timeoutMs?: number;
}

/** `POST /api/messaging/rooms/[roomId]/uploads` (multipart: file, text, threadId). */
export async function uploadChatFile(api: ApiClient, options: UploadOptions): Promise<Message> {
  const headers = await api.authHeaders();
  const form = new FormData();
  // React Native's FormData streams a local file from { uri, name, type }.
  form.append("file", { name: options.file.name, type: options.file.mimeType || "application/octet-stream", uri: options.file.uri } as unknown as Blob);
  if (options.text?.trim()) form.append("text", options.text.trim());
  if (options.threadId) form.append("threadId", options.threadId);

  uploadProgress.set(options.clientId, 0);
  return new Promise<Message>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${api.baseUrl}/api/messaging/rooms/${encodeURIComponent(options.roomId)}/uploads`);
    xhr.withCredentials = false;
    xhr.timeout = options.timeoutMs ?? 5 * 60_000;
    xhr.setRequestHeader("accept", "application/json");
    for (const [name, value] of Object.entries(headers)) xhr.setRequestHeader(name, value);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) uploadProgress.set(options.clientId, event.loaded / event.total);
    };
    const fail = (error: ApiError) => {
      uploadProgress.clear(options.clientId);
      reject(error);
    };
    xhr.onerror = () => fail(new ApiError("network", fallbackMessage("network")));
    xhr.ontimeout = () => fail(new ApiError("timeout", fallbackMessage("timeout")));
    xhr.onabort = () => fail(new ApiError("aborted", fallbackMessage("aborted")));
    xhr.onload = () => {
      let body: { code?: string; data?: { message?: Message }; error?: string; message?: string } | undefined;
      try {
        body = xhr.responseText ? JSON.parse(xhr.responseText) : undefined;
      } catch {
        body = undefined;
      }
      if (xhr.status >= 200 && xhr.status < 300 && body?.data?.message) {
        uploadProgress.set(options.clientId, 1);
        uploadProgress.clear(options.clientId);
        resolve(body.data.message);
        return;
      }
      const kind = xhr.status >= 200 && xhr.status < 300 ? "server" : kindForStatus(xhr.status);
      fail(new ApiError(kind, body?.message || fallbackMessage(kind), { code: body?.error ?? body?.code, status: xhr.status }));
    };
    options.signal?.addEventListener("abort", () => xhr.abort());
    xhr.send(form);
  });
}
