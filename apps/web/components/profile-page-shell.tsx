"use client";

import { Avatar, Button, SettingsLinkRow, SettingsSection } from "@openmeet/ui";
import { Bell, Headphones, Palette, Pencil, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { PageChrome } from "@/components/connect/app-layout";
import {
  PresenceMenu,
  ProfileDetails,
  type ProfileSummary,
} from "@/components/profile/profile-parts";
import { ProfileSheet } from "@/components/profile/profile-sheet";
import { usePresence } from "@/components/profile/use-presence";

export type ProfilePageProfile = ProfileSummary;

const PREFERENCE_LINKS = [
  { description: "Microphone, camera and speakers", hash: "audio-video", icon: <Headphones />, label: "Audio and video" },
  { description: "Email about activity", hash: "notifications", icon: <Bell />, label: "Notifications" },
  { description: "Theme and language", hash: "appearance", icon: <Palette />, label: "Appearance" },
  { description: "Sign-in and active sessions", hash: "security", icon: <ShieldCheck />, label: "Account and security" },
] as const;

export function ProfilePageShell({ profile }: { profile: ProfilePageProfile }) {
  const router = useRouter();
  const presence = usePresence();
  const editRef = useRef<HTMLButtonElement>(null);
  const [editing, setEditing] = useState(false);
  const roleLine = [profile.jobTitle, profile.department].filter(Boolean).join(" · ");

  return (
    <>
      <PageChrome
        bodyClassName="overflow-y-auto"
        header={<h1 className="text-display-xs font-semibold tracking-tight text-foreground">Profile</h1>}
        pageTitle="Profile"
      />
      <div className="flex w-full max-w-[720px] flex-col gap-8 pt-2 pb-8">
        <header className="flex items-start gap-4 sm:gap-5">
          <Avatar
            alt={profile.name}
            className="size-16 sm:size-20 [&_[data-slot=avatar-fallback]]:text-2xl"
            fallback={profile.name}
            indicator={presence.available ? presence.status : undefined}
            indicatorPosition="bottom-right"
            shape="rounded"
            size="2xl"
            src={profile.avatarUrl ?? undefined}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <div className="min-w-0">
                <h1 className="truncate text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                  {profile.name}
                </h1>
                <p className="text-sm text-secondary-foreground">
                  {roleLine || "No job title yet"}
                </p>
              </div>
              <Button
                appearance="outline"
                className="max-sm:min-h-11"
                onClick={() => setEditing(true)}
                ref={editRef}
                size="sm"
                startIcon={<Pencil className="size-3.5" />}
                variant="secondary"
              >
                Edit profile
              </Button>
            </div>
            {presence.available ? (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <PresenceMenu presence={presence} />
                {presence.statusText ? (
                  <span className="min-w-0 truncate text-sm text-secondary-foreground" dir="auto">
                    {presence.statusText}
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>
        </header>

        <SettingsSection title="About">
          <div className="px-4 py-1">
            <ProfileDetails profile={profile} />
          </div>
        </SettingsSection>

        <SettingsSection title="Preferences">
          {PREFERENCE_LINKS.map((link) => (
            <SettingsLinkRow
              description={link.description}
              icon={link.icon}
              key={link.hash}
              label={link.label}
              onClick={() => router.push(`/settings#${link.hash}`)}
            />
          ))}
        </SettingsSection>
      </div>
      <ProfileSheet
        fallback={{ email: profile.email, image: profile.avatarUrl, name: profile.name }}
        finalFocus={editRef}
        onOpenChange={setEditing}
        open={editing}
        startEditing
      />
    </>
  );
}
