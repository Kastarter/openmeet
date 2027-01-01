import assert from "node:assert/strict";
import { test } from "node:test";
import { isJsonRequest, readBoundedText } from "../lib/http/request.ts";

const origin = "https://meet.example.test";

test("JSON media type accepts parameters but never a lookalike", () => {
  const accept = (type) => isJsonRequest(new Request(origin, { headers: { "content-type": type } }));
  assert.equal(accept("application/json; charset=utf-8"), true);
  assert.equal(accept("APPLICATION/JSON"), true);
  assert.equal(accept("application/jsonp"), false);
  assert.equal(accept("text/plain"), false);
});

test("bounded request parsing counts bytes across chunks including streaming UTF-8", async () => {
  const text = "中文 🎦";
  const bytes = new TextEncoder().encode(text);
  function splitBody(headers) {
    const body = new ReadableStream({
      start(controller) {
        for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
        controller.close();
      },
    });
    return new Request(origin, { method: "POST", headers, body, duplex: "half" });
  }
  assert.equal(await readBoundedText(splitBody(), bytes.length), text);
  assert.equal(await readBoundedText(splitBody(), bytes.length - 1), null);
  assert.equal(await readBoundedText(splitBody({ "content-length": "1" }), 5), null);
  assert.equal(await readBoundedText(splitBody({ "content-length": "1000" }), 100), null);
  assert.equal(await readBoundedText(new Request(origin), 100), "");
});
