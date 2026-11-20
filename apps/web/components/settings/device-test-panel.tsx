"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Badge, Button, Card, Separator } from "@openmeet/ui";
import { Mic, Play, Video as VideoIcon, VolumeX } from "lucide-react";
import {
  useDeviceSelection,
  useMediaDevices,
} from "@/components/settings/media-preferences";

const LEVEL_BAR_COUNT = 20;
const TEST_TONE_HZ = 440;
const TEST_TONE_SECONDS = 1.1;

interface PreviewResources {
  audioContext: AudioContext | null;
  frame: number | null;
  source: MediaStreamAudioSourceNode | null;
  stream: MediaStream | null;
}

/**
 * Live device test. The camera preview and the microphone meter are driven by a
 * real `getUserMedia` capture using the devices selected on the Audio & Video
 * tab; the speaker test synthesises a short tone and, where the browser
 * supports it, routes it to the selected output. Nothing is uploaded and every
 * track is released when the test stops or the tab unmounts.
 */
export function DeviceTestPanel() {
  const { devices, requestPermission, supported } = useMediaDevices();
  const { selection } = useDeviceSelection(devices);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const resourcesRef = useRef<PreviewResources>({
    audioContext: null,
    frame: null,
    source: null,
    stream: null,
  });
  // Every async start is stamped with a generation so a capture that resolves
  // after Stop (or after a device change) can never publish a live graph.
  const generationRef = useRef(0);
  const [testing, setTesting] = useState(false);
  const [starting, setStarting] = useState(false);
  const [level, setLevel] = useState(0);
  const [hasVideo, setHasVideo] = useState(false);
  const [hasAudio, setHasAudio] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [speakerStatus, setSpeakerStatus] = useState("Play test tone");

  const stopTest = useCallback(() => {
    generationRef.current += 1;
    const resources = resourcesRef.current;

    if (resources.frame != null) {
      window.cancelAnimationFrame(resources.frame);
    }

    resources.source?.disconnect();
    resources.stream?.getTracks().forEach((track) => track.stop());
    void resources.audioContext?.close().catch(() => undefined);
    resourcesRef.current = {
      audioContext: null,
      frame: null,
      source: null,
      stream: null,
    };

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setLevel(0);
    setHasAudio(false);
    setHasVideo(false);
    setTesting(false);
  }, []);

  useEffect(() => stopTest, [stopTest]);

  const startTest = useCallback(async () => {
    if (!supported || typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError("This browser does not provide access to media devices.");
      return;
    }

    stopTest();
    setError(null);
    setStarting(true);
    const generation = generationRef.current;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: selection.audioInput
          ? { deviceId: { exact: selection.audioInput } }
          : true,
        video: selection.videoInput
          ? { deviceId: { exact: selection.videoInput } }
          : true,
      });

      if (generation !== generationRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      resourcesRef.current.stream = stream;
      setTesting(true);

      const videoTrack = stream.getVideoTracks()[0];
      setHasVideo(Boolean(videoTrack));
      if (videoRef.current && videoTrack) {
        videoRef.current.srcObject = stream;
        void videoRef.current.play().catch(() => undefined);
      }

      const audioTrack = stream.getAudioTracks()[0];
      setHasAudio(Boolean(audioTrack));

      if (audioTrack && typeof AudioContext !== "undefined") {
        const audioContext = new AudioContext();
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        const source = audioContext.createMediaStreamSource(
          new MediaStream([audioTrack]),
        );
        source.connect(analyser);

        if (generation !== generationRef.current) {
          source.disconnect();
          void audioContext.close().catch(() => undefined);
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        resourcesRef.current.audioContext = audioContext;
        resourcesRef.current.source = source;
        const samples = new Uint8Array(analyser.fftSize);

        const sample = () => {
          if (generation !== generationRef.current) {
            return;
          }

          analyser.getByteTimeDomainData(samples);
          let sum = 0;
          for (const value of samples) {
            const normalized = (value - 128) / 128;
            sum += normalized * normalized;
          }
          setLevel(Math.min(1, Math.sqrt(sum / samples.length) * 4.5));
          resourcesRef.current.frame = window.requestAnimationFrame(sample);
        };

        resourcesRef.current.frame = window.requestAnimationFrame(sample);
      }
    } catch (startError) {
      if (generation !== generationRef.current) {
        return;
      }

      const name = startError instanceof DOMException ? startError.name : "";
      setError(
        name === "NotAllowedError" || name === "SecurityError"
          ? "Camera or microphone access is blocked for this site. Allow it in your browser, then run the test again."
          : "The selected camera or microphone is unavailable. Pick another device on the Audio & Video tab.",
      );
      stopTest();
    } finally {
      setStarting(false);
    }
  }, [selection.audioInput, selection.videoInput, stopTest, supported]);

  const playTestTone = useCallback(async () => {
    if (typeof AudioContext === "undefined") {
      setSpeakerStatus("Not supported");
      return;
    }

    setSpeakerStatus("Playing…");

    const audioContext = new AudioContext();
    const destination = audioContext.createMediaStreamDestination();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;

    oscillator.frequency.value = TEST_TONE_HZ;
    oscillator.type = "sine";
    // A short fade in and out keeps the tone from clicking on cheap speakers.
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.2, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + TEST_TONE_SECONDS);
    oscillator.connect(gain);
    gain.connect(destination);

    const element = document.createElement("audio");
    element.srcObject = destination.stream;

    const routable = element as HTMLAudioElement & {
      setSinkId?: (deviceId: string) => Promise<void>;
    };

    if (selection.audioOutput && typeof routable.setSinkId === "function") {
      try {
        await routable.setSinkId(selection.audioOutput);
      } catch {
        // Output routing is optional; fall back to the system default.
      }
    }

    try {
      oscillator.start(now);
      oscillator.stop(now + TEST_TONE_SECONDS);
      await element.play();
    } catch {
      setSpeakerStatus("Could not play");
      void audioContext.close().catch(() => undefined);
      return;
    }

    window.setTimeout(() => {
      element.pause();
      element.srcObject = null;
      void audioContext.close().catch(() => undefined);
      setSpeakerStatus("Play test tone");
    }, TEST_TONE_SECONDS * 1000 + 150);
  }, [selection.audioOutput]);

  const activeBars = Math.round(level * LEVEL_BAR_COUNT);
  const cameraLabel =
    devices.videoInputs.find((device) => device.deviceId === selection.videoInput)
      ?.label ?? "No camera selected";
  const microphoneLabel =
    devices.audioInputs.find((device) => device.deviceId === selection.audioInput)
      ?.label ?? "No microphone selected";
  const speakerLabel =
    devices.audioOutputs.find((device) => device.deviceId === selection.audioOutput)
      ?.label ?? "System default output";

  return (
    <Card aria-labelledby="device-test-heading" padding="md">
      <Card.Header>
        <Card.Title id="device-test-heading">Device test</Card.Title>
        <Card.Description>
          Check your camera, microphone, and speakers before your next meeting.
          The preview stays in this browser.
        </Card.Description>
      </Card.Header>
      <Card.Content className="grid gap-5">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            disabled={starting}
            onClick={() => {
              if (testing) {
                stopTest();
                return;
              }

              void startTest();
            }}
            size="sm"
            startIcon={testing ? <VolumeX className="size-4" /> : <Play className="size-4" />}
          >
            {testing ? "Stop test" : starting ? "Starting…" : "Start test"}
          </Button>
          {testing ? (
            <Badge color="success" size="sm" variant="soft">
              Live preview
            </Badge>
          ) : null}
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-secondary-foreground">
              Camera preview
            </span>
            <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-surface-3">
              <video
                aria-label="Camera preview"
                className={
                  hasVideo
                    ? "size-full object-cover"
                    : "pointer-events-none absolute size-px opacity-0"
                }
                muted
                playsInline
                ref={videoRef}
              />
              {!hasVideo ? (
                <span className="flex flex-col items-center gap-2 text-secondary-foreground">
                  <VideoIcon aria-hidden="true" className="size-8" />
                  <span className="text-sm">
                    {testing ? "No camera track" : "Start the test to preview"}
                  </span>
                </span>
              ) : null}
              <span className="absolute bottom-2 left-2 max-w-[calc(100%-1rem)] truncate rounded-full bg-foreground/60 px-2.5 py-1 text-xs font-medium text-background backdrop-blur-md">
                {cameraLabel}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-sm font-medium text-secondary-foreground">
                  <Mic aria-hidden="true" className="size-4" />
                  Microphone
                </span>
                <span className="text-sm text-muted-foreground">
                  {testing && hasAudio ? "Listening…" : "Idle"}
                </span>
              </div>
              <div
                aria-label="Microphone input level"
                aria-valuemax={100}
                aria-valuemin={0}
                aria-valuenow={Math.round(level * 100)}
                className="mt-2 flex items-center gap-1"
                role="meter"
              >
                {Array.from({ length: LEVEL_BAR_COUNT }, (_, index) => (
                  <span
                    aria-hidden="true"
                    className={`h-3 w-1.5 rounded-full ${
                      index < activeBars ? "bg-success" : "bg-muted"
                    }`}
                    key={index}
                  />
                ))}
              </div>
              <p className="mt-1 truncate text-sm text-muted-foreground">
                {microphoneLabel}
              </p>
            </div>

            <Separator />

            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-sm font-medium text-secondary-foreground">
                  <Play aria-hidden="true" className="size-4" />
                  Speaker
                </span>
                <Button
                  appearance="ghost"
                  disabled={speakerStatus === "Playing…"}
                  onClick={() => {
                    void playTestTone();
                  }}
                  size="sm"
                  variant="secondary"
                >
                  {speakerStatus}
                </Button>
              </div>
              <p className="mt-1 truncate text-sm text-muted-foreground">
                {speakerLabel}
              </p>
            </div>

            <Separator />

            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <span className="text-secondary-foreground">Devices detected</span>
              <span className="text-muted-foreground">
                {devices.audioInputs.length} microphone
                {devices.audioInputs.length === 1 ? "" : "s"} ·{" "}
                {devices.videoInputs.length} camera
                {devices.videoInputs.length === 1 ? "" : "s"}
              </span>
            </div>

            {devices.audioInputs.length === 0 && devices.videoInputs.length === 0 ? (
              <Button
                appearance="outline"
                onClick={() => {
                  void requestPermission();
                }}
                size="sm"
                variant="secondary"
              >
                Allow device access
              </Button>
            ) : null}
          </div>
        </div>
      </Card.Content>
    </Card>
  );
}
