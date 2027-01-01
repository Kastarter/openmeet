"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { Avatar, Button, Sheet } from "@openmeet/ui";
import { ArrowRight, Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type RefObject } from "react";
import { ProfileEditor } from "@/components/profile/profile-editor";
import {
  PresenceMenu,
  ProfileDetails,
  type ProfileSummary,
} from "@/components/profile/profile-parts";
import { usePresence } from "@/components/profile/use-presence";

type Fallback = { email: string; image: string | null; name: string };

/**
 * Quick profile panel opened from the account menu: view at a glance, edit in
 * place, and a link to the full page.
 */
export function ProfileSheet({
  fallback,
  finalFocus,
  onOpenChange,
  open,
  startEditing = false,
}: {
  fallback: Fallback;
  /** Open straight into the editor; Done then closes the panel. */
  startEditing?: boolean;
  finalFocus?: RefObject<HTMLElement | null>;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(startEditing);
  const [profile, setProfile] = useState<ProfileSummary | null>(null);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    void workspaceFetch("/api/profile", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return;
        const payload = (await response.json()) as { profile?: ProfileSummary };
        if (payload.profile) setProfile(payload.profile);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [open]);

  const shown: ProfileSummary = profile ?? {
    avatarUrl: fallback.image,
    createdAt: null,
    department: null,
    email: fallback.email,
    jobTitle: null,
    managerName: null,
    name: fallback.name,
    timeZone: null,
  };

  return (
    <Sheet
      finalFocus={finalFocus}
      footer={
        startEditing ? undefined : (
        <Button
          appearance="outline"
          className="w-full max-sm:min-h-11"
          endIcon={<ArrowRight className="size-4" />}
          onClick={() => {
            onOpenChange(false);
            router.push("/profile");
          }}
          size="sm"
          variant="secondary"
        >
          View full profile
        </Button>
        )
      }
      headerActions={
        editing ? (
          <Button
            onClick={() => (startEditing ? onOpenChange(false) : setEditing(false))}
            size="sm"
            variant="primary"
          >
            Done
          </Button>
        ) : null
      }
      onOpenChange={(next) => {
        if (!next) setEditing(startEditing);
        onOpenChange(next);
      }}
      open={open}
      title={editing ? "Edit profile" : "Profile"}
    >
      {editing ? (
        <div className="p-4">
          <ProfileEditor
            initialAvatarUrl={shown.avatarUrl}
            initialName={shown.name}
            onSaved={({ avatarUrl, name }) =>
              setProfile((current) => ({ ...(current ?? shown), avatarUrl, name }))
            }
          />
        </div>
      ) : (
        <ProfileView onEdit={() => setEditing(true)} profile={shown} />
      )}
    </Sheet>
  );
}

function ProfileView({ onEdit, profile }: { onEdit: () => void; profile: ProfileSummary }) {
  const presence = usePresence();
  const roleLine = [profile.jobTitle, profile.department].filter(Boolean).join(" · ");

  return (
    <div className="flex flex-col gap-5 px-5 py-5">
      <Avatar
        alt={profile.name}
        className="size-24 [&_[data-slot=avatar-fallback]]:text-3xl"
        fallback={profile.name}
        indicator={presence.available ? presence.status : undefined}
        indicatorPosition="bottom-right"
        shape="rounded"
        size="2xl"
        src={profile.avatarUrl ?? undefined}
      />
      <div className="flex flex-col gap-1">
        <div className="flex items-start justify-between gap-3">
          <h2 className="min-w-0 text-xl font-semibold tracking-tight break-words text-foreground">
            {profile.name}
          </h2>
          <Button
            appearance="ghost"
            className="-me-2 shrink-0 max-sm:min-h-11"
            onClick={onEdit}
            size="sm"
            startIcon={<Pencil className="size-3.5" />}
            variant="secondary"
          >
            Edit
          </Button>
        </div>
        {roleLine ? <p className="text-sm text-secondary-foreground">{roleLine}</p> : null}
        {presence.statusText ? (
          <p className="text-sm text-foreground" dir="auto">
            {presence.statusText}
          </p>
        ) : null}
      </div>
      <div className="self-start">
        <PresenceMenu presence={presence} />
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="text-xs font-medium text-muted-foreground">Contact and details</h3>
        <ProfileDetails compact profile={profile} />
      </div>
    </div>
  );
}
