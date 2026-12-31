import "server-only";

import { MessagingError } from "@/lib/messaging/errors";

// Count actual bytes, including chunked requests and decompressed responses.
export async function readBoundedJson(body: ReadableStream<Uint8Array>, maxBytes: number): Promise<unknown> {
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxBytes) {
      await reader.cancel();
      throw new MessagingError("Mindwire request is too large.", 413, "payload_too_large");
    }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

export async function readDaemonJson(response: Response, maxBytes = 1024 * 1024): Promise<unknown> {
  try {
    if (response.body) return await readBoundedJson(response.body, maxBytes);
  } catch {
    // Discard parser errors and network details from the remote host.
  }
  throw new MessagingError("Invalid response from Mindwire.", 502, "mindwire_error");
}
