// Meeting files in the demo: the sample files shipped under /demo/files/,
// and files a visitor uploads, kept in memory (and in sessionStorage as a
// data URL when small, so a reload keeps them).

import type { DemoAttachment } from "./state";

const MAX_STORED_BYTES = 1_500_000;
const memory = new Map<string, Blob>();
const objectUrls = new Map<string, string>();

function base() {
  return import.meta.env.BASE_URL ?? "/demo/";
}

function dataUrlToBlob(dataUrl: string) {
  const [head, body] = dataUrl.split(",", 2);
  const type = /data:([^;]+)/.exec(head)?.[1] ?? "application/octet-stream";
  const binary = atob(body ?? "");
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new Blob([bytes], { type });
}

/** The file's bytes, or null when an upload from an earlier visit was too big to keep. */
export async function attachmentBlob(attachment: DemoAttachment): Promise<Blob | null> {
  const cached = memory.get(attachment.id);
  if (cached) return cached;
  if (attachment.dataUrl) {
    const blob = dataUrlToBlob(attachment.dataUrl);
    memory.set(attachment.id, blob);
    return blob;
  }
  if (attachment.staticPath) {
    const response = await fetch(`${base()}${attachment.staticPath}`);
    if (!response.ok) return null;
    const blob = await response.blob();
    const typed = blob.type === attachment.contentType ? blob : new Blob([blob], { type: attachment.contentType });
    memory.set(attachment.id, typed);
    return typed;
  }
  return null;
}

/** A URL an <img> can load without the network (a static file or a blob: URL). */
export function attachmentDisplayUrl(attachment: DemoAttachment): string | null {
  if (attachment.staticPath) return `${base()}${attachment.staticPath}`;
  const existing = objectUrls.get(attachment.id);
  if (existing) return existing;
  let blob = memory.get(attachment.id);
  if (!blob && attachment.dataUrl) {
    blob = dataUrlToBlob(attachment.dataUrl);
    memory.set(attachment.id, blob);
  }
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  objectUrls.set(attachment.id, url);
  return url;
}

/** Keeps an uploaded file. Returns a data URL to persist when it is small enough. */
export async function keepUpload(id: string, file: Blob): Promise<string | undefined> {
  memory.set(id, file);
  if (file.size > MAX_STORED_BYTES) return undefined;
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : undefined);
    reader.onerror = () => resolve(undefined);
    reader.readAsDataURL(file);
  });
}
