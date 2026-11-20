"use client";

import { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  RadioGroup,
  Select,
  SelectItem,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
  toast,
} from "@openmeet/ui";
import { AppWindow, Mic, Monitor, PanelsTopLeft, Video, Volume2 } from "lucide-react";

import { getJitsiControlApi, runJitsiCommand } from "@/components/meeting/jitsi-api";

type ShareSource = "screen" | "tab" | "window";
export type RecordingMode = "audio" | "full";

interface MediaDeviceOption {
  deviceId: string;
  label: string;
}

interface DeviceLists {
  audioInput: MediaDeviceOption[];
  audioOutput: MediaDeviceOption[];
  videoInput: MediaDeviceOption[];
}

const EMPTY_DEVICE_LISTS: DeviceLists = {
  audioInput: [],
  audioOutput: [],
  videoInput: [],
};

function readDeviceList(value: unknown): MediaDeviceOption[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const options: MediaDeviceOption[] = [];

  for (const entry of value) {
    if (!entry || typeof entry !== "object") {
      continue;
    }

    const record = entry as { deviceId?: unknown; label?: unknown };
    const deviceId = typeof record.deviceId === "string" ? record.deviceId : "";

    if (!deviceId) {
      continue;
    }

    options.push({
      deviceId,
      label: typeof record.label === "string" && record.label ? record.label : "Device",
    });
  }

  return options;
}

function readCurrentDeviceId(value: unknown, key: keyof DeviceLists) {
  if (!value || typeof value !== "object") {
    return "";
  }

  const entry = (value as Record<string, unknown>)[key];

  if (!entry || typeof entry !== "object") {
    return "";
  }

  const deviceId = (entry as { deviceId?: unknown }).deviceId;
  return typeof deviceId === "string" ? deviceId : "";
}

function DeviceField({
  icon,
  label,
  onChange,
  options,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  onChange: (deviceId: string) => void;
  options: MediaDeviceOption[];
  value: string;
}) {
  return (
    <div className="grid gap-1.5">
      <span className="flex items-center gap-1.5 text-sm font-medium text-secondary-foreground">
        {icon}
        {label}
      </span>
      {options.length === 0 ? (
        <p className="text-sm text-muted-foreground">No device detected.</p>
      ) : (
        <Select aria-label={label} onValueChange={onChange} value={value || options[0].deviceId}>
          {options.map((option) => (
            <SelectItem key={option.deviceId} value={option.deviceId}>
              {option.label}
            </SelectItem>
          ))}
        </Select>
      )}
    </div>
  );
}

/**
 * Device settings backed by the real Jitsi device APIs
 * (`getAvailableDevices` / `getCurrentDevices` / `setAudioInputDevice` and
 * friends). Changes apply to the live call immediately.
 */
