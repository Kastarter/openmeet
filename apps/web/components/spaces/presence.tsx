"use client";

import { DropdownMenu, Tooltip, cn } from "@openmeet/ui";
import { Eye, EyeOff, Megaphone } from "lucide-react";

import type { PresenceUser } from "./collab";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

const SIZES = {
  md: "size-8 text-xs",
  sm: "size-7 text-[11px]",
  xs: "size-5 text-[9px]",
} as const;

export function PresenceAvatar({
  className,
  size = "sm",
  user,
}: {
  className?: string;
  size?: keyof typeof SIZES;
  user: PresenceUser;
}) {
  return (
    <span
      aria-label={user.name}
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold text-white ring-2 ring-dialog",
        SIZES[size],
        className,
      )}
      role="img"
      style={{ backgroundColor: user.color }}
    >
      {initials(user.name)}
    </span>
  );
}

/** Overlapping avatars of the people looking at a card. */
export function PresenceStack({ max = 3, size = "xs", users }: { max?: number; size?: keyof typeof SIZES; users: PresenceUser[] }) {
  const shown = users.slice(0, max);
  const rest = users.length - shown.length;
  return (
    <span
      aria-label={`${users.map((user) => user.name).join(", ")} ${users.length === 1 ? "has" : "have"} this open`}
      className="flex shrink-0 items-center -space-x-1.5"
      data-testid="space-card-presence"
    >
      {shown.map((user) => (
        <PresenceAvatar key={user.id} size={size} user={user} />
      ))}
      {rest > 0 ? (
        <span className={cn("inline-flex items-center justify-center rounded-full bg-surface-3 font-medium text-muted-foreground ring-2 ring-dialog", SIZES[size])}>
          +{rest}
        </span>
      ) : null}
    </span>
  );
}

/**
 * Everyone in the Space, in the top bar. Click someone to follow their view
 * (what they look at and where); click yourself to bring everyone to you.
 */
export function PresenceBar({
  followingId,
  me,
  onFollow,
  onSummon,
  others,
}: {
  followingId: string | null;
  me: PresenceUser;
  onFollow: (userId: string | null) => void;
  onSummon: () => void;
  others: PresenceUser[];
}) {
  const shown = others.slice(0, 5);
  const rest = others.length - shown.length;
  return (
    <div className="flex items-center" data-testid="space-presence">
      <div className="flex items-center -space-x-1.5">
        {shown.map((user) => (
          <DropdownMenu.Simple
            key={user.id}
            trigger={
              <button
                aria-label={followingId === user.id ? `Following ${user.name}` : user.name}
                className={cn(
                  "relative rounded-full outline-none transition-transform hover:z-10 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:after:absolute pointer-coarse:after:-inset-2",
                  followingId === user.id && "z-10",
                )}
                data-testid="space-presence-user"
                type="button"
              >
                <PresenceAvatar
                  className={followingId === user.id ? "ring-[3px]" : undefined}
                  size="sm"
                  user={user}
                />
              </button>
            }
          >
            <DropdownMenu.Popup align="end" className="min-w-48 bg-dialog">
              <DropdownMenu.Header>
                <span className="block truncate text-sm font-medium text-foreground">{user.name}</span>
                <span className="block text-xs text-muted-foreground">{user.role === "edit" ? "Can edit" : "Guest, can comment"}</span>
              </DropdownMenu.Header>
              <DropdownMenu.Items>
                {followingId === user.id ? (
                  <DropdownMenu.Item icon={<EyeOff className="size-4" />} onClick={() => onFollow(null)}>
                    Stop following
                  </DropdownMenu.Item>
                ) : (
                  <DropdownMenu.Item icon={<Eye className="size-4" />} onClick={() => onFollow(user.id)}>
                    Follow
                  </DropdownMenu.Item>
                )}
              </DropdownMenu.Items>
            </DropdownMenu.Popup>
          </DropdownMenu.Simple>
        ))}
        {rest > 0 ? (
          <span className="inline-flex size-7 items-center justify-center rounded-full bg-surface-3 text-[11px] font-medium text-muted-foreground ring-2 ring-dialog">
            +{rest}
          </span>
        ) : null}
      </div>
      <Tooltip
        content={others.length ? "Bring everyone to your view" : "You are the only one here"}
        position="bottom"
        trigger={
          <button
            aria-label="Bring everyone to your view"
            className="relative ms-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 pointer-coarse:after:absolute pointer-coarse:after:-inset-2"
            data-testid="space-summon"
            disabled={others.length === 0}
            onClick={onSummon}
            type="button"
          >
            <span className="relative inline-flex">
              <PresenceAvatar size="sm" user={me} />
              <span className="absolute -bottom-1 -right-1 inline-flex size-4 items-center justify-center rounded-full bg-dialog text-foreground shadow-sm">
                <Megaphone className="size-2.5" />
              </span>
            </span>
          </button>
        }
      />
    </div>
  );
}
