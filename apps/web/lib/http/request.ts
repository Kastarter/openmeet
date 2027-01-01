/** Count bytes on the stream, including requests with no Content-Length. */
export async function readBoundedBytes(request: Request, maxBytes: number) {
  if (Number(request.headers.get("content-length")) > maxBytes) return null;
  if (!request.body) return new Uint8Array(0);

  const reader = request.body.getReader();
  let buffer = new Uint8Array(0);
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      const end = size + value.byteLength;
      if (end > maxBytes) {
        void reader.cancel().catch(() => {});
        return null;
      }
      if (end > buffer.byteLength) {
        const capacity = Math.min(maxBytes, Math.max(end, 1024, buffer.byteLength * 2));
        const next = new Uint8Array(capacity);
        next.set(buffer);
        buffer = next;
      }
      buffer.set(value, size);
      size = end;
    }
    return buffer.subarray(0, size);
  } finally {
    reader.releaseLock();
  }
}

export async function readBoundedText(request: Request, maxBytes: number) {
  const bytes = await readBoundedBytes(request, maxBytes);
  return bytes === null ? null : new TextDecoder().decode(bytes);
}

export function isJsonRequest(request: Request) {
  return request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() === "application/json";
}
