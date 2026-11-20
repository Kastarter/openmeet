import "server-only";

import { shouldRetryAiGenerationError } from "@/lib/ai/generation-retry.mjs";
import { createProviderHttpError } from "@/lib/ai/provider-http.mjs";

const DEFAULT_IMAGE_MODEL = "gpt-image-1";
const DEFAULT_IMAGE_BASE_URL = "https://api.openai.com/v1";
const DEFAULT_REQUEST_TIMEOUT_MS = 60_000;
const DEFAULT_DEADLINE_MS = 120_000;
const MAX_IMAGE_REQUEST_ATTEMPTS = 2;
const MAX_PROMPT_LENGTH = 600;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_IMAGE_BASE64_CHARS = Math.ceil((MAX_IMAGE_BYTES * 4) / 3) + 4;

type SupportedImageContentType = "image/jpeg" | "image/png" | "image/webp";

interface ImageGenerationResponse {
  data?: Array<{
    b64_json?: string;
    revised_prompt?: string;
  }>;
}

interface ImageProviderConfig {
  apiKey: string;
  baseUrl: string;
  deadlineMs: number;
  model: string;
  requestTimeoutMs: number;
}

export interface GeneratedMeetingBackground {
  contentType: SupportedImageContentType;
  data: Uint8Array;
  fileExtension: "jpg" | "png" | "webp";
  provider: string;
  revisedPrompt: string | null;
}

export class MeetingBackgroundGenerationError extends Error {
  readonly publicMessage: string;
  readonly status: number;

  constructor({
    cause,
    message,
    publicMessage,
    status,
  }: {
    cause?: unknown;
    message: string;
    publicMessage: string;
    status: number;
  }) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = "MeetingBackgroundGenerationError";
    this.publicMessage = publicMessage;
    this.status = status;
  }
}

function readEnv(key: string) {
  return process.env[key]?.trim() || undefined;
}

function integerEnv({
  fallback,
  key,
  maximum,
  minimum,
}: {
  fallback: number;
  key: string;
  maximum: number;
  minimum: number;
}) {
  const rawValue = readEnv(key);
  if (!rawValue) {
    return fallback;
  }

  const value = Number(rawValue);
  if (!Number.isSafeInteger(value) || value < minimum || value > maximum) {
    throw new MeetingBackgroundGenerationError({
      message: `${key} must be an integer between ${minimum} and ${maximum}.`,
      publicMessage: "AI background generation is unavailable because its configuration is invalid.",
      status: 503,
    });
  }

  return value;
}

function imageProviderConfig(): ImageProviderConfig {
  const apiKey = readEnv("MEETING_BACKGROUND_IMAGE_API_KEY");
  if (!apiKey) {
    throw new MeetingBackgroundGenerationError({
      message: "MEETING_BACKGROUND_IMAGE_API_KEY is required for meeting background generation.",
      publicMessage:
        "AI background generation is not configured yet. Ask an administrator to configure the image provider.",
      status: 503,
    });
  }

  return {
    apiKey,
    baseUrl: (readEnv("MEETING_BACKGROUND_IMAGE_BASE_URL") ?? DEFAULT_IMAGE_BASE_URL)
      .replace(/\/images\/generations\/?$/, "")
      .replace(/\/+$/, ""),
    deadlineMs: integerEnv({
      fallback: DEFAULT_DEADLINE_MS,
      key: "MEETING_BACKGROUND_IMAGE_DEADLINE_MS",
      maximum: 5 * 60_000,
      minimum: 1_000,
    }),
    model: readEnv("MEETING_BACKGROUND_IMAGE_MODEL") ?? DEFAULT_IMAGE_MODEL,
    requestTimeoutMs: integerEnv({
      fallback: DEFAULT_REQUEST_TIMEOUT_MS,
      key: "MEETING_BACKGROUND_IMAGE_TIMEOUT_MS",
      maximum: 3 * 60_000,
      minimum: 1_000,
    }),
  };
}

function providerPrompt(prompt: string) {
  return [
    "Create a professional virtual video-meeting background.",
    prompt,
    "Do not include people, faces, text, logos, watermarks, or interface elements.",
    "Keep the central foreground calm and uncluttered for a person on camera.",
  ].join(" ");
}

function waitForRetry(delayMs: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, delayMs);
  });
}

function detectImageType(data: Uint8Array): {
  contentType: SupportedImageContentType;
  fileExtension: GeneratedMeetingBackground["fileExtension"];
} | null {
  if (
    data.length >= 8
    && data[0] === 0x89
    && data[1] === 0x50
    && data[2] === 0x4e
    && data[3] === 0x47
    && data[4] === 0x0d
    && data[5] === 0x0a
    && data[6] === 0x1a
    && data[7] === 0x0a
  ) {
    return { contentType: "image/png", fileExtension: "png" };
  }

  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) {
    return { contentType: "image/jpeg", fileExtension: "jpg" };
  }

  if (
    data.length >= 12
    && data[0] === 0x52
    && data[1] === 0x49
    && data[2] === 0x46
    && data[3] === 0x46
    && data[8] === 0x57
    && data[9] === 0x45
    && data[10] === 0x42
    && data[11] === 0x50
  ) {
    return { contentType: "image/webp", fileExtension: "webp" };
  }

  return null;
}