export function DeviceSettingsDialog({
  onClose,
  open,
}: {
  onClose: () => void;
  open: boolean;
}) {
  const [devices, setDevices] = useState<DeviceLists>(EMPTY_DEVICE_LISTS);
  const [selected, setSelected] = useState({
    audioInput: "",
    audioOutput: "",
    videoInput: "",
  });
  const [noiseSuppression, setNoiseSuppression] = useState(true);
  const hasDevices =
    devices.audioInput.length + devices.audioOutput.length + devices.videoInput.length >
    0;

  useEffect(() => {
    if (!open) {
      return;
    }

    const api = getJitsiControlApi();

    if (!api?.getAvailableDevices) {
      return;
    }

    let cancelled = false;

    void Promise.resolve(api.getAvailableDevices())
      .then((available) => {
        if (cancelled || !available || typeof available !== "object") {
          return;
        }

        const record = available as Record<string, unknown>;
        setDevices({
          audioInput: readDeviceList(record.audioInput),
          audioOutput: readDeviceList(record.audioOutput),
          videoInput: readDeviceList(record.videoInput),
        });
      })
      .catch(() => {
        if (!cancelled) {
          setDevices(EMPTY_DEVICE_LISTS);
        }
      });

    void Promise.resolve(api.getCurrentDevices?.())
      .then((current) => {
        if (cancelled) {
          return;
        }

        setSelected({
          audioInput: readCurrentDeviceId(current, "audioInput"),
          audioOutput: readCurrentDeviceId(current, "audioOutput"),
          videoInput: readCurrentDeviceId(current, "videoInput"),
        });
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [open]);

  function applyDevice(kind: keyof DeviceLists, deviceId: string) {
    const api = getJitsiControlApi();
    const option = devices[kind].find((entry) => entry.deviceId === deviceId);

    if (!api || !option) {
      return;
    }

    setSelected((current) => ({ ...current, [kind]: deviceId }));

    const setter =
      kind === "audioInput"
        ? api.setAudioInputDevice
        : kind === "audioOutput"
          ? api.setAudioOutputDevice
          : api.setVideoInputDevice;

    void Promise.resolve(setter?.call(api, option.label, deviceId))
      .then(() => toast.success(`${option.label} selected.`))
      .catch(() => toast.error("That device could not be selected."));
  }

  return (
    <Dialog
      onOpenChange={(next: boolean) => {
        if (!next) {
          onClose();
        }
      }}
      open={open}
    >
      <Dialog.Popup size="sm">
        <Dialog.Header>
          <Dialog.Title>Device settings</Dialog.Title>
          <Dialog.Description>
            Choose which devices this meeting uses. Changes apply to the live call.
          </Dialog.Description>
        </Dialog.Header>
        <Dialog.Body>
          {!hasDevices ? (
            <p className="text-sm text-secondary-foreground">
              Devices are available once the call has connected.
            </p>
          ) : (
            <div className="grid gap-4">
              <DeviceField
                icon={<Mic className="size-4" />}
                label="Microphone"
                onChange={(deviceId) => applyDevice("audioInput", deviceId)}
                options={devices.audioInput}
                value={selected.audioInput}
              />
              <DeviceField
                icon={<Video className="size-4" />}
                label="Camera"
                onChange={(deviceId) => applyDevice("videoInput", deviceId)}
                options={devices.videoInput}
                value={selected.videoInput}
              />
              <DeviceField
                icon={<Volume2 className="size-4" />}
                label="Speaker"
                onChange={(deviceId) => applyDevice("audioOutput", deviceId)}
                options={devices.audioOutput}
                value={selected.audioOutput}
              />
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">Noise suppression</p>
                  <p className="text-sm text-secondary-foreground">
                    Reduce steady background noise on your microphone.
                  </p>
                </div>
                <Switch
                  aria-label="Noise suppression"
                  checked={noiseSuppression}
                  onCheckedChange={(checked: boolean) => {
                    setNoiseSuppression(checked);
                    runJitsiCommand("setNoiseSuppressionEnabled", checked);
                  }}
                />
              </div>
            </div>
          )}
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Action appearance="solid" shape="rounded" size="md" variant="primary">
            Done
          </Dialog.Action>
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog>
  );
}

function OptionRow({
  checked,
  description,
  onCheckedChange,
  title,
}: {
  checked: boolean;
  description: string;
  onCheckedChange: (checked: boolean) => void;
  title: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-sm text-secondary-foreground">{description}</p>
      </div>
      <Switch aria-label={title} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

/**
 * Host meeting options. Both toggles are broadcast to every participant over the
 * Jitsi data channel, so a participant's control surface reflects the host's
 * policy rather than a local-only preference.
 */
export function MeetingOptionsDialog({
  allowChat,
  allowReactions,
  isHost,
  onAllowChatChange,
  onAllowReactionsChange,
  onClose,
  open,
}: {
  allowChat: boolean;
  allowReactions: boolean;
  isHost: boolean;
  onAllowChatChange: (allowed: boolean) => void;
  onAllowReactionsChange: (allowed: boolean) => void;
  onClose: () => void;
  open: boolean;
}) {
  return (
    <Dialog
      onOpenChange={(next: boolean) => {
        if (!next) {
          onClose();
        }
      }}
      open={open}
    >
      <Dialog.Popup size="sm">
        <Dialog.Header>
          <Dialog.Title>Meeting options</Dialog.Title>
          <Dialog.Description>
            {isHost
              ? "These controls apply to everyone in this meeting."
              : "Only the host can change these options."}
          </Dialog.Description>
        </Dialog.Header>
        <Dialog.Body>
          <div className="grid gap-4">
            <OptionRow
              checked={allowReactions}
              description="Let participants send emoji reactions during the meeting."
              onCheckedChange={(checked) => {
                if (isHost) {
                  onAllowReactionsChange(checked);
                }
              }}
              title="Allow reactions"
            />
            <OptionRow
              checked={allowChat}
              description="Let participants use the in-meeting chat panel."
              onCheckedChange={(checked) => {
                if (isHost) {
                  onAllowChatChange(checked);
                }
              }}
              title="Allow meeting chat"
            />
          </div>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Action appearance="solid" shape="rounded" size="md" variant="primary">
            Done
          </Dialog.Action>
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog>
  );
}

const SHARE_SOURCE_COPY: Record<ShareSource, { description: string; frameRate: number }> = {
  screen: {
    description:
      "Best for slides and documents. Sharpness is prioritised over motion.",
    frameRate: 5,
  },
  tab: {
    description: "Best for video or animation played in a browser tab.",
    frameRate: 30,
  },
  window: {
    description: "Only one application window is captured.",
    frameRate: 15,
  },
};

/**
 * Pre-share picker. The exact screen, window, or tab is always chosen in the
 * browser's own capture prompt — this dialog captures intent and tunes the Jitsi
 * desktop-sharing frame rate before that prompt opens.
 */
export function ScreenShareDialog({
  onClose,
  onShare,
  open,
}: {
  onClose: () => void;
  onShare: () => void;
  open: boolean;
}) {
  const [source, setSource] = useState<ShareSource>("screen");

  return (
    <Dialog
      onOpenChange={(next: boolean) => {
        if (!next) {
          onClose();
        }
      }}
      open={open}
    >
      <Dialog.Popup size="md">
        <Dialog.Header>
          <Dialog.Title>Share content</Dialog.Title>
          <Dialog.Description>
            Pick what you plan to share. Your browser then asks which screen,
            window, or tab to capture.
          </Dialog.Description>
        </Dialog.Header>
        <Dialog.Body>
          <Tabs
            onValueChange={(value: string) => setSource(value as ShareSource)}
            value={source}
          >
            <TabsList align="stretch" aria-label="Share source" className="w-full" size="md" variant="boxed">
              <TabsTrigger className="flex-1" icon={<Monitor className="size-4" />} value="screen">
                Entire screen
              </TabsTrigger>
              <TabsTrigger className="flex-1" icon={<AppWindow className="size-4" />} value="window">
                Window
              </TabsTrigger>
              <TabsTrigger className="flex-1" icon={<PanelsTopLeft className="size-4" />} value="tab">
                Browser tab
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <p className="mt-3 text-sm text-secondary-foreground">
            {SHARE_SOURCE_COPY[source].description}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Shared at up to {SHARE_SOURCE_COPY[source].frameRate} frames per second.
            Tab and system audio are offered by your browser in the capture prompt.
          </p>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Cancel appearance="outline" shape="rounded" size="md" variant="secondary">
            Cancel
          </Dialog.Cancel>
          <Button
            onClick={() => {
              runJitsiCommand("overwriteConfig", {
                desktopSharingFrameRate: {
                  max: SHARE_SOURCE_COPY[source].frameRate,
                },
              });
              onClose();
              onShare();
            }}
            size="md"
            variant="primary"
          >
            Share
          </Button>
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog>
  );
}

/**
 * Start-recording confirmation. Only the modes this deployment's recorder can
 * actually produce are selectable — Jibri here writes a full audio+video file,
 * so audio-only is shown but disabled instead of silently recording video.
 */
export function StartRecordingDialog({
  onClose,
  onStart,
  open,
}: {
  onClose: () => void;
  onStart: (mode: RecordingMode) => void;
  open: boolean;
}) {
  const [mode, setMode] = useState<RecordingMode>("full");

  return (
    <Dialog
      onOpenChange={(next: boolean) => {
        if (!next) {
          onClose();
        }
      }}
      open={open}
    >
      <Dialog.Popup size="md">
        <Dialog.Header>
          <Dialog.Title>Start recording</Dialog.Title>
          <Dialog.Description>
            Everyone in the meeting is notified as soon as recording begins.
          </Dialog.Description>
        </Dialog.Header>
        <Dialog.Body>
          <RadioGroup
            aria-label="Recording mode"
            items={[
              {
                description: "Audio, video, and any shared content.",
                label: "Full recording",
                value: "full",
              },
              {
                description:
                  "Not available in this deployment — the recorder always captures audio and video.",
                disabled: true,
                label: "Audio only",
                value: "audio",
              },
            ]}
            onValueChange={(value: string) => setMode(value as RecordingMode)}
            value={mode}
          />
          <p className="mt-4 text-xs text-secondary-foreground">
            By starting, you confirm you have consent to record this meeting under your
            organization&rsquo;s policy. AI notes are generated from the recording once it
            finishes processing.
          </p>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Cancel appearance="outline" shape="rounded" size="md" variant="secondary">
            Cancel
          </Dialog.Cancel>
          <Dialog.Action
            appearance="solid"
            onClick={() => onStart(mode)}
            shape="rounded"
            size="md"
            variant="primary"
          >
            Start recording
          </Dialog.Action>
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog>
  );
}

export function StopRecordingDialog({
  elapsedLabel,
  onClose,
  onStop,
  open,
}: {
  elapsedLabel: string;
  onClose: () => void;
  onStop: () => void;
  open: boolean;
}) {
  return (
    <Dialog
      onOpenChange={(next: boolean) => {
        if (!next) {
          onClose();
        }
      }}
      open={open}
    >
      <Dialog.Popup size="sm">
        <Dialog.Header>
          <Dialog.Title>Stop recording?</Dialog.Title>
          <Dialog.Description>
            {elapsedLabel} recorded so far. Processing and AI notes continue in the
            background after you stop.
          </Dialog.Description>
        </Dialog.Header>
        <Dialog.Footer>
          <Dialog.Cancel appearance="outline" shape="rounded" size="md" variant="secondary">
            Continue recording
          </Dialog.Cancel>
          <Button
            appearance="solid"
            onClick={() => {
              onClose();
              onStop();
            }}
            shape="rounded"
            size="md"
            variant="destructive"
          >
            Stop recording
          </Button>
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog>
  );
}
