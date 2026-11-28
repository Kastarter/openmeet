"use client";

import { type Participant, type Room, Track } from "livekit-client";
import { isAgentParticipant, isVisibleAgent } from "@/components/meeting/livekit-room";
import {
  computeRecordingLayout,
  pickRecorderMimeType,
  RECORDING_CHUNK_MS,
  RECORDING_KEYFRAME_INTERVAL_MS,
  type RecordingLayoutTile,
} from "@/lib/recording/live-recording.mjs";

/**
 * Records the call in the host's tab, for a hosted LiveKit where Egress is
 * not available. A canvas composites the stage (screen share large with
 * cameras beside it, or a grid of cameras, names on every tile) at 1280x720,
 * all audio is mixed through WebAudio, and MediaRecorder hands over a chunk
 * every RECORDING_CHUNK_MS. Chunks upload one at a time to
 * `PUT /api/meetings/[id]/recording/parts`, so a closed tab loses only the
 * chunk in flight. The server joins them when the recording stops.
 *
 * The frame clock runs in a worker: timers and requestAnimationFrame in a
 * background tab are throttled to once a second or less, a worker's are not.
 */

const WIDTH = 1280;
const HEIGHT = 720;
const FPS = 25;
const VIDEO_BITS_PER_SECOND = 2_000_000;
const AUDIO_BITS_PER_SECOND = 128_000;
const UPLOAD_ATTEMPTS = 6;

export type RecorderStopReason = "limit" | "server" | "storage" | "user";

export interface BrowserRecorderOptions {
  maxSeconds: number;
  meetingId: string;
  /** The recorder gave up: storage failed for good, or the server stopped the recording. */
  onFatal: (reason: Exclude<RecorderStopReason, "user">, message: string) => void;
  recordingId: string;
  room: Room;
}

export function browserRecordingMimeType() {
  if (typeof MediaRecorder === "undefined") return null;
  return pickRecorderMimeType((type) => MediaRecorder.isTypeSupported(type));
}

interface TileSource {
  id: string;
  kind: "camera" | "screen";
  name: string;
  participant: Participant;
  track: Track | null;
}

function participantLabel(participant: Participant) {
  return participant.name?.trim() || participant.identity;
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (parts.length > 1 ? `${parts[0][0]}${parts[parts.length - 1][0]}` : (parts[0] ?? "?").slice(0, 2)).toUpperCase();
}

