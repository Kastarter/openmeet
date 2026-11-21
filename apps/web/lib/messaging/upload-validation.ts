import "server-only";

import { MessagingError } from "@/lib/messaging/errors";
import {
  inferMessagingUploadType,
  isAllowedMessagingUploadType,
  MESSAGING_MAX_UPLOAD_BYTES,
  normalizeMessagingMimeType,
  sanitizeMessagingFilename,
  sniffMessagingImageType,
} from "@/lib/messaging/files";

export async function validateMessagingUpload(file: File) {
  if (file.size > MESSAGING_MAX_UPLOAD_BYTES) {
    throw new MessagingError(
      "Files must be 25 MB or smaller.",
      413,
      "upload_too_large",
    );
  }

  const declaredType = inferMessagingUploadType(file.type, file.name);
  if (!isAllowedMessagingUploadType(declaredType)) {
    throw new MessagingError(
      "That file type is not supported.",
      415,
      "unsupported_upload_type",
    );
  }

  const signature = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const detectedImageType = sniffMessagingImageType(signature);
  if (declaredType.startsWith("image/") && !detectedImageType) {
    throw new MessagingError(
      "The file contents do not match a supported image format.",
      415,
      "invalid_image_contents",
    );
  }

  return {
    contentType: detectedImageType ?? declaredType,
    file:
      (detectedImageType ?? declaredType) !== normalizeMessagingMimeType(file.type)
        ? new File([file], sanitizeMessagingFilename(file.name), {
            lastModified: file.lastModified,
            type: detectedImageType ?? declaredType,
          })
        : file,
  };
}
