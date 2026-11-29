import { Directory, File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { useEffect, useState } from "react";
import type { ApiClient } from "../api";
import { serverUrl } from "../urls";
import { proxyFileId } from "./message-content";

/**
 * Opening chat files: downloads through the portal's authenticated proxy
 * into the cache (once per file id), then hands them to Quick Look / the
 * Android viewer, or the share sheet.
 */

function safeName(name: string) {
  return name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").slice(0, 120) || "file";
}

export async function downloadChatFile(api: ApiClient, url: string, name: string, onProgress?: (fraction: number) => void): Promise<File> {
  const id = proxyFileId(url);
  const absolute = id ? serverUrl(api.baseUrl, url) : null;
  // The session cookie goes only to the server's own file proxy.
  if (!id || !absolute) throw new Error("That file link isn't on this server.");
  const folder = new Directory(Paths.cache, "chat-files", safeName(id));
  const target = new File(folder, safeName(name));
  if (target.exists && target.size > 0) return target;
  if (!folder.exists) folder.create({ idempotent: true, intermediates: true });
  return File.downloadFileAsync(absolute, target, {
    headers: await api.authHeaders(),
    idempotent: true,
    onProgress: onProgress
      ? ({ bytesWritten, totalBytes }) => {
          if (totalBytes > 0) onProgress(bytesWritten / totalBytes);
        }
      : undefined,
  });
}

/** Quick Look on iOS, an installed viewer on Android; falls back to the share sheet. */
export async function previewChatFile(file: File, mimeType?: string | null) {
  if (await file.canPreview().catch(() => false)) {
    await File.preview(file, mimeType ? { mimeType } : undefined);
    return;
  }
  await shareChatFile(file, mimeType);
}

export async function shareChatFile(file: File, mimeType?: string | null) {
  if (!(await Sharing.isAvailableAsync())) throw new Error("Sharing isn't available on this device.");
  await Sharing.shareAsync(file.uri, { dialogTitle: file.name, mimeType: mimeType ?? undefined, UTI: undefined });
}

/** Session cookie for authenticated image requests (expo-image `source.headers`). */
const resolvedHeaders = new WeakMap<ApiClient, Record<string, string>>();

export function useAuthHeaders(api: ApiClient) {
  const [headers, setHeaders] = useState<Record<string, string> | null>(() => resolvedHeaders.get(api) ?? null);
  useEffect(() => {
    let cancelled = false;
    void api.authHeaders().then((value) => {
      resolvedHeaders.set(api, value);
      if (!cancelled) setHeaders((current) => (current && current.cookie === value.cookie ? current : value));
    });
    return () => {
      cancelled = true;
    };
  }, [api]);
  return headers;
}
