import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/better-auth";
import { readBoundedBytes } from "@/lib/http/request";
import { isMultiTenant } from "@/lib/identity-config";

const handler = toNextJsHandler(auth);
export const GET = handler.GET;

export async function POST(request: Request) {
  if (!isMultiTenant()) return handler.POST(request);

  // The proxy checks declared lengths. Also bound chunked requests before
  // handing the body to the authentication provider's parser.
  const body = await readBoundedBytes(request, 64 * 1024);
  if (body === null) {
    return Response.json({ error: "payload_too_large" }, {
      headers: { "Cache-Control": "no-store" },
      status: 413,
    });
  }
  const headers = new Headers(request.headers);
  headers.delete("content-length");
  headers.delete("transfer-encoding");
  return handler.POST(new Request(request.url, { body, headers, method: "POST", signal: request.signal }));
}