function sleep(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

class UploadError extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export class BrowserMeetingRecorder {
  private readonly canvas: HTMLCanvasElement;
  private readonly context: CanvasRenderingContext2D;
  private readonly audioContext: AudioContext;
  private readonly audioDestination: MediaStreamAudioDestinationNode;
  private readonly audioSources = new Map<string, MediaStreamAudioSourceNode>();
  private readonly videoElements = new Map<string, { element: HTMLVideoElement; track: Track }>();
  private readonly mount: HTMLDivElement;
  private recorder: MediaRecorder | null = null;
  private ticker: Worker | null = null;
  private tickerUrl: string | null = null;
  private sequence = 0;
  private queue: Promise<void> = Promise.resolve();
  private pending = 0;
  private startedAt = 0;
  private stoppedAt = 0;
  private fatal = false;
  /** Set when the server refused a chunk or storage failed: later chunks cannot land either. */
  private uploadsBlocked = false;
  private tornDown = false;
  private stopping: Promise<number> | null = null;
  private limitTimer: number | null = null;
  readonly mimeType: string;

  constructor(private readonly options: BrowserRecorderOptions, mimeType: string) {
    this.mimeType = mimeType;
    this.canvas = document.createElement("canvas");
    this.canvas.width = WIDTH;
    this.canvas.height = HEIGHT;
    const context = this.canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("Canvas 2D is not available in this browser.");
    this.context = context;
    this.audioContext = new AudioContext({ latencyHint: "playback" });
    this.audioDestination = this.audioContext.createMediaStreamDestination();
    // Tracks attached here keep LiveKit's adaptive stream delivering video
    // even when the stage hides a tile (minimized call, paged grid). The box
    // is on screen (adaptive stream checks geometry) but fully transparent.
    this.mount = document.createElement("div");
    this.mount.setAttribute("aria-hidden", "true");
    this.mount.dataset.testid = "recording-capture-mount";
    Object.assign(this.mount.style, {
      height: "360px",
      left: "0",
      opacity: "0",
      overflow: "hidden",
      pointerEvents: "none",
      position: "fixed",
      top: "0",
      width: "640px",
      zIndex: "-1",
    });
    document.body.appendChild(this.mount);
  }

  get durationSeconds() {
    if (!this.startedAt) return 0;
    return ((this.stoppedAt || performance.now()) - this.startedAt) / 1000;
  }

  async start() {
    await this.audioContext.resume().catch(() => undefined);
    this.reconcile();
    this.draw();

    const stream = new MediaStream([
      ...this.canvas.captureStream(FPS).getVideoTracks(),
      ...this.audioDestination.stream.getAudioTracks(),
    ]);
    const recorder = new MediaRecorder(stream, {
      audioBitsPerSecond: AUDIO_BITS_PER_SECOND,
      mimeType: this.mimeType,
      videoBitsPerSecond: VIDEO_BITS_PER_SECOND,
      // Chrome: a keyframe every second, so each slice closes an MP4 fragment
      // (see RECORDING_CHUNK_MS). Other browsers ignore it.
      videoKeyFrameIntervalDuration: RECORDING_KEYFRAME_INTERVAL_MS,
    } as MediaRecorderOptions);
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) this.enqueue(event.data);
    };
    recorder.onerror = () => {
      this.fail("storage", "The browser stopped recording unexpectedly.");
    };
    this.recorder = recorder;

    const source = `let id=null;onmessage=(e)=>{clearInterval(id);if(e.data>0)id=setInterval(()=>postMessage(0),e.data)}`;
    this.tickerUrl = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
    this.ticker = new Worker(this.tickerUrl);
    let frame = 0;
    this.ticker.onmessage = () => {
      // Track changes (subscribe, unsubscribe, mute, screen share) are picked
      // up a few times a second; drawing happens on every tick.
      if (frame++ % 5 === 0) this.reconcile();
      this.draw();
    };
    this.ticker.postMessage(Math.round(1000 / FPS));

    recorder.start(RECORDING_CHUNK_MS);
    this.startedAt = performance.now();
    this.limitTimer = window.setTimeout(() => {
      this.fail("limit", "The recording reached its maximum length and was saved.");
    }, this.options.maxSeconds * 1000);
  }

  /** Stops capture and waits until every chunk is uploaded. Returns the duration in seconds. */
  stop(): Promise<number> {
    this.stopping ??= (async () => {
      const recorder = this.recorder;
      if (recorder && recorder.state !== "inactive") {
        const stopped = new Promise<void>((resolve) => {
          recorder.addEventListener("stop", () => resolve(), { once: true });
        });
        recorder.stop();
        await Promise.race([stopped, sleep(3000)]);
      }
      this.stoppedAt = this.stoppedAt || performance.now();
      this.teardownCapture();
      // Wait for the queued chunks (bounded, so leaving the call never hangs).
      await Promise.race([this.queue, sleep(30_000)]);
      return this.durationSeconds;
    })();
    return this.stopping;
  }

  /** Page is going away: stop capture now; nothing can be awaited. */
  abandon() {
    try {
      if (this.recorder && this.recorder.state !== "inactive") this.recorder.stop();
    } catch {
      // The page is unloading.
    }
    this.stoppedAt = this.stoppedAt || performance.now();
    this.teardownCapture();
  }

  get uploadsPending() {
    return this.pending;
  }

  private fail(reason: Exclude<RecorderStopReason, "user">, message: string) {
    if (reason !== "limit") this.uploadsBlocked = true;
    if (this.fatal) return;
    this.fatal = true;
    void this.stop().finally(() => this.options.onFatal(reason, message));
  }

  private teardownCapture() {
    if (this.tornDown) return;
    this.tornDown = true;
    if (this.limitTimer !== null) window.clearTimeout(this.limitTimer);
    this.limitTimer = null;
    this.ticker?.postMessage(0);
    this.ticker?.terminate();
    this.ticker = null;
    if (this.tickerUrl) URL.revokeObjectURL(this.tickerUrl);
    this.tickerUrl = null;
    for (const [, entry] of this.videoElements) {
      entry.track.detach(entry.element);
      entry.element.remove();
    }
    this.videoElements.clear();
    for (const [, node] of this.audioSources) node.disconnect();
    this.audioSources.clear();
    this.mount.remove();
    void this.audioContext.close().catch(() => undefined);
  }

  private enqueue(blob: Blob) {
    const sequence = this.sequence++;
    this.pending += 1;
    this.queue = this.queue
      .then(() => (this.uploadsBlocked ? undefined : this.upload(sequence, blob)))
      .catch((error: unknown) => {
        if (error instanceof UploadError && (error.code === "not_recording" || error.code === "not_found")) {
          this.fail("server", "The recording was stopped by the server.");
          return;
        }
        if (error instanceof UploadError && error.code === "limit_reached") {
          this.fail("limit", "The recording reached its maximum length and was saved.");
          return;
        }
        this.fail("storage", "Recording stopped: the recording could not be saved to storage.");
      })
      .finally(() => {
        this.pending -= 1;
      });
  }

  private async upload(sequence: number, blob: Blob) {
    const url =
      `/api/meetings/${encodeURIComponent(this.options.meetingId)}/recording/parts` +
      `?recordingId=${encodeURIComponent(this.options.recordingId)}&seq=${sequence}`;
    let lastError: unknown = null;
    for (let attempt = 0; attempt < UPLOAD_ATTEMPTS; attempt += 1) {
      try {
        const response = await fetch(url, {
          body: blob,
          headers: { "Content-Type": "application/octet-stream" },
          method: "PUT",
        });
        if (response.ok) {
          const payload = (await response.json().catch(() => null)) as { limitReached?: boolean } | null;
          if (payload?.limitReached) {
            this.fail("limit", "The recording reached its maximum length and was saved.");
          }
          return;
        }
        const payload = (await response.json().catch(() => null)) as { error?: string; message?: string } | null;
        const code = payload?.error ?? `http_${response.status}`;
        // Permanent answers: do not retry.
        if (response.status !== 502 && response.status !== 503 && response.status !== 429 && response.status < 500) {
          throw new UploadError(code, response.status, payload?.message ?? "Upload refused.");
        }
        lastError = new UploadError(code, response.status, payload?.message ?? "Upload failed.");
      } catch (error) {
        if (error instanceof UploadError && error.status < 500 && error.status !== 429) throw error;
        lastError = error;
      }
      await sleep(Math.min(8000, 500 * 2 ** attempt));
    }
    throw lastError ?? new Error("Upload failed.");
  }

  /** Which tiles to show, in priority order. */
  private sources(): TileSource[] {
    const room = this.options.room;
    const participants: Participant[] = [room.localParticipant, ...room.remoteParticipants.values()].filter(
      (participant) => !isAgentParticipant(participant) || isVisibleAgent(participant),
    );
    const speaking = new Set(room.activeSpeakers.map((participant) => participant.identity));
    const screens: TileSource[] = [];
    const cameras: TileSource[] = [];

    for (const participant of participants) {
      const name = participantLabel(participant);
      const screen = participant.getTrackPublication(Track.Source.ScreenShare);
      if (screen?.track && !screen.isMuted) {
        screens.push({ id: `${participant.identity}:screen`, kind: "screen", name, participant, track: screen.track });
      }
      const camera = participant.getTrackPublication(Track.Source.Camera);
      cameras.push({
        id: `${participant.identity}:camera`,
        kind: "camera",
        name,
        participant,
        track: camera?.track && !camera.isMuted ? camera.track : null,
      });
    }

    // Speaking people first when there are more cameras than fit.
    cameras.sort((left, right) => Number(speaking.has(right.participant.identity)) - Number(speaking.has(left.participant.identity)));
    return [...screens.slice(0, 1), ...cameras];
  }

  private reconcile() {
    if (this.tornDown) return;
    const room = this.options.room;
    const wantedVideo = new Set<string>();
    for (const source of this.sources()) {
      if (!source.track) continue;
      const key = source.track.mediaStreamTrack.id;
      wantedVideo.add(key);
      if (!this.videoElements.has(key)) {
        const element = document.createElement("video");
        element.muted = true;
        element.playsInline = true;
        element.autoplay = true;
        element.width = source.kind === "screen" ? 1280 : 640;
        element.height = source.kind === "screen" ? 720 : 360;
        Object.assign(element.style, { height: "360px", position: "absolute", width: "640px" });
        this.mount.appendChild(element);
        source.track.attach(element);
        void element.play().catch(() => undefined);
        this.videoElements.set(key, { element, track: source.track });
      }
    }
    for (const [key, entry] of this.videoElements) {
      if (!wantedVideo.has(key)) {
        entry.track.detach(entry.element);
        entry.element.remove();
        this.videoElements.delete(key);
      }
    }

    // Audio: every microphone and shared-screen audio, never the per-listener
    // translation tracks the captions agent publishes.
    const wantedAudio = new Map<string, MediaStreamTrack>();
    const participants: Participant[] = [room.localParticipant, ...room.remoteParticipants.values()];
    for (const participant of participants) {
      for (const publication of participant.audioTrackPublications.values()) {
        const track = publication.track;
        if (!track || publication.trackName?.startsWith("openmeet-tr:")) continue;
        const mediaTrack = track.mediaStreamTrack;
        if (mediaTrack.readyState === "live") wantedAudio.set(mediaTrack.id, mediaTrack);
      }
    }
    for (const [id, mediaTrack] of wantedAudio) {
      if (this.audioSources.has(id)) continue;
      try {
        const node = this.audioContext.createMediaStreamSource(new MediaStream([mediaTrack]));
        node.connect(this.audioDestination);
        this.audioSources.set(id, node);
      } catch {
        // A track that ended between the check and here.
      }
    }
    for (const [id, node] of this.audioSources) {
      if (!wantedAudio.has(id)) {
        node.disconnect();
        this.audioSources.delete(id);
      }
    }
  }

  private draw() {
    if (this.tornDown) return;
    const context = this.context;
    context.fillStyle = "#0b0d12";
    context.fillRect(0, 0, WIDTH, HEIGHT);

    const sources = this.sources();
    const byId = new Map(sources.map((source) => [source.id, source]));
    const tiles: RecordingLayoutTile[] = sources.map(({ id, kind }) => ({ id, kind }));
    const speaking = new Set(this.options.room.activeSpeakers.map((participant) => participant.identity));

    for (const rect of computeRecordingLayout({ height: HEIGHT, tiles, width: WIDTH })) {
      const source = byId.get(rect.id);
      if (!source) continue;
      context.save();
      context.beginPath();
      context.roundRect(rect.x, rect.y, rect.width, rect.height, 10);
      context.clip();
      context.fillStyle = "#1b1f2a";
      context.fillRect(rect.x, rect.y, rect.width, rect.height);

      const element = source.track ? this.videoElements.get(source.track.mediaStreamTrack.id)?.element : undefined;
      if (element && element.readyState >= 2 && element.videoWidth > 0) {
        const fit = rect.kind === "screen" ? Math.min : Math.max; // screen: contain; camera: cover
        const scale = fit(rect.width / element.videoWidth, rect.height / element.videoHeight);
        const drawWidth = element.videoWidth * scale;
        const drawHeight = element.videoHeight * scale;
        context.drawImage(
          element,
          rect.x + (rect.width - drawWidth) / 2,
          rect.y + (rect.height - drawHeight) / 2,
          drawWidth,
          drawHeight,
        );
      } else if (rect.kind === "camera") {
        const radius = Math.min(rect.width, rect.height) * 0.16;
        context.fillStyle = "#3a4152";
        context.beginPath();
        context.arc(rect.x + rect.width / 2, rect.y + rect.height / 2, radius, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#f4f5f7";
        context.font = `600 ${Math.round(radius * 0.8)}px system-ui, sans-serif`;
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(initials(source.name), rect.x + rect.width / 2, rect.y + rect.height / 2);
      }

      const label = rect.kind === "screen" ? `${source.name} (screen)` : source.name;
      const fontSize = rect.height < 200 ? 13 : 16;
      context.font = `500 ${fontSize}px system-ui, sans-serif`;
      context.textAlign = "left";
      context.textBaseline = "middle";
      const labelWidth = Math.min(context.measureText(label).width + 16, rect.width - 16);
      context.fillStyle = "rgba(0, 0, 0, 0.55)";
      context.beginPath();
      context.roundRect(rect.x + 8, rect.y + rect.height - fontSize - 20, labelWidth, fontSize + 12, 6);
      context.fill();
      context.fillStyle = "#ffffff";
      context.fillText(label, rect.x + 16, rect.y + rect.height - fontSize / 2 - 14, labelWidth - 16);
      context.restore();

      if (rect.kind === "camera" && speaking.has(source.participant.identity)) {
        context.strokeStyle = "#3ccf91";
        context.lineWidth = 3;
        context.beginPath();
        context.roundRect(rect.x + 1.5, rect.y + 1.5, rect.width - 3, rect.height - 3, 10);
        context.stroke();
      }
    }
  }
}
