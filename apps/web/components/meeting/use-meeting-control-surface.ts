"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  broadcastMeetingMessage,
  getJitsiControlApi,
  parseMeetingMessage,
  readParticipantId,
  readString,
  runJitsiCommand,
  useJitsiEvent,
} from "@/components/meeting/jitsi-api";

export type MeetingControlDialog =
  | "breakouts"
  | "devices"
  | "options"
  | "recording-start"
  | "recording-stop"
  | "screen-share";

/**
 * Connect's four primary collaboration panels. They are the only ones with a
 * dedicated toolbar button.
 */
export type MeetingPrimaryPanel = "ai" | "chat" | "hands" | "participants";

/**
 * meet-only panels with no Connect equivalent. They stay reachable from the
 * dock's More menu and as secondary tabs inside the open panel.
 */
export type MeetingSecondaryPanel =
  | "advisor"
  | "attachments"
  | "notes"
  | "recordings"
  | "transcript";

export type MeetingPanelView = MeetingPrimaryPanel | MeetingSecondaryPanel;

export const MEETING_SECONDARY_PANELS: Array<{
  label: string;
  view: MeetingSecondaryPanel;
}> = [
  { label: "Transcript", view: "transcript" },
  { label: "Brain", view: "advisor" },
  { label: "Files", view: "attachments" },
  { label: "Notes", view: "notes" },
  { label: "Recordings", view: "recordings" },
];

export const MEETING_PANEL_TITLES: Record<MeetingPanelView, string> = {
  advisor: "Meeting brain",
  ai: "Meeting AI",
  attachments: "Files",
  chat: "Meeting chat",
  hands: "Raised hands",
  notes: "Rough notes",
  participants: "Participants",
  recordings: "Recordings",
  transcript: "Live transcript",
};

export function isMeetingSecondaryPanel(
  view: MeetingPanelView,
): view is MeetingSecondaryPanel {
  return MEETING_SECONDARY_PANELS.some((panel) => panel.view === view);
}

export interface MeetingRosterEntry {
  audioMuted: boolean;
  handRaisedAt: number | null;
  id: string;
  isModerator: boolean;
  isSelf: boolean;
  name: string;
}

export interface FloatingReaction {
  emoji: string;
  id: number;
  laneIndex: number;
  name: string;
}

export const QUICK_REACTIONS = [
  { emoji: "👍", label: "Thumbs up" },
  { emoji: "❤️", label: "Heart" },
  { emoji: "😂", label: "Laugh" },
  { emoji: "🎉", label: "Celebrate" },
  { emoji: "👏", label: "Clap" },
  { emoji: "🙌", label: "Raised hands" },
] as const;

const REACTION_LIFETIME_MS = 2200;
const MAX_VISIBLE_REACTIONS = 12;
const REACTION_LANES = 5;

interface RoomsInfoParticipant {
  displayName?: unknown;
  id?: unknown;
  role?: unknown;
}

function readRoomsInfoParticipants(value: unknown): RoomsInfoParticipant[] {
  if (!value || typeof value !== "object") {
    return [];
  }

  const rooms = (value as { rooms?: unknown }).rooms;
  const list = Array.isArray(rooms)
    ? rooms
    : rooms && typeof rooms === "object"
      ? Object.values(rooms as Record<string, unknown>)
      : [];

  const participants: RoomsInfoParticipant[] = [];

  for (const room of list) {
    if (!room || typeof room !== "object") {
      continue;
    }

    const record = room as { isMainRoom?: unknown; participants?: unknown };

    if (record.isMainRoom === false) {
      continue;
    }

    const roomParticipants = Array.isArray(record.participants)
      ? record.participants
      : record.participants && typeof record.participants === "object"
        ? Object.values(record.participants as Record<string, unknown>)
        : [];

    for (const participant of roomParticipants) {
      if (participant && typeof participant === "object") {
        participants.push(participant as RoomsInfoParticipant);
      }
    }
  }

  return participants;
}

export interface MeetingControlSurface {
  activeDialog: MeetingControlDialog | null;
  allowChat: boolean;
  allowReactions: boolean;
  closeDialog: () => void;
  isWhiteboardOpen: boolean;
  lowerHand: (participantId: string) => void;
  openDialog: (dialog: MeetingControlDialog) => void;
  raisedHands: MeetingRosterEntry[];
  reactions: FloatingReaction[];
  refreshRoster: () => void;
  roster: MeetingRosterEntry[];
  self: MeetingRosterEntry | null;
  sendReaction: (emoji: string) => void;
  setAllowChat: (allowed: boolean) => void;
  setAllowReactions: (allowed: boolean) => void;
  setWhiteboardOpen: (open: boolean) => void;
}

