"use client";

import { useState, useTransition } from "react";
import { SettingsRow, SettingsSection, Switch, toast } from "@openmeet/ui";
import { Video } from "lucide-react";
import { setOrgRecordingAllowedAction } from "@/app/(portal)/admin/actions";
import { notifySaved } from "@/components/profile/profile-parts";

/** Organization-wide settings. Each switch saves on change. */
export function OrgSettingsSection({
  organizationId,
  recordingAllowed: initialRecordingAllowed,
  recordingAvailable,
}: {
  organizationId: string;
  recordingAllowed: boolean;
  /** False when the server runs with RECORDING_MODE=off (or no storage). */
  recordingAvailable: boolean;
}) {
  const [recordingAllowed, setRecordingAllowed] = useState(initialRecordingAllowed);
  const [pending, startTransition] = useTransition();

  const onRecordingChange = (next: boolean) => {
    const previous = recordingAllowed;
    setRecordingAllowed(next);
    startTransition(async () => {
      const result = await setOrgRecordingAllowedAction(organizationId, next).catch(() => null);
      if (!result?.ok) {
        setRecordingAllowed(previous);
        toast.error("Could not save. Try again.");
        return;
      }
      if (result.stoppedCount > 0) {
        toast.success(
          result.stoppedCount === 1
            ? "Saved. The recording in progress was stopped and saved."
            : `Saved. ${result.stoppedCount} recordings in progress were stopped and saved.`,
        );
      } else {
        notifySaved();
      }
    });
  };

  return (
    <SettingsSection title="Settings">
      <SettingsRow
        description={
          recordingAvailable
            ? "Hosts can record calls. Turning this off stops recordings in progress; saved recordings stay."
            : "Recording is turned off on this server."
        }
        disabled={!recordingAvailable}
        htmlFor="org-setting-recording"
        icon={<Video />}
        label="Allow recording"
      >
        <Switch
          checked={recordingAvailable && recordingAllowed}
          disabled={!recordingAvailable || pending}
          id="org-setting-recording"
          onCheckedChange={onRecordingChange}
        />
      </SettingsRow>
    </SettingsSection>
  );
}
