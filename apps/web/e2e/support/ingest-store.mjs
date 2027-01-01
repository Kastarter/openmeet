import { createServer } from "node:http";

// The disk-import tests need a bucket existence check, object HEAD and PUT.
// A second upload of the same key must fail the test. Do not store file data.
const keys = new Set();
createServer(async (request, response) => {
  const path = new URL(request.url, "http://127.0.0.1").pathname;
  if (request.method === "HEAD") {
    const found = path === "/test/" || path === "/test" || keys.has(path);
    return response.writeHead(found ? 200 : 404).end();
  }
  if (request.method !== "PUT" || !path.startsWith("/test/")) {
    return response.writeHead(405).end();
  }
  let size = 0;
  for await (const chunk of request) size += chunk.length;
  if (!size || keys.has(path)) return response.writeHead(409).end();
  keys.add(path);
  response.writeHead(200).end();
}).listen(3332, "127.0.0.1");
