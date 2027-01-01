"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { Avatar, Button, Input, SettingsRow, SettingsSection, toast } from "@openmeet/ui";
import { Camera, LoaderCircle, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { notifySaved, PresenceMenu } from "@/components/profile/profile-parts";
import { usePresence } from "@/components/profile/use-presence";

const ACCEPTED_IMAGES = "image/png,image/jpeg,image/gif,image/webp";

async function patchProfile(fields: { avatar?: File; name: string; removeAvatar?: boolean }) {
  const formData = new FormData();
  formData.set("name", fields.name);
  if (fields.avatar) formData.set("avatar", fields.avatar);
  if (fields.removeAvatar) formData.set("removeAvatar", "true");
  const response = await workspaceFetch("/api/profile", { body: formData, method: "PATCH" });
  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
    user?: { image?: string | null; name?: string };
  };
  if (!response.ok) throw new Error(payload.error ?? "Could not save your profile.");
  return payload.user ?? {};
}

/**
 * Edits name, photo and status. Every field saves on its own: the photo when
 * chosen, text fields on blur or Enter. No save button.
 */
export function ProfileEditor({
  initialAvatarUrl,
  initialName,
  onSaved,
}: {
  initialAvatarUrl: string | null;
  initialName: string;
  onSaved?: (profile: { avatarUrl: string | null; name: string }) => void;
}) {
  const router = useRouter();
  const presence = usePresence();
  const nameId = useId();
  const statusId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const savedName = useRef(initialName);
  const [name, setName] = useState(initialName);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl);
  const [statusDraft, setStatusDraft] = useState("");
  const [uploading, setUploading] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);

  useEffect(() => {
    // The stored status arrives after mount; seed the draft once it does.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStatusDraft(presence.statusText);
  }, [presence.statusText]);

  async function saveName() {
    const next = name.replace(/\s+/g, " ").trim();
    if (next === savedName.current) {
      setName(next);
      return;
    }
    if (!next) {
      setNameError("Enter a display name.");
      return;
    }
    setNameError(null);
    try {
      const user = await patchProfile({ name: next });
      savedName.current = user.name ?? next;
      setName(savedName.current);
      onSaved?.({ avatarUrl, name: savedName.current });
      notifySaved();
      router.refresh();
    } catch (error) {
      setNameError(error instanceof Error ? error.message : "Could not save your name.");
    }
  }

  async function saveAvatar(file: File | null, remove = false) {
    setUploading(true);
    try {
      const user = await patchProfile({ avatar: file ?? undefined, name: savedName.current, removeAvatar: remove });
      const next = user.image ?? null;
      setAvatarUrl(next);
      onSaved?.({ avatarUrl: next, name: savedName.current });
      notifySaved(remove ? "Photo removed" : "Photo updated");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update your photo.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function saveStatus() {
    const next = statusDraft.trim();
    if (next === presence.statusText) return;
    if (await presence.setStatusText(next)) notifySaved();
  }

  return (
    <SettingsSection title="Profile" description="How you appear in meetings, chat and the directory.">
      <SettingsRow
        description="PNG, JPEG, GIF or WebP, up to 1 MB."
        label="Photo"
      >
        <Avatar
          alt={name}
          className="size-10"
          fallback={name}
          shape="rounded"
          size="md"
          src={avatarUrl ?? undefined}
        />
        <Button
          appearance="outline"
          className="max-sm:min-h-11"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          size="sm"
          startIcon={
            uploading ? <LoaderCircle className="size-4 animate-spin" /> : <Camera className="size-4" />
          }
          variant="secondary"
        >
          {avatarUrl ? "Change" : "Upload"}
        </Button>
        {avatarUrl ? (
          <Button
            appearance="ghost"
            aria-label="Remove photo"
            className="max-sm:size-11"
            disabled={uploading}
            onClick={() => void saveAvatar(null, true)}
            size="icon-sm"
            variant="secondary"
          >
            <Trash2 className="size-4" />
          </Button>
        ) : null}
        <input
          accept={ACCEPTED_IMAGES}
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void saveAvatar(file);
          }}
          ref={fileRef}
          tabIndex={-1}
          type="file"
        />
      </SettingsRow>
      <SettingsRow htmlFor={nameId} label="Display name" stackOnMobile>
        <div className="flex w-full flex-col gap-1 @lg:w-64">
          <Input
            aria-invalid={nameError ? true : undefined}
            autoComplete="name"
            dir="auto"
            id={nameId}
            maxLength={80}
            onBlur={() => void saveName()}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
              if (event.key === "Escape") {
                setName(savedName.current);
                setNameError(null);
              }
            }}
            value={name}
          />
          {nameError ? (
            <span className="text-[13px] text-destructive" role="alert">
              {nameError}
            </span>
          ) : null}
        </div>
      </SettingsRow>
      {presence.available !== false ? (
        <>
          <SettingsRow
            description="Shown next to your name in chat."
            htmlFor={statusId}
            label="Status"
            stackOnMobile
          >
            <Input
              className="@lg:w-64"
              dir="auto"
              disabled={presence.available !== true}
              id={statusId}
              maxLength={120}
              onBlur={() => void saveStatus()}
              onChange={(event) => setStatusDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.currentTarget.blur();
              }}
              placeholder="What are you working on?"
              value={statusDraft}
            />
          </SettingsRow>
          <SettingsRow label="Availability">
            <PresenceMenu presence={presence} />
          </SettingsRow>
        </>
      ) : null}
    </SettingsSection>
  );
}