export function useMeetingControlSurface({
  enabled,
  isHost,
  selfEmail,
  selfName,
}: {
  enabled: boolean;
  isHost: boolean;
  selfEmail: string;
  selfName: string;
}): MeetingControlSurface {
  const [rosterById, setRosterById] = useState<Record<string, MeetingRosterEntry>>({});
  const [reactions, setReactions] = useState<FloatingReaction[]>([]);
  const [activeDialog, setActiveDialog] = useState<MeetingControlDialog | null>(null);
  const [isWhiteboardOpen, setWhiteboardOpen] = useState(false);
  const [allowReactions, setAllowReactionsState] = useState(true);
  const [allowChat, setAllowChatState] = useState(true);
  const reactionIdRef = useRef(0);
  const reactionLaneRef = useRef(0);
  const rosterRef = useRef(rosterById);
  const allowReactionsRef = useRef(allowReactions);
  const allowChatRef = useRef(allowChat);
  const isHostRef = useRef(isHost);

  // Event listeners and timeouts read the latest values without re-subscribing.
  useEffect(() => {
    rosterRef.current = rosterById;
    allowReactionsRef.current = allowReactions;
    allowChatRef.current = allowChat;
    isHostRef.current = isHost;
  });

  const normalizedSelfEmail = selfEmail.trim().toLowerCase();
  const normalizedSelfName = selfName.trim().toLowerCase();

  const refreshRoster = useCallback(() => {
    const api = getJitsiControlApi();

    if (!api?.getParticipantsInfo) {
      return;
    }

    let rawParticipants: ReturnType<NonNullable<typeof api.getParticipantsInfo>>;

    try {
      rawParticipants = api.getParticipantsInfo() ?? [];
    } catch {
      return;
    }

    const next: Record<string, MeetingRosterEntry> = {};

    for (const raw of rawParticipants) {
      const id = readString(raw.participantId);

      if (!id) {
        continue;
      }

      const email = readString(raw.email).toLowerCase();
      const name =
        readString(raw.displayName) ||
        readString(raw.formattedDisplayName) ||
        "Participant";
      const previous = rosterRef.current[id];

      next[id] = {
        audioMuted: previous?.audioMuted ?? false,
        handRaisedAt: previous?.handRaisedAt ?? null,
        id,
        isModerator: previous?.isModerator ?? false,
        isSelf:
          (Boolean(normalizedSelfEmail) && email === normalizedSelfEmail) ||
          (!email && name.trim().toLowerCase() === normalizedSelfName),
        name,
      };
    }

    setRosterById(next);

    if (!api.getRoomsInfo) {
      return;
    }

    void Promise.resolve(api.getRoomsInfo())
      .then((info) => {
        const roles = readRoomsInfoParticipants(info);

        if (!roles.length) {
          return;
        }

        setRosterById((current) => {
          const merged = { ...current };
          let changed = false;

          for (const participant of roles) {
            const id = readString(participant.id);
            const entry = id ? merged[id] : undefined;

            if (!entry) {
              continue;
            }

            const isModerator = readString(participant.role) === "moderator";

            if (entry.isModerator !== isModerator) {
              merged[id] = { ...entry, isModerator };
              changed = true;
            }
          }

          return changed ? merged : current;
        });
      })
      .catch(() => undefined);
  }, [normalizedSelfEmail, normalizedSelfName]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    // Deferred: the iframe API populates its participant map right after the
    // join event, so an immediate read can return only the local participant.
    const timeoutId = window.setTimeout(refreshRoster, 250);

    return () => window.clearTimeout(timeoutId);
  }, [enabled, refreshRoster]);

  useJitsiEvent("participantJoined", refreshRoster, enabled);
  useJitsiEvent("participantLeft", refreshRoster, enabled);
  useJitsiEvent("participantKickedOut", refreshRoster, enabled);
  useJitsiEvent("displayNameChange", refreshRoster, enabled);
  useJitsiEvent("participantRoleChanged", refreshRoster, enabled);

  useJitsiEvent(
    "participantMuted",
    (event) => {
      const id = readParticipantId(event);

      if (!id) {
        return;
      }

      setRosterById((current) => {
        const entry = current[id];
        return entry ? { ...current, [id]: { ...entry, audioMuted: true } } : current;
      });
    },
    enabled,
  );

  useJitsiEvent(
    "raiseHandUpdated",
    (event) => {
      const id = readParticipantId(event);

      if (!id || !event || typeof event !== "object") {
        return;
      }

      const raw = (event as { handRaised?: unknown }).handRaised;
      const raisedAt =
        typeof raw === "number" && raw > 0
          ? raw
          : raw === true
            ? Date.now()
            : null;

      setRosterById((current) => {
        const entry = current[id];

        if (!entry) {
          return current;
        }

        if (entry.handRaisedAt === raisedAt) {
          return current;
        }

        return { ...current, [id]: { ...entry, handRaisedAt: raisedAt } };
      });
    },
    enabled,
  );

  const pushReaction = useCallback((emoji: string, name: string) => {
    const id = ++reactionIdRef.current;
    const laneIndex = reactionLaneRef.current % REACTION_LANES;
    reactionLaneRef.current += 1;

    setReactions((current) => [
      ...current.slice(Math.max(0, current.length - (MAX_VISIBLE_REACTIONS - 1))),
      { emoji, id, laneIndex, name },
    ]);
    window.setTimeout(() => {
      setReactions((current) => current.filter((reaction) => reaction.id !== id));
    }, REACTION_LIFETIME_MS);
  }, []);

  useJitsiEvent(
    "endpointTextMessageReceived",
    (event) => {
      if (!event || typeof event !== "object") {
        return;
      }

      const record = event as {
        eventData?: { text?: unknown };
        senderInfo?: { id?: unknown };
      };
      const message = parseMeetingMessage(record.eventData?.text);

      if (!message) {
        return;
      }

      if (message.kind === "reaction") {
        if (!allowReactionsRef.current) {
          return;
        }

        const senderId = readString(record.senderInfo?.id);
        pushReaction(message.emoji, rosterRef.current[senderId]?.name ?? "Participant");
        return;
      }

      if (message.kind === "options" && !isHostRef.current) {
        setAllowReactionsState(message.allowReactions);
        setAllowChatState(message.allowChat);
        return;
      }

      if (message.kind === "options-request" && isHostRef.current) {
        broadcastMeetingMessage({
          allowChat: allowChatRef.current,
          allowReactions: allowReactionsRef.current,
          kind: "options",
        });
      }
    },
    enabled,
  );

  // Late joiners ask the host for the current policy instead of assuming defaults.
  useEffect(() => {
    if (!enabled || isHost) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      broadcastMeetingMessage({ kind: "options-request" });
    }, 1200);

    return () => window.clearTimeout(timeoutId);
  }, [enabled, isHost]);

  const sendReaction = useCallback(
    (emoji: string) => {
      if (!allowReactionsRef.current) {
        return;
      }

      broadcastMeetingMessage({ emoji, kind: "reaction" });
      pushReaction(emoji, "You");
    },
    [pushReaction],
  );

  const setAllowReactions = useCallback((allowed: boolean) => {
    setAllowReactionsState(allowed);
    runJitsiCommand("overwriteConfig", { disableReactions: !allowed });
    broadcastMeetingMessage({
      allowChat: allowChatRef.current,
      allowReactions: allowed,
      kind: "options",
    });
  }, []);

  const setAllowChat = useCallback((allowed: boolean) => {
    setAllowChatState(allowed);
    broadcastMeetingMessage({
      allowChat: allowed,
      allowReactions: allowReactionsRef.current,
      kind: "options",
    });
  }, []);

  const lowerHand = useCallback(
    (participantId: string) => {
      const entry = rosterRef.current[participantId];

      if (entry?.isSelf) {
        runJitsiCommand("toggleRaiseHand");
      }

      setRosterById((current) => {
        const target = current[participantId];
        return target
          ? { ...current, [participantId]: { ...target, handRaisedAt: null } }
          : current;
      });
    },
    [],
  );

  const roster = useMemo(
    () =>
      (enabled ? Object.values(rosterById) : []).sort((a, b) => {
        if (a.isSelf !== b.isSelf) {
          return a.isSelf ? -1 : 1;
        }

        return a.name.localeCompare(b.name);
      }),
    [enabled, rosterById],
  );

  const raisedHands = useMemo(
    () =>
      roster
        .filter((entry): entry is MeetingRosterEntry & { handRaisedAt: number } =>
          typeof entry.handRaisedAt === "number",
        )
        .sort((a, b) => a.handRaisedAt - b.handRaisedAt),
    [roster],
  );

  const self = useMemo(
    () => roster.find((entry) => entry.isSelf) ?? null,
    [roster],
  );

  const openDialog = useCallback((dialog: MeetingControlDialog) => {
    setActiveDialog(dialog);
  }, []);

  const closeDialog = useCallback(() => {
    setActiveDialog(null);
  }, []);

  return {
    activeDialog,
    allowChat,
    allowReactions,
    closeDialog,
    isWhiteboardOpen,
    lowerHand,
    openDialog,
    raisedHands,
    reactions,
    refreshRoster,
    roster,
    self,
    sendReaction,
    setAllowChat,
    setAllowReactions,
    setWhiteboardOpen,
  };
}