function decodeProviderImage(payload: ImageGenerationResponse) {
  const result = payload.data?.[0];
  const encoded = result?.b64_json?.trim();
  if (
    !encoded
    || encoded.length > MAX_IMAGE_BASE64_CHARS
    || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)
  ) {
    throw new MeetingBackgroundGenerationError({
      message: "Image provider returned no valid base64 image payload.",
      publicMessage: "AI background generation returned an unusable image. Try again.",
      status: 502,
    });
  }

  const data = new Uint8Array(Buffer.from(encoded, "base64"));
  const detectedType = detectImageType(data);
  if (!detectedType || data.length > MAX_IMAGE_BYTES) {
    throw new MeetingBackgroundGenerationError({
      message: "Image provider returned an unsupported or oversized image.",
      publicMessage: "AI background generation returned an unusable image. Try again.",
      status: 502,
    });
  }

  return {
    ...detectedType,
    data,
    revisedPrompt: result?.revised_prompt?.trim() || null,
  };
}

async function requestProviderImage({
  config,
  prompt,
  signal,
}: {
  config: ImageProviderConfig;
  prompt: string;
  signal: AbortSignal;
}) {
  const response = await fetch(`${config.baseUrl}/images/generations`, {
    body: JSON.stringify({
      model: config.model,
      output_format: "png",
      prompt: providerPrompt(prompt),
      quality: "medium",
      response_format: "b64_json",
      size: "1536x1024",
    }),
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    method: "POST",
    signal,
  });

  if (!response.ok) {
    throw createProviderHttpError("Meeting background image", response);
  }

  let payload: ImageGenerationResponse;
  try {
    payload = (await response.json()) as ImageGenerationResponse;
  } catch (cause) {
    throw new MeetingBackgroundGenerationError({
      cause,
      message: "Image provider returned invalid JSON.",
      publicMessage: "AI background generation returned an invalid response. Try again.",
      status: 502,
    });
  }

  return decodeProviderImage(payload);
}

function runRequestAttempt({
  config,
  prompt,
  timeoutMs,
}: {
  config: ImageProviderConfig;
  prompt: string;
  timeoutMs: number;
}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  return requestProviderImage({ config, prompt, signal: controller.signal }).finally(() => {
    clearTimeout(timeout);
  });
}

export function normalizeMeetingBackgroundPrompt(value: unknown) {
  if (typeof value !== "string") {
    throw new MeetingBackgroundGenerationError({
      message: "Meeting background prompt must be a string.",
      publicMessage: "Describe the background you want to generate.",
      status: 400,
    });
  }

  const prompt = value.normalize("NFKC").replace(/\s+/gu, " ").trim();
  if (!prompt) {
    throw new MeetingBackgroundGenerationError({
      message: "Meeting background prompt was empty.",
      publicMessage: "Describe the background you want to generate.",
      status: 400,
    });
  }

  if (prompt.length > MAX_PROMPT_LENGTH) {
    throw new MeetingBackgroundGenerationError({
      message: `Meeting background prompt exceeded ${MAX_PROMPT_LENGTH} characters.`,
      publicMessage: `Keep the background description under ${MAX_PROMPT_LENGTH} characters.`,
      status: 400,
    });
  }

  return prompt;
}

export async function generateMeetingBackground(prompt: string): Promise<GeneratedMeetingBackground> {
  const config = imageProviderConfig();
  const deadlineAt = Date.now() + config.deadlineMs;
  let lastFailure: unknown;

  for (let attempt = 1; attempt <= MAX_IMAGE_REQUEST_ATTEMPTS; attempt += 1) {
    const remainingMs = deadlineAt - Date.now();
    if (remainingMs <= 0) {
      break;
    }

    try {
      const image = await runRequestAttempt({
        config,
        prompt,
        timeoutMs: Math.min(config.requestTimeoutMs, remainingMs),
      });
      return {
        ...image,
        provider: `openai-images:${config.model}`,
      };
    } catch (error) {
      lastFailure = error;
      if (
        error instanceof MeetingBackgroundGenerationError
        || !shouldRetryAiGenerationError(error)
        || attempt === MAX_IMAGE_REQUEST_ATTEMPTS
      ) {
        break;
      }

      await waitForRetry(Math.min(500 * 2 ** (attempt - 1), Math.max(0, deadlineAt - Date.now())));
    }
  }

  if (lastFailure instanceof MeetingBackgroundGenerationError) {
    throw lastFailure;
  }

  throw new MeetingBackgroundGenerationError({
    cause: lastFailure,
    message: "Meeting background image provider request failed.",
    publicMessage: "AI background generation is temporarily unavailable. Try again shortly.",
    status: 502,
  });
}
