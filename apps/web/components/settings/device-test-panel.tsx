"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button, SettingsRow, SettingsSection } from "@openmeet/ui";
import { Mic, Play, Square, Video as VideoIcon, Volume2 } from "lucide-react";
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
      ?.label ?? "Default camera";
  const microphoneLabel =
    devices.audioInputs.find((device) => device.deviceId === selection.audioInput)
      ?.label ?? "Default microphone";
  const speakerLabel =
    devices.audioOutputs.find((device) => device.deviceId === selection.audioOutput)
      ?.label ?? "System default";

  return (
    <SettingsSection
      description="Check your camera, microphone and speakers before a meeting. Nothing leaves this browser."
      title="Device test"
    >
      <SettingsRow
        description={error ? <span className="text-destructive">{error}</span> : `${cameraLabel} · ${microphoneLabel}`}
        icon={<VideoIcon />}
        label="Camera and microphone"
        below={
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,14rem)] sm:items-end">
            <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-surface-2">
              <video
                aria-label="Camera preview"
                className={hasVideo ? "size-full object-cover" : "pointer-events-none absolute size-px opacity-0"}
                muted
                playsInline
                ref={videoRef}
              />
              {!hasVideo ? (
                <span className="text-[13px] text-muted-foreground">
                  {testing ? "No camera signal" : "Start the test to see your camera"}
                </span>
              ) : null}
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="flex items-center justify-between text-[13px] text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Mic aria-hidden="true" className="size-3.5" />
                  Input level
                </span>
                <span>{testing && hasAudio ? "Listening" : "Idle"}</span>
              </span>
              <div
                aria-label="Microphone input level"
                aria-valuemax={100}
                aria-valuemin={0}
                aria-valuenow={Math.round(level * 100)}
                className="flex items-center gap-1"
                role="meter"
              >
                {Array.from({ length: LEVEL_BAR_COUNT }, (_, index) => (
                  <span
                    aria-hidden="true"
                    className={`h-2.5 flex-1 rounded-full ${index < activeBars ? "bg-success" : "bg-surface-3"}`}
                    key={index}
                  />
                ))}
              </div>
            </div>
          </div>
        }
      >
        <Button
          className="max-sm:min-h-11"
          appearance={testing ? "outline" : "solid"}
          disabled={starting}
          onClick={() => {
            if (testing) {
              stopTest();
              return;
            }
            void startTest();
          }}
          size="sm"
          startIcon={testing ? <Square className="size-3.5" /> : <Play className="size-3.5" />}
          variant={testing ? "secondary" : "primary"}
        >
          {testing ? "Stop" : starting ? "Starting…" : "Start test"}
        </Button>
      </SettingsRow>
      <SettingsRow description={speakerLabel} icon={<Volume2 />} label="Speaker">
        <Button
          appearance="outline"
          className="max-sm:min-h-11"
          disabled={speakerStatus === "Playing…"}
          onClick={() => {
            void playTestTone();
          }}
          size="sm"
          variant="secondary"
        >
          {speakerStatus}
        </Button>
      </SettingsRow>
      {supported && devices.audioInputs.length === 0 && devices.videoInputs.length === 0 ? (
        <SettingsRow description="No devices are listed yet." label="Device access">
          <Button
            appearance="outline"
            className="max-sm:min-h-11"
            onClick={() => {
              void requestPermission();
            }}
            size="sm"
            variant="secondary"
          >
            Allow access
          </Button>
        </SettingsRow>
      ) : null}
    </SettingsSection>
  );
}
