import "server-only";

import path from "node:path";
import { extractRecordingAudio } from "@/lib/recording/media-tools.mjs";
import { downloadRecordingObject } from "@/lib/storage";

export function extractMono16kWavFromRecording({ objectKey }: { objectKey: string }) {
  return extractRecordingAudio({
    workRoot: process.env.AI_WORK_DIR ?? path.join(process.cwd(), ".next", "cache", "openmeet-ai"),
    writeInput: (filePath) => downloadRecordingObject({ filePath, objectKey }),
  });
}
