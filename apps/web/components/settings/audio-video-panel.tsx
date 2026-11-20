"use client";

import { useEffect, useState } from "react";
import { Button, Card, Select, SelectItem, Separator } from "@openmeet/ui";
import { Camera, Mic, ShieldCheck, Volume2 } from "lucide-react";
import {
  LabelledControl,
  ToggleRow,
} from "@/components/settings/settings-primitives";
import {
  MEDIA_PREFERENCE_KEYS,
  readStoredBoolean,
  useDeviceSelection,
  useMediaDevices,
  writeStoredPreference,
  type DeviceOption,
} from "@/components/settings/media-preferences";

function DeviceSelect({
  hint,
  emptyLabel,
  label,
  onChange,
  options,
  value,
}: {
  hint?: string;
  emptyLabel: string;
  label: string;
  onChange: (deviceId: string) => void;
  options: DeviceOption[];
  value: string;
}) {
  return (
    <LabelledControl hint={hint} label={label}>
      {(labelId) =>
        options.length === 0 ? (
          <Select
            aria-labelledby={labelId}
            disabled
            placeholder={emptyLabel}
            value=""
          >
            <SelectItem value="">{emptyLabel}</SelectItem>
          </Select>
        ) : (
          <Select
            aria-labelledby={labelId}
            onValueChange={onChange}
            placeholder={emptyLabel}
            value={value}
          >
            {options.map((option) => (
              <SelectItem key={option.deviceId} value={option.deviceId}>
                {option.label}
              </SelectItem>
            ))}
          </Select>
        )
      }
    </LabelledControl>
  );
}

/**
 * Real device selection. Everything here is enumerated from
 * `navigator.mediaDevices` and stored under the same `openmeet-connect-*` keys the
 * meeting prejoin reads, so a choice made in Settings is the choice the prejoin
 * offers on the next join.
 */
export function AudioVideoPanel() {
  const { devices, labelsAvailable, requestPermission, supported } = useMediaDevices();
  const { selectDevice, selection } = useDeviceSelection(devices);
  const [noiseSuppression, setNoiseSuppression] = useState(true);
  const [startWithAudioMuted, setStartWithAudioMuted] = useState(false);
  const [startWithVideoMuted, setStartWithVideoMuted] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    // Stored join preferences live in localStorage, which the server render
    // cannot see; hydrate them once after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNoiseSuppression(readStoredBoolean(MEDIA_PREFERENCE_KEYS.noiseSuppression, true));
    setStartWithAudioMuted(
      readStoredBoolean(MEDIA_PREFERENCE_KEYS.startWithAudioMuted, false),
    );
    setStartWithVideoMuted(
      readStoredBoolean(MEDIA_PREFERENCE_KEYS.startWithVideoMuted, false),
    );
  }, []);

  function persistToggle(
    key: (typeof MEDIA_PREFERENCE_KEYS)[
      | "noiseSuppression"
      | "startWithAudioMuted"
      | "startWithVideoMuted"],
    setter: (value: boolean) => void,
  ) {
    return (checked: boolean) => {
      setter(checked);
      writeStoredPreference(key, String(checked));
    };
  }

  return (
    <Card aria-labelledby="audio-video-heading" padding="md">
      <Card.Header>
        <Card.Title id="audio-video-heading">Audio &amp; Video</Card.Title>
        <Card.Description>
          Choose the devices and join behaviour used the next time you enter a
          meeting. These are saved on this device only.
        </Card.Description>
      </Card.Header>
      <Card.Content className="grid gap-5">
        {!supported ? (
          <p className="text-sm text-secondary-foreground">
            This browser does not expose media devices, so OpenMeet cannot list
            your microphone, camera, or speakers here.
          </p>
        ) : null}

        {supported && !labelsAvailable ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-2 px-4 py-3">
            <p className="text-sm text-secondary-foreground">
              Allow microphone and camera access once so your devices can be
              listed by name. Nothing is recorded.
            </p>
            <Button
              appearance="outline"
              disabled={requesting}
              onClick={() => {
                setRequesting(true);
                void requestPermission()
                  .then((granted) => setPermissionDenied(!granted))
                  .finally(() => setRequesting(false));
              }}
              size="sm"
              variant="secondary"
            >
              {requesting ? "Waiting for permission…" : "Allow access"}
            </Button>
          </div>
        ) : null}

        {permissionDenied ? (
          <p className="text-sm text-destructive">
            Access was blocked. Grant microphone and camera permission for this
            site in your browser settings, then try again.
          </p>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <DeviceSelect
            emptyLabel="No microphone found"
            label="Microphone"
            onChange={(deviceId) => selectDevice("audioInput", deviceId)}
            options={devices.audioInputs}
            value={selection.audioInput}
          />
          <DeviceSelect
            emptyLabel="No camera found"
            label="Camera"
            onChange={(deviceId) => selectDevice("videoInput", deviceId)}
            options={devices.videoInputs}
            value={selection.videoInput}
          />
          <DeviceSelect
            emptyLabel="System default"
            hint={
              devices.audioOutputs.length === 0
                ? "Your browser manages speaker output."
                : undefined
            }
            label="Speaker"
            onChange={(deviceId) => selectDevice("audioOutput", deviceId)}
            options={devices.audioOutputs}
            value={selection.audioOutput}
          />
        </div>

        <Separator />

        <div className="grid gap-4">
          <ToggleRow
            checked={startWithAudioMuted}
            description="Join every meeting with your microphone off until you unmute."
            icon={<Mic className="size-5" />}
            onCheckedChange={persistToggle(
              MEDIA_PREFERENCE_KEYS.startWithAudioMuted,
              setStartWithAudioMuted,
            )}
            title="Start with microphone muted"
          />
          <ToggleRow
            checked={startWithVideoMuted}
            description="Join every meeting with your camera off until you turn it on."
            icon={<Camera className="size-5" />}
            onCheckedChange={persistToggle(
              MEDIA_PREFERENCE_KEYS.startWithVideoMuted,
              setStartWithVideoMuted,
            )}
            title="Start with camera off"
          />
          <ToggleRow
            checked={noiseSuppression}
            description="Reduce background noise from your microphone during calls."
            icon={<ShieldCheck className="size-5" />}
            onCheckedChange={persistToggle(
              MEDIA_PREFERENCE_KEYS.noiseSuppression,
              setNoiseSuppression,
            )}
            title="Noise suppression"
          />
        </div>

        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Volume2 aria-hidden="true" className="size-4" />
          Device choices apply to this browser. Use Device Test to confirm they
          work before your next meeting.
        </p>
      </Card.Content>
    </Card>
  );
}
