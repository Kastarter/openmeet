"use client";

import { useEffect, useId, useState } from "react";
import { Button, Select, SelectItem, SettingsRow, SettingsSection, Switch } from "@openmeet/ui";
import { Camera, Mic, Volume2 } from "lucide-react";
import { notifySaved } from "@/components/profile/profile-parts";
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
  icon,
  label,
  onChange,
  options,
  value,
}: {
  hint?: string;
  emptyLabel: string;
  icon: React.ReactNode;
  label: string;
  onChange: (deviceId: string) => void;
  options: DeviceOption[];
  value: string;
}) {
  const labelId = useId();
  return (
    <SettingsRow description={hint} icon={icon} label={label} labelId={labelId} stackOnMobile>
      {options.length === 0 ? (
        <Select aria-labelledby={labelId} className="@lg:w-72" disabled placeholder={emptyLabel} value="">
          <SelectItem value="">{emptyLabel}</SelectItem>
        </Select>
      ) : (
        <Select
          aria-labelledby={labelId}
          className="@lg:w-72"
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
      )}
    </SettingsRow>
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

  function toggle(
    key: Parameters<typeof persistToggle>[0],
    setter: (value: boolean) => void,
  ) {
    const save = persistToggle(key, setter);
    return (checked: boolean) => {
      save(checked);
      notifySaved();
    };
  }

  return (
    <div className="flex flex-col gap-8">
      <SettingsSection
        description="Used the next time you join a meeting. Saved on this device."
        title="Devices"
      >
        {!supported ? (
          <p className="px-4 py-3 text-[13px] text-muted-foreground">
            This browser does not list media devices, so OpenMeet cannot show your microphone,
            camera or speakers here.
          </p>
        ) : null}

        {supported && !labelsAvailable ? (
          <SettingsRow
            description={
              permissionDenied
                ? "Access is blocked. Allow the microphone and camera for this site in your browser settings."
                : "Allow access once so your devices show by name. Nothing is recorded."
            }
            label="Device names are hidden"
          >
            <Button
              appearance="outline"
              className="max-sm:min-h-11"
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
              {requesting ? "Waiting…" : "Allow access"}
            </Button>
          </SettingsRow>
        ) : null}

        <DeviceSelect
          emptyLabel="No microphone found"
          icon={<Mic />}
          label="Microphone"
          onChange={(deviceId) => {
            selectDevice("audioInput", deviceId);
            notifySaved();
          }}
          options={devices.audioInputs}
          value={selection.audioInput}
        />
        <DeviceSelect
          emptyLabel="No camera found"
          icon={<Camera />}
          label="Camera"
          onChange={(deviceId) => {
            selectDevice("videoInput", deviceId);
            notifySaved();
          }}
          options={devices.videoInputs}
          value={selection.videoInput}
        />
        <DeviceSelect
          emptyLabel="System default"
          hint={devices.audioOutputs.length === 0 ? "Your browser picks the speaker." : undefined}
          icon={<Volume2 />}
          label="Speaker"
          onChange={(deviceId) => {
            selectDevice("audioOutput", deviceId);
            notifySaved();
          }}
          options={devices.audioOutputs}
          value={selection.audioOutput}
        />
      </SettingsSection>

      <SettingsSection title="When I join a meeting">
        <SettingsRow
          description="Your microphone stays off until you unmute."
          htmlFor="settings-start-muted"
          label="Join with microphone off"
        >
          <Switch
            checked={startWithAudioMuted}
            id="settings-start-muted"
            onCheckedChange={toggle(MEDIA_PREFERENCE_KEYS.startWithAudioMuted, setStartWithAudioMuted)}
          />
        </SettingsRow>
        <SettingsRow
          description="Your camera stays off until you turn it on."
          htmlFor="settings-start-camera-off"
          label="Join with camera off"
        >
          <Switch
            checked={startWithVideoMuted}
            id="settings-start-camera-off"
            onCheckedChange={toggle(MEDIA_PREFERENCE_KEYS.startWithVideoMuted, setStartWithVideoMuted)}
          />
        </SettingsRow>
        <SettingsRow
          description="Reduce background noise from your microphone."
          htmlFor="settings-noise-suppression"
          label="Noise suppression"
        >
          <Switch
            checked={noiseSuppression}
            id="settings-noise-suppression"
            onCheckedChange={toggle(MEDIA_PREFERENCE_KEYS.noiseSuppression, setNoiseSuppression)}
          />
        </SettingsRow>
      </SettingsSection>
    </div>
  );
}
