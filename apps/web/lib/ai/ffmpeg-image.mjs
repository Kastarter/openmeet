// Shared resolver for the Docker image the worker uses to run ffmpeg for
// audio extraction. Defaults to the same pinned Jibri image the recording
// stack runs, so a missing env var degrades to the correct image instead of
// failing every scan (mirrors DEFAULT_JIBRI_IMAGE in lib/ai/audio.ts).
const DEFAULT_JIBRI_FFMPEG_IMAGE = "jitsi/jibri:stable-11031";

export function resolveJibriFfmpegImage(env = process.env) {
  return env.JIBRI_FFMPEG_IMAGE?.trim() || DEFAULT_JIBRI_FFMPEG_IMAGE;
}
