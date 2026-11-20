"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Device preferences are per-browser, so they live in localStorage rather than
 * on `User`. The noise-suppression key is the one the meeting prejoin
 * (`components/connect/meeting-prejoin.tsx`) already writes; the device-id keys
 * follow the same `openmeet-connect-*` namespace so the prejoin can adopt them as
 * its initial selection without a second vocabulary.
 */
export const MEDIA_PREFERENCE_KEYS = {
  audioInput: "openmeet-connect-audio-input",
  audioOutput: "openmeet-connect-audio-output",
  noiseSuppression: "openmeet-connect-noise-suppression",
  notificationSound: "openmeet-connect-notification-sound",
  startWithAudioMuted: "openmeet-connect-start-audio-muted",
  startWithVideoMuted: "openmeet-connect-start-video-muted",
  videoInput: "openmeet-connect-video-input",
} as const;

export type MediaPreferenceKey =
  (typeof MEDIA_PREFERENCE_KEYS)[keyof typeof MEDIA_PREFERENCE_KEYS];

export function readStoredPreference(key: MediaPreferenceKey) {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.localStorage.getItem(key);
  } catch {
    // Private browsing modes can deny storage; a missing preference is fine.
    return null;
  }
}

export function writeStoredPreference(key: MediaPreferenceKey, value: string) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(key, value);
  } catch {
    // A denied write must never break the settings screen.
  }
}

export function readStoredBoolean(key: MediaPreferenceKey, fallback: boolean) {
  const stored = readStoredPreference(key);

  if (stored === "true") {
    return true;
  }

  if (stored === "false") {
    return false;
  }

  return fallback;
}

export interface DeviceOption {
  deviceId: string;
  label: string;
}

export interface MediaDeviceLists {
  audioInputs: DeviceOption[];
  audioOutputs: DeviceOption[];
  videoInputs: DeviceOption[];
}

function fallbackLabel(kind: MediaDeviceKind, index: number) {
  if (kind === "audioinput") {
    return `Microphone ${index + 1}`;
  }

  if (kind === "videoinput") {
    return `Camera ${index + 1}`;
  }

  return `Speaker ${index + 1}`;
}

function toDeviceOptions(devices: MediaDeviceInfo[], kind: MediaDeviceKind) {
  return devices
    .filter((device) => device.kind === kind && device.deviceId)
    .map((device, index) => ({
      deviceId: device.deviceId,
      label: device.label || fallbackLabel(kind, index),
    }));
}

/**
 * Enumerates real media devices and keeps the list fresh across plug/unplug.
 * Labels are only exposed by the browser once a capture permission has been
 * granted, so `labelsAvailable` tells the UI when to offer the permission
 * prompt instead of silently showing "Microphone 1".
 */
export function useMediaDevices() {
  const [devices, setDevices] = useState<MediaDeviceLists>({
    audioInputs: [],
    audioOutputs: [],
    videoInputs: [],
  });
  const [labelsAvailable, setLabelsAvailable] = useState(true);
  const [supported, setSupported] = useState(true);

  const refresh = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.enumerateDevices) {
      setSupported(false);
      return;
    }

    try {
      const found = await navigator.mediaDevices.enumerateDevices();
      setDevices({
        audioInputs: toDeviceOptions(found, "audioinput"),
        audioOutputs: toDeviceOptions(found, "audiooutput"),
        videoInputs: toDeviceOptions(found, "videoinput"),
      });
      setLabelsAvailable(
        found.length === 0 || found.some((device) => Boolean(device.label)),
      );
    } catch {
      setSupported(false);
    }
  }, []);

  useEffect(() => {
    // `refresh` reads an external system (navigator.mediaDevices) that only
    // exists in the browser, so the first read necessarily happens after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();

    const mediaDevices =
      typeof navigator === "undefined" ? undefined : navigator.mediaDevices;
    const handler = () => {
      void refresh();
    };

    mediaDevices?.addEventListener?.("devicechange", handler);

    return () => {
      mediaDevices?.removeEventListener?.("devicechange", handler);
    };
  }, [refresh]);

  /**
   * Requests a short-lived capture so the browser reveals device labels, then
   * releases every track immediately. Nothing is recorded or transmitted.
   */
  const requestPermission = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setSupported(false);
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: true,
      });
      stream.getTracks().forEach((track) => track.stop());
      await refresh();
      return true;
    } catch {
      try {
        const audioOnly = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioOnly.getTracks().forEach((track) => track.stop());
        await refresh();
        return true;
      } catch {
        return false;
      }
    }
  }, [refresh]);

  return { devices, labelsAvailable, refresh, requestPermission, supported };
}

/**
 * Resolves a stored device id against the devices actually present right now.
 * A device that has been unplugged must not leave the select showing a dead
 * value, so this falls back to the system default entry.
 */
export function resolveDeviceSelection(
  options: DeviceOption[],
  storedDeviceId: string | null,
) {
  if (storedDeviceId && options.some((option) => option.deviceId === storedDeviceId)) {
    return storedDeviceId;
  }

  return options[0]?.deviceId ?? "";
}

export interface DeviceSelection {
  audioInput: string;
  audioOutput: string;
  videoInput: string;
}

/**
 * Holds the three device selections, hydrating from localStorage after mount
 * (never during render, so server and client markup match) and writing every
 * change straight back. Both the Audio & Video tab and the Device Test tab read
 * through this hook, which is why an unplugged device reconciles identically in
 * either place.
 */
export function useDeviceSelection(devices: MediaDeviceLists) {
  const [selection, setSelection] = useState<DeviceSelection>({
    audioInput: "",
    audioOutput: "",
    videoInput: "",
  });

  useEffect(() => {
    // Reconciles the stored selection against the devices the browser actually
    // reports; both inputs are external and only readable after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelection((current) => {
      const next: DeviceSelection = {
        audioInput: resolveDeviceSelection(
          devices.audioInputs,
          current.audioInput || readStoredPreference(MEDIA_PREFERENCE_KEYS.audioInput),
        ),
        audioOutput: resolveDeviceSelection(
          devices.audioOutputs,
          current.audioOutput || readStoredPreference(MEDIA_PREFERENCE_KEYS.audioOutput),
        ),
        videoInput: resolveDeviceSelection(
          devices.videoInputs,
          current.videoInput || readStoredPreference(MEDIA_PREFERENCE_KEYS.videoInput),
        ),
      };

      return next.audioInput === current.audioInput &&
        next.audioOutput === current.audioOutput &&
        next.videoInput === current.videoInput
        ? current
        : next;
    });
  }, [devices]);

  const selectDevice = useCallback(
    (kind: keyof DeviceSelection, deviceId: string) => {
      setSelection((current) => ({ ...current, [kind]: deviceId }));
      writeStoredPreference(MEDIA_PREFERENCE_KEYS[kind], deviceId);
    },
    [],
  );

  return { selectDevice, selection };
}
