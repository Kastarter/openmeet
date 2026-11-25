"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { RoomEvent, Track, type Participant, type Room } from "livekit-client";
import { toast } from "@openmeet/ui";

import {
  isAgentParticipant,
  broadcastMeetingMessage,
  getActiveMeetingRoom,
  HAND_RAISED_ATTRIBUTE,
  OPENMEET_CONTROL_TOPIC,
  parseMeetingMessage,
  readHandRaisedAt,
  readParticipantProfile,
  setMeetingHandRaised,
  useActiveMeetingRoom,
  useMeetingRoomEvent,
} from "@/components/meeting/livekit-room";

export type MeetingControlDialog =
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
 * Meeting record panels. They open from the dock's More menu and switch as
 * tabs inside the open panel.
 */
export type MeetingSecondaryPanel =
  | "attachments"
  | "notes"
  | "recordings"
  | "transcript";

export type MeetingPanelView = MeetingPrimaryPanel | MeetingSecondaryPanel;

export const MEETING_SECONDARY_PANELS: Array<{
  label: string;
  view: MeetingSecondaryPanel;
}> = [
  { label: "Notes", view: "notes" },
  { label: "Transcript", view: "transcript" },
  { label: "Files", view: "attachments" },
  { label: "Recordings", view: "recordings" },
];

export const MEETING_PANEL_TITLES: Record<MeetingPanelView, string> = {
  ai: "Meeting AI",
  attachments: "Files",
  chat: "Meeting chat",
  hands: "Raised hands",
  notes: "Notes",
  participants: "Participants",
  recordings: "Recordings",
  transcript: "Transcript",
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

function toRosterEntry(participant: Participant): MeetingRosterEntry {
  const microphone = participant.getTrackPublication(Track.Source.Microphone);

  return {
    audioMuted: !microphone || microphone.isMuted,
    handRaisedAt: readHandRaisedAt(participant),
    id: participant.identity,
    isModerator: readParticipantProfile(participant).isHost,
    isSelf: participant.isLocal,
    name: participant.name || participant.identity || "Participant",
  };
}

function buildRoster(room: Room | null): Record<string, MeetingRosterEntry> {
  if (!room) {
    return {};
  }

  const next: Record<string, MeetingRosterEntry> = {};

  for (const participant of [room.localParticipant, ...room.remoteParticipants.values()]) {
    // The meeting agent shows as a chip on the stage, not as a person.
    if (participant.identity && !isAgentParticipant(participant)) {
      next[participant.identity] = toRosterEntry(participant);
    }
  }

  return next;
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
  meetingId,
  meetingSlug,
}: {
  enabled: boolean;
  isHost: boolean;
  meetingId: string;
  meetingSlug: string;
}): MeetingControlSurface {
  const room = useActiveMeetingRoom();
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

  const refreshRoster = useCallback(() => {
    setRosterById(buildRoster(getActiveMeetingRoom()));
  }, []);

  const live = enabled && Boolean(room);

  useEffect(() => {
    if (!live) {
      return;
    }

    // Deferred one tick so the first read sees participants already in the room.
    const timeoutId = window.setTimeout(refreshRoster, 0);
    return () => window.clearTimeout(timeoutId);
  }, [live, refreshRoster, room]);

  // Every event that can change a roster row rebuilds it from the Room, which
  // is the single source of truth (no event-payload bookkeeping).
  useMeetingRoomEvent(RoomEvent.ParticipantConnected, refreshRoster, live);
  useMeetingRoomEvent(RoomEvent.ParticipantDisconnected, refreshRoster, live);
  useMeetingRoomEvent(RoomEvent.ParticipantNameChanged, refreshRoster, live);
  useMeetingRoomEvent(RoomEvent.ParticipantAttributesChanged, refreshRoster, live);
  // Hosts hear about a raised hand even when the tile is off screen.
  useMeetingRoomEvent(
    RoomEvent.ParticipantAttributesChanged,
    (changed: Record<string, string>, participant: Participant) => {
      if (!isHostRef.current || participant.isLocal || !(HAND_RAISED_ATTRIBUTE in changed)) {
        return;
      }
      if (Number(changed[HAND_RAISED_ATTRIBUTE] ?? 0) > 0) {
        const name = participant.name || participant.identity;
        toast.info(`${name} raised their hand`, { id: `hand-${participant.identity}` });
      }
    },
    live,
  );
  useMeetingRoomEvent(RoomEvent.TrackMuted, refreshRoster, live);
  useMeetingRoomEvent(RoomEvent.TrackUnmuted, refreshRoster, live);
  useMeetingRoomEvent(RoomEvent.TrackPublished, refreshRoster, live);
  useMeetingRoomEvent(RoomEvent.TrackUnpublished, refreshRoster, live);
  useMeetingRoomEvent(RoomEvent.LocalTrackPublished, refreshRoster, live);
  useMeetingRoomEvent(RoomEvent.LocalTrackUnpublished, refreshRoster, live);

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

  useMeetingRoomEvent(
    RoomEvent.DataReceived,
    (payload, participant, _kind, topic) => {
      if (topic !== OPENMEET_CONTROL_TOPIC || !participant) {
        return;
      }

      const message = parseMeetingMessage(payload);

      if (!message) {
        return;
      }

      if (message.kind === "reaction") {
        if (!allowReactionsRef.current) {
          return;
        }

        pushReaction(message.emoji, participant.name || "Participant");
        return;
      }

      const senderIsHost = readParticipantProfile(participant).isHost;

      if (message.kind === "options" && !isHostRef.current && senderIsHost) {
        setAllowReactionsState(message.allowReactions);
        setAllowChatState(message.allowChat);
        return;
      }

      if (message.kind === "options-request" && isHostRef.current) {
        broadcastMeetingMessage(
          {
            allowChat: allowChatRef.current,
            allowReactions: allowReactionsRef.current,
            kind: "options",
          },
          [participant.identity],
        );
      }
    },
    live,
  );

  // Late joiners ask the host for the current policy instead of assuming defaults.
  useEffect(() => {
    if (!live || isHost) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      broadcastMeetingMessage({ kind: "options-request" });
    }, 1200);

    return () => window.clearTimeout(timeoutId);
  }, [isHost, live]);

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

      if (!entry?.isSelf && !isHostRef.current) {
        return;
      }

      // Participants cannot write attributes; the portal lowers the hand and
      // the attribute change updates every roster.
      void setMeetingHandRaised(meetingId, {
        identity: entry?.isSelf ? undefined : participantId,
        raised: false,
        slug: meetingSlug,
      }).then((error) => {
        if (error) {
          toast.error(error);
          return;
        }

        if (!entry?.isSelf) {
          // Notice only; the sender's host role is server-set.
          broadcastMeetingMessage({ identity: participantId, kind: "lower-hand" }, [
            participantId,
          ]);
        }
      });
    },
    [meetingId, meetingSlug],
  );

  const roster = useMemo(
    () =>
      (live ? Object.values(rosterById) : []).sort((a, b) => {
        if (a.isSelf !== b.isSelf) {
          return a.isSelf ? -1 : 1;
        }

        return a.name.localeCompare(b.name);
      }),
    [live, rosterById],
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
