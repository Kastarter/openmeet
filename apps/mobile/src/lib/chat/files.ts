import { Directory, File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { useEffect, useState } from "react";
import type { ApiClient } from "../api";
import { serverUrl } from "../urls";
import { proxyFileId } from "./message-content";

// A file id or name does not grant access. Reauthorize every preview and
// keep the destination local to one download, even across server changes.
let nextDownload = 0;

function safeName(name: string) {
  return name.replace(/[\\/:%*?"<>|#\u0000-\u001f]/g, "_").trim().slice(0, 120).replace(/^\.+/, "") || "file";
}

export function clearChatDownloads() {
  try {
    const folder = new Directory(Paths.cache, "chat-files");
    if (folder.exists) folder.delete();
  } catch {
    // OS cache cleanup may have removed a file already. Never re-open an
    // earlier path, including if cleanup was interrupted.
  }
}

export async function downloadChatFile(api: Pick<ApiClient, "authHeaders" | "baseUrl">, url: string, name: string, onProgress?: (fraction: number) => void): Promise<File> {
  const absolute = proxyFileId(url) ? serverUrl(api.baseUrl, url) : null;
  if (!absolute) throw new Error("That file link isn't on this server.");
  const headers = await api.authHeaders();
  if (!headers.cookie) throw new Error("Sign in again to open this file.");
  const folder = new Directory(Paths.cache, "chat-files", `${Date.now()}-${++nextDownload}`);
  folder.create({ intermediates: true });
  const target = new File(folder, safeName(name));
  try {
    const file = await File.downloadFileAsync(absolute, target, {
      headers,
      onProgress: onProgress
        ? ({ bytesWritten, totalBytes }) => {
            if (totalBytes > 0) onProgress(bytesWritten / totalBytes);
          }
        : undefined,
    });
    if (!(await api.authHeaders()).cookie) throw new Error("Your session changed. Open the file again.");
    return file;
  } catch (error) {
    if (folder.exists) folder.delete();
    throw error;
  }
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
