"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Camera, LoaderCircle, Save, Trash2 } from "lucide-react";
import { ProfileAvatar } from "@/components/profile-avatar";

type PresenceStatus = "away" | "busy" | "offline" | "online";

export function ProfileSettingsForm({
  initialAvatarUrl,
  initialName,
}: {
  initialAvatarUrl: string | null;
  initialName: string;
}) {
  const router = useRouter();
  const avatarPreviewRef = useRef<string | null>(null);
  const [name, setName] = useState(initialName);
  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [status, setStatus] = useState<PresenceStatus>("online");
  const [statusText, setStatusText] = useState("");
  const [statusAvailable, setStatusAvailable] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/messaging/status", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Messaging status unavailable");
        const payload = await response.json() as { data?: { status?: PresenceStatus; statusText?: string } };
        setStatus(payload.data?.status ?? "online");
        setStatusText(payload.data?.statusText ?? "");
        setStatusAvailable(true);
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatusAvailable(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => () => {
    if (avatarPreviewRef.current) URL.revokeObjectURL(avatarPreviewRef.current);
  }, []);

  function replaceAvatarPreview(file: File | null) {
    if (avatarPreviewRef.current) URL.revokeObjectURL(avatarPreviewRef.current);
    const preview = file ? URL.createObjectURL(file) : null;
    avatarPreviewRef.current = preview;
    setAvatarPreviewUrl(preview);
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setFeedback("");
    const formData = new FormData();
    formData.set("name", name);
    if (avatar) formData.set("avatar", avatar);
    if (removeAvatar) formData.set("removeAvatar", "true");

    try {
      const response = await fetch("/api/profile", { body: formData, method: "PATCH" });
      const payload = await response.json() as { error?: string; user?: { image?: string | null } };
      if (!response.ok) throw new Error(payload.error ?? "Could not save your profile.");
      if (statusAvailable) {
        const statusResponse = await fetch("/api/messaging/status", {
          body: JSON.stringify({ status, statusText }),
          headers: { "content-type": "application/json" },
          method: "PATCH",
        });
        if (!statusResponse.ok) throw new Error("Your profile was saved, but your status message was not updated.");
      }
      setAvatar(null);
      replaceAvatarPreview(null);
      setRemoveAvatar(false);
      setAvatarUrl(payload.user?.image ?? null);
      setFeedback("Profile saved.");
      router.refresh();
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Could not save your profile.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="portal-profile-form" onSubmit={saveProfile}>
      <div className="portal-profile-avatar-editor">
        <ProfileAvatar
          name={name || initialName}
          size={64}
          src={removeAvatar ? null : avatarPreviewUrl ?? avatarUrl}
        />
        <div>
          <label className="portal-profile-upload-control">
            <Camera aria-hidden="true" size={16} />
            <span>Choose image</span>
            <input
              accept="image/png,image/jpeg,image/gif,image/webp"
              disabled={pending}
              onChange={(event) => {
                const next = event.target.files?.[0] ?? null;
                setAvatar(next);
                replaceAvatarPreview(next);
                if (next) setRemoveAvatar(false);
              }}
              type="file"
            />
          </label>
          <p>PNG, JPEG, GIF, or WebP. Maximum 1 MB.</p>
        </div>
        {(avatarPreviewUrl || avatarUrl) && !removeAvatar ? (
          <button
            className="portal-profile-remove-avatar"
            disabled={pending}
            onClick={() => {
              setAvatar(null);
              replaceAvatarPreview(null);
              setRemoveAvatar(true);
            }}
            type="button"
          >
            <Trash2 aria-hidden="true" size={15} />
            Remove
          </button>
        ) : null}
      </div>
      <label>
        <span>Display name</span>
        <input
          autoComplete="name"
          dir="auto"
          maxLength={80}
          name="displayName"
          onChange={(event) => setName(event.target.value)}
          required
          value={name}
        />
      </label>
      <label>
        <span>Status message</span>
        <input
          dir="auto"
          disabled={statusAvailable !== true || pending}
          maxLength={120}
          name="statusMessage"
          onChange={(event) => setStatusText(event.target.value)}
          placeholder={statusAvailable === false ? "Messaging is unavailable" : "What are you working on?"}
          value={statusText}
        />
      </label>
      <div className="portal-profile-form-footer">
        <span aria-live="polite" role="status">{feedback}</span>
        <button disabled={pending} type="submit">
          {pending ? <LoaderCircle className="portal-profile-spin" size={16} /> : <Save aria-hidden="true" size={16} />}
          {pending ? "Saving…" : "Save profile"}
        </button>
      </div>
    </form>
  );
}
