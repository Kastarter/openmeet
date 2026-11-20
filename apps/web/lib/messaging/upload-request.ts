import "server-only";

import { MessagingError } from "@/lib/messaging/errors";
import { MESSAGING_MAX_UPLOAD_BYTES } from "@/lib/messaging/files";

const MAX_MULTIPART_OVERHEAD_BYTES = 128 * 1_024;
const MAX_MULTIPART_BYTES =
  MESSAGING_MAX_UPLOAD_BYTES + MAX_MULTIPART_OVERHEAD_BYTES;

function boundedMultipartRequest(request: Request) {
  if (!request.body) {
    throw new MessagingError("An upload file is required.", 400, "upload_required");
  }
  let received = 0;
  let tooLarge = false;
  const source = request.body.getReader();
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const chunk = await source.read();
      if (chunk.done) {
        controller.close();
        return;
      }
      received += chunk.value.byteLength;
      if (received > MAX_MULTIPART_BYTES) {
        tooLarge = true;
        await source.cancel();
        controller.error(
          new MessagingError(
            "Files must be 25 MB or smaller.",
            413,
            "upload_too_large",
          ),
        );
        return;
      }
      controller.enqueue(chunk.value);
    },
    async cancel(reason) {
      await source.cancel(reason);
    },
  });
  const init: RequestInit & { duplex: "half" } = {
    body,
    duplex: "half",
    headers: request.headers,
    method: request.method,
  };
  return {
    request: new Request(request.url, init),
    wasTooLarge: () => tooLarge,
  };
}

export async function readMessagingUploadRequest(request: Request) {
  const contentType = request.headers.get("content-type")?.toLocaleLowerCase("en") ?? "";
  if (!contentType.startsWith("multipart/form-data;")) {
    throw new MessagingError(
      "Uploads require multipart/form-data.",
      415,
      "unsupported_media_type",
    );
  }
  const contentLength = request.headers.get("content-length");
  if (contentLength) {
    const parsed = Number(contentLength);
    if (!Number.isFinite(parsed) || parsed < 0) {
      throw new MessagingError(
        "Content-Length must be valid.",
        400,
        "invalid_content_length",
      );
    }
    if (parsed > MAX_MULTIPART_BYTES) {
      throw new MessagingError(
        "Files must be 25 MB or smaller.",
        413,
        "upload_too_large",
      );
    }
  }

  let form: FormData;
  const bounded = boundedMultipartRequest(request);
  try {
    form = await bounded.request.formData();
  } catch (error) {
    if (error instanceof MessagingError) throw error;
    if (bounded.wasTooLarge()) {
      throw new MessagingError(
        "Files must be 25 MB or smaller.",
        413,
        "upload_too_large",
        { cause: error },
      );
    }
    throw new MessagingError(
      "The multipart upload could not be read.",
      400,
      "invalid_multipart",
      { cause: error },
    );
  }
  const uploadedFiles = [...form.entries()].filter(
    (entry): entry is [string, File] => entry[1] instanceof File,
  );
  const fileParts = form.getAll("file");
  const file = fileParts[0];
  if (
    uploadedFiles.length !== 1 ||
    fileParts.length !== 1 ||
    !(file instanceof File)
  ) {
    throw new MessagingError(
      "Provide exactly one file.",
      400,
      "upload_required",
    );
  }
  const textPart = form.get("text");
  const descriptionPart = form.get("description");
  if (
    (textPart != null && typeof textPart !== "string") ||
    (descriptionPart != null && typeof descriptionPart !== "string")
  ) {
    throw new MessagingError(
      "Upload text and description must be text.",
      400,
      "invalid_arguments",
    );
  }
  const threadPart = form.get("threadId");
  if (threadPart != null && typeof threadPart !== "string") {
    throw new MessagingError("threadId must be text.", 400, "invalid_arguments");
  }
  const broadcastPart = form.get("broadcast");
  if (
    broadcastPart != null &&
    broadcastPart !== "true" &&
    broadcastPart !== "false"
  ) {
    throw new MessagingError("broadcast must be true or false.", 400, "invalid_arguments");
  }
  return {
    broadcast: broadcastPart === "true",
    file,
    text: textPart?.trim() || descriptionPart?.trim() || undefined,
    threadId: threadPart?.trim() || undefined,
  };
}
