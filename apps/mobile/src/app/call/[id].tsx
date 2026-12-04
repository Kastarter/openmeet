import {
  LiveKitRoom,
  setLogLevel,
  useConnectionState,
  useDataChannel,
  useLocalParticipant,
  useParticipants,
  useRoomContext,
  useSpeakingParticipants,
  useTracks,
  type ReceivedDataMessage,
} from "@livekit/react-native";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ConnectionState, DisconnectReason, RoomEvent, Track, type Participant } from "livekit-client";
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { ActivityIndicator, Alert, AppState, BackHandler, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChatPanel, ChatWatcher } from "@/components/call/chat-sheet";
import { ControlButton } from "@/components/call/control-button";
import { MediaControls } from "@/components/call/media-controls";
import { MorePanel, type MoreAction } from "@/components/call/more-sheet";
import { CaptionsOverlay, KnockBanner, NoticePill, ReactionsOverlay } from "@/components/call/overlays";
import { ParticipantsPanel, type HostActions } from "@/components/call/participants-sheet";
import { Stage } from "@/components/call/stage";
import { CALL } from "@/components/call/theme";
import { describeError, isApiError, type LiveKitGrant } from "@/lib/api";
import { listAudioRoutes, selectAudioRoute, startCallAudio, stopCallAudio } from "@/lib/call/audio-route";
import { callClock, callUiReducer, initialCallUi, networkBars, pickSpotlight, type StageParticipant } from "@/lib/call/call-state";
import { takeGrant } from "@/lib/call/grant-cache";
import {
  AGENT_IDENTITY,
  CAPTIONS_TOPIC,
  CONTROL_TOPIC,
  decodeCaption,
  decodeControl,
  encodePacket,
  handRaisedAt,
  participantRole,
  type ControlMessage,
} from "@/lib/call/protocol";
import { useCanPublish, useConnectionQuality, useParticipantAttributes } from "@/lib/call/use-participant";
import {
  endMeetingForAll,
  meetingHeartbeat,
  meetingStatus,
  moderate,
  requestCallToken,
  setHandRaised,
  setLiveCaptions,
  useAdmissionQueue,
  useDecideAdmission,
  useLiveCaptions,
  useMeetingRoom,
  useMeetingTimeZone,
  useSetLobby,
} from "@/lib/queries/meetings";
import { useApi } from "@/lib/session";
import { Button, CHROME_MAX_SCALE, ForceScheme, haptics, Icon, IconButton, Pressable, Sheet, Text, useMenu, useToast, type IconName } from "@/ui";

// LiveKit's own reconnect/ICE chatter is expected; surface only its errors.
setLogLevel("error");

const HEARTBEAT_MS = 5 * 60_000;
const STATUS_POLL_MS = 30_000;

const ERROR_COPY: Record<string, string> = {
  admission_denied: "The host didn't let you in.",
  admission_required: "This meeting has a waiting room. Join again to knock.",
  ended: "This meeting has ended.",
  forbidden: "You don't have access to this meeting.",
  not_found: "This meeting no longer exists.",
  video_unavailable: "Video calls aren't set up on this server.",
};

const isAgent = (participant: Participant) => participant.isAgent || participant.identity === AGENT_IDENTITY || participant.attributes["openmeet.role"] === "agent";

type EndReason = { title: string; message: string; retry: boolean } | null;

export default function CallScreen() {
  return (
    <ForceScheme scheme="dark">
      <Call />
    </ForceScheme>
  );
}

function Call() {
  const params = useLocalSearchParams<{ id: string; slug: string; title?: string; mic?: string; camera?: string }>();
  const api = useApi();
  const insets = useSafeAreaInsets();
  const [grant, setGrant] = useState<LiveKitGrant | null>(() => takeGrant(params.id));
  const [error, setError] = useState<string | null>(null);
  const [ended, setEnded] = useState<EndReason>(null);
  const [attempt, setAttempt] = useState(0);
  const title = params.title || "Meeting";

  useEffect(() => {
    void startCallAudio();
    return () => {
      void stopCallAudio();
    };
  }, []);

  useEffect(() => {
    if (grant) return undefined;
    const controller = new AbortController();
    requestCallToken(api, params.id, params.slug, controller.signal)
      .then(setGrant)
      .catch((caught) => {
        if (controller.signal.aborted) return;
        const code = isApiError(caught) ? caught.code : undefined;
        // Opened straight into the call (a push, a deep link) with the waiting
        // room on: go through the join screen, which knocks and waits.
        if (code === "admission_required" || code === "admission_denied") {
          router.replace({ params: { id: params.id, slug: params.slug, title: params.title ?? "" }, pathname: "/join/[id]" });
          return;
        }
        setError((code && ERROR_COPY[code]) || describeError(caught));
      });
    return () => controller.abort();
    // `attempt` reconnects after a server-side token refresh failure.
  }, [api, attempt, grant, params.id, params.slug, params.title]);

  const close = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace("/meetings");
  }, []);

  if (ended || error || !grant) {
    return (
      <View style={[styles.screen, styles.centered, { paddingTop: insets.top }]} testID={ended ? "call-ended" : "call-connecting"}>
        <StatusBar style="light" />
        <Text color={CALL.text} style={styles.center} variant="title2">
          {ended?.title ?? title}
        </Text>
        {ended || error ? (
          <>
            <Text color={CALL.textSecondary} style={styles.center} variant="callout">
              {ended?.message ?? error}
            </Text>
            <View style={styles.endActions}>
              {ended?.retry || (error && !ended) ? (
                <Button
                  label="Rejoin"
                  onPress={() => {
                    setEnded(null);
                    setError(null);
                    setGrant(null);
                    setAttempt((value) => value + 1);
                  }}
                  variant="secondary"
                />
              ) : null}
              {ended && !ended.retry ? (
                <Button
                  label="Notes"
                  onPress={() => router.replace({ params: { meetingId: params.id, title }, pathname: "/meeting/notes" })}
                  testID="call-notes"
                  variant="secondary"
                />
              ) : null}
              <Button label="Close" onPress={close} testID="call-close" />
            </View>
          </>
        ) : (
          <>
            <ActivityIndicator color={CALL.text} />
            <Text color={CALL.textSecondary} variant="callout">
              Joining…
            </Text>
          </>
        )}
      </View>
    );
  }

  // Webinar attendees get a token that cannot publish: never ask LiveKit for mic or camera.
  const attendee = grant.role === "attendee";
  return (
    <LiveKitRoom
      audio={!attendee && params.mic !== "0"}
      connect
      onError={(caught) => setError(caught.message)}
      options={{ adaptiveStream: { pixelDensity: "screen" }, dynacast: true }}
      serverUrl={grant.url}
      token={grant.token}
      video={!attendee && params.camera === "1" ? { facingMode: "user" } : false}
    >
      <CallStage
        attendee={attendee}
        canModerate={grant.capabilities?.roomAdmin !== false}
        isHost={grant.role === "host"}
        meetingId={params.id}
        onEnded={(reason) => setEnded(reason)}
        onLeave={close}
        slug={params.slug}
        title={title}
      />
    </LiveKitRoom>
  );
}

function CallStage({
  attendee,
  canModerate,
  isHost,
  meetingId,
  onEnded,
  onLeave,
  slug,
  title,
}: {
  attendee: boolean;
  canModerate: boolean;
  isHost: boolean;
  meetingId: string;
  onEnded: (reason: EndReason) => void;
  onLeave: () => void;
  slug: string;
  title: string;
}) {
  const api = useApi();
  const room = useRoomContext();
  const toast = useToast();
  const menu = useMenu();
  const insets = useSafeAreaInsets();
  const state = useConnectionState();
  const { timeZone } = useMeetingTimeZone();
  const { isCameraEnabled, isMicrophoneEnabled, localParticipant } = useLocalParticipant();
  const localAttributes = useParticipantAttributes(localParticipant);
  const canPublish = useCanPublish(localParticipant, !attendee);
  const localQuality = useConnectionQuality(localParticipant);
  const participants = useParticipants().filter((participant) => !isAgent(participant));
  const speaking = useSpeakingParticipants();
  const [ui, dispatch] = useReducer(callUiReducer, initialCallUi);
  const [sheet, setSheet] = useState<"chat" | "people" | "more" | null>(null);
  const [connectedAt, setConnectedAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [cameraFront, setCameraFront] = useState(true);
  const [handBusy, setHandBusy] = useState(false);
  const seq = useRef(0);
  const lastSpoke = useRef(new Map<string, number>());
  const joinedAt = useRef(new Map<string, number>());
  const handRaised = handRaisedAt(localAttributes) !== null;
  // One sheet for the call whose content switches: iOS can't present a second
  // modal while one is dismissing, and a stuck one blocks every later alert.
  const switchSheet = (next: "chat" | "people") => setSheet(next);
  // Keep the last content while the sheet slides away.
  const lastSheet = useRef(sheet);
  if (sheet) lastSheet.current = sheet;
  const panel = sheet ?? lastSheet.current;

  // Tiles: cameras (with placeholders) plus screen shares; agents hidden.
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false },
  );
  const tiles = useMemo(
    () =>
      tracks
        .filter((trackRef) => !isAgent(trackRef.participant))
        .sort((a, b) => Number(a.source !== Track.Source.ScreenShare) - Number(b.source !== Track.Source.ScreenShare) || Number(a.participant.isLocal) - Number(b.participant.isLocal)),
    [tracks],
  );

  // Who spoke last, for the speaker view.
  for (const participant of speaking) lastSpoke.current.set(participant.identity, Date.now());
  for (const participant of participants) if (!joinedAt.current.has(participant.identity)) joinedAt.current.set(participant.identity, Date.now());
  const stageParticipants: StageParticipant[] = participants.map((participant) => ({
    hasScreenShare: tiles.some((tile) => tile.participant.identity === participant.identity && tile.source === Track.Source.ScreenShare),
    identity: participant.identity,
    isLocal: participant.isLocal,
    isSpeaking: speaking.includes(participant),
    joinedAt: joinedAt.current.get(participant.identity) ?? 0,
    lastSpokeAt: lastSpoke.current.get(participant.identity) ?? 0,
  }));
  const spotlightIdentity = pickSpotlight(stageParticipants, ui.pinned);
  const spotlightTile = tiles.find((tile) => tile.participant.identity === spotlightIdentity && tile.source === Track.Source.ScreenShare)
    ?? tiles.find((tile) => tile.participant.identity === spotlightIdentity);
  const spotlight = spotlightTile ? `${spotlightTile.participant.identity}:${spotlightTile.source}` : null;
  const screenSharer = tiles.find((tile) => tile.source === Track.Source.ScreenShare);

  // Clock, reaction pruning.
  useEffect(() => {
    if (state === ConnectionState.Connected && connectedAt === null) setConnectedAt(Date.now());
  }, [connectedAt, state]);
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
      dispatch({ now: Date.now(), type: "prune" });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Screen share arriving switches to the speaker view so it is readable.
  useEffect(() => {
    if (screenSharer) dispatch({ layout: "speaker", type: "layout" });
  }, [screenSharer]);

  // Heartbeat keeps the meeting alive; the status poll catches an end for all.
  useEffect(() => {
    const beat = () => void meetingHeartbeat(api, meetingId, slug).catch(() => undefined);
    beat();
    const heartbeat = setInterval(beat, HEARTBEAT_MS);
    const poll = setInterval(() => {
      void meetingStatus(api, meetingId, slug)
        .then((status) => {
          if (status.endedAt) onEnded({ message: "The host ended the meeting for everyone.", retry: false, title: "Meeting ended" });
        })
        .catch(() => undefined);
    }, STATUS_POLL_MS);
    return () => {
      clearInterval(heartbeat);
      clearInterval(poll);
    };
  }, [api, meetingId, onEnded, slug]);

  // Data packets.
  const sendControl = useCallback(
    (message: ControlMessage, destinationIdentities?: string[]) =>
      localParticipant.publishData(encodePacket(message), { destinationIdentities, reliable: true, topic: CONTROL_TOPIC }).catch(() => undefined),
    [localParticipant],
  );
  const onControl = useCallback(
    (message: ReceivedDataMessage) => {
      const sender = message.from;
      const decoded = decodeControl(message.payload, sender ? { identity: sender.identity, isAgent: sender.isAgent, role: participantRole(sender.attributes, sender.metadata) } : undefined, localParticipant.identity);
      if (!decoded) return;
      if (decoded.kind === "meeting-ended") {
        void meetingStatus(api, meetingId, slug).then((status) => {
          if (status.endedAt) onEnded({ message: "The host ended the meeting for everyone.", retry: false, title: "Meeting ended" });
        });
        return;
      }
      if (decoded.kind === "ask-unmute") haptics.warning();
      seq.current += 1;
      dispatch({ message: decoded, now: Date.now(), senderName: sender?.name || sender?.identity || "Someone", seq: seq.current, type: "control" });
    },
    [api, localParticipant.identity, meetingId, onEnded, slug],
  );
  useDataChannel(CONTROL_TOPIC, onControl);
  const onCaption = useCallback((message: ReceivedDataMessage) => {
    const sender = message.from;
    const decoded = decodeCaption(message.payload, sender ? { identity: sender.identity, isAgent: sender.isAgent } : undefined);
    if (decoded) dispatch({ message: decoded, type: "caption" });
  }, []);
  useDataChannel(CAPTIONS_TOPIC, onCaption);

  // Ask the host for the current options (allow reactions/chat) after joining, like the web.
  useEffect(() => {
    if (state !== ConnectionState.Connected || isHost) return undefined;
    const timer = setTimeout(() => void sendControl({ kind: "options-request" }), 1200);
    return () => clearTimeout(timer);
  }, [isHost, sendControl, state]);

  // Live captions availability (server) and the agent's presence.
  const captions = useLiveCaptions(meetingId, slug, true);
  const captionsAvailable = captions.data?.available ?? false;

  // Waiting room queue for hosts.
  const admission = useAdmissionQueue(meetingId, isHost);
  const decide = useDecideAdmission(meetingId);
  const lobby = useSetLobby(meetingId);
  const knocking = admission.data?.requests ?? [];
  const previousKnocks = useRef(0);
  useEffect(() => {
    if (knocking.length > previousKnocks.current) haptics.warning();
    previousKnocks.current = knocking.length;
  }, [knocking.length]);

  // In-call chat (the meeting's chat room).
  const meetingRoom = useMeetingRoom(meetingId, true);
  const onUnread = useCallback((count: number) => dispatch({ count, type: "chat-received" }), []);

  // Why the room closed: ended for all, opened elsewhere, removed, or lost.
  useEffect(() => {
    const onDisconnected = (reason?: DisconnectReason) => {
      if (reason === DisconnectReason.CLIENT_INITIATED) return;
      if (reason === DisconnectReason.ROOM_DELETED) onEnded({ message: "The host ended the meeting for everyone.", retry: false, title: "Meeting ended" });
      else if (reason === DisconnectReason.DUPLICATE_IDENTITY) onEnded({ message: "You joined this meeting from another device.", retry: false, title: "Meeting open somewhere else" });
      else if (reason === DisconnectReason.PARTICIPANT_REMOVED) onEnded({ message: "The host removed you from the call.", retry: false, title: "You were removed" });
      else onEnded({ message: "The connection to the call was lost.", retry: true, title: "Disconnected" });
    };
    room.on(RoomEvent.Disconnected, onDisconnected);
    return () => {
      room.off(RoomEvent.Disconnected, onDisconnected);
    };
  }, [onEnded, room]);

  // Background: keep audio; video tiles pause on their own. Foreground resumes.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (next) => {
      if (next === "active" && room.state === ConnectionState.Disconnected) onEnded({ message: "The connection to the call was lost.", retry: true, title: "Disconnected" });
    });
    return () => subscription.remove();
  }, [onEnded, room]);

  // Local actions.
  async function toggleMic() {
    if (!canPublish) return;
    try {
      await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
    } catch {
      Alert.alert("Microphone unavailable", "Allow microphone access for OpenMeet in Settings.");
    }
  }
  async function toggleCamera() {
    if (!canPublish) return;
    try {
      await localParticipant.setCameraEnabled(!isCameraEnabled, { facingMode: cameraFront ? "user" : "environment" });
    } catch {
      Alert.alert("Camera unavailable", "This device has no camera OpenMeet can use, or access is turned off in Settings.");
    }
  }
  async function flipCamera() {
    const track = localParticipant.getTrackPublication(Track.Source.Camera)?.videoTrack;
    if (!track) return;
    const next = !cameraFront;
    setCameraFront(next);
    await track.restartTrack({ facingMode: next ? "user" : "environment" }).catch(() => undefined);
  }
  async function toggleHand() {
    setHandBusy(true);
    try {
      await setHandRaised(api, meetingId, slug, !handRaised);
      haptics.success();
    } catch (caught) {
      toast.show({ message: describeError(caught), title: "Couldn't change your hand", tone: "error" });
    } finally {
      setHandBusy(false);
    }
  }
  function react(emoji: string) {
    void sendControl({ emoji, kind: "reaction" });
    seq.current += 1;
    dispatch({ message: { emoji, kind: "reaction" }, now: Date.now(), senderName: "You", seq: seq.current, type: "control" });
    setSheet(null);
  }
  async function toggleCaptions() {
    const next = !ui.captionsOn;
    dispatch({ on: next, type: "toggle-captions" });
    // Turning captions on asks the server to bring the captions agent; only hosts turn it off for everyone.
    if (next && !captions.data?.requested) {
      await setLiveCaptions(api, meetingId, slug, true)
        .then(() => void captions.refetch())
        .catch((caught) => toast.show({ message: describeError(caught), title: "Captions aren't available", tone: "error" }));
    }
  }
  async function chooseAudioRoute() {
    const options = await listAudioRoutes();
    menu.open({
      actions: options.map((option) => ({
        label: option.label,
        onPress: () => void selectAudioRoute(option).catch(() => toast.show({ title: "Couldn't switch audio", tone: "error" })),
      })),
      title: "Audio",
    });
  }
  async function leave() {
    haptics.warning();
    if (handRaised) void setHandRaised(api, meetingId, slug, false).catch(() => undefined);
    await room.disconnect();
    onLeave();
  }
  function confirmLeave() {
    if (!isHost) {
      void leave();
      return;
    }
    menu.open({
      actions: [
        { label: "Leave meeting", onPress: () => void leave() },
        {
          destructive: true,
          label: "End meeting for all",
          onPress: () =>
            void endMeetingForAll(api, meetingId)
              .then(() => {
                void sendControl({ kind: "meeting-ended" });
                return room.disconnect();
              })
              .then(onLeave)
              .catch((caught) => toast.show({ message: describeError(caught), title: "Couldn't end the meeting", tone: "error" })),
        },
      ],
      message: "Ending for all closes the call for everyone.",
      title: "Leave the call?",
    });
  }

  // Android's back button and gesture leave through the same path as the
  // Leave button (hosts get the choice), instead of popping a live call.
  const confirmLeaveRef = useRef(confirmLeave);
  confirmLeaveRef.current = confirmLeave;
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      confirmLeaveRef.current();
      return true;
    });
    return () => subscription.remove();
  }, []);

  // Host actions.
  const hostActions: HostActions = {
    askToUnmute: (participant) => {
      void sendControl({ identity: participant.identity, kind: "ask-unmute" }, [participant.identity]);
      toast.show({ title: `Asked ${participant.name || "them"} to unmute` });
    },
    lowerHand: (participant) =>
      void setHandRaised(api, meetingId, slug, false, participant.identity)
        .then(() => sendControl({ identity: participant.identity, kind: "lower-hand" }, [participant.identity]))
        .catch((caught) => toast.show({ message: describeError(caught), title: "Couldn't lower the hand", tone: "error" })),
    mute: (participant) =>
      void moderate(api, meetingId, slug, { action: "mute", identity: participant.identity }).catch((caught) =>
        toast.show({ message: describeError(caught), title: "Couldn't mute", tone: "error" }),
      ),
    muteAll: () =>
      void moderate(api, meetingId, slug, { action: "mute-all" })
        .then((result) => toast.show({ title: result.muted ? `Muted ${result.muted} ${result.muted === 1 ? "person" : "people"}` : "Everyone is already muted", tone: "success" }))
        .catch((caught) => toast.show({ message: describeError(caught), title: "Couldn't mute everyone", tone: "error" })),
    remove: (participant) =>
      Alert.alert(`Remove ${participant.name || "this person"}?`, "They leave the call now. They can rejoin with the link.", [
        { style: "cancel", text: "Cancel" },
        {
          onPress: () =>
            void moderate(api, meetingId, slug, { action: "remove", identity: participant.identity }).catch((caught) =>
              toast.show({ message: describeError(caught), title: "Couldn't remove", tone: "error" }),
            ),
          style: "destructive",
          text: "Remove",
        },
      ]),
  };
  const admit = (requestId: string) => decide.mutate({ requestId, status: "admitted" });
  const deny = (requestId: string) => decide.mutate({ requestId, status: "denied" });

  // Status line.
  const reconnecting = state === ConnectionState.Reconnecting || state === ConnectionState.SignalReconnecting;
  const elapsed = connectedAt ? (now - connectedAt) / 1000 : 0;
  const status = reconnecting ? "Reconnecting…" : state === ConnectionState.Connected ? callClock(elapsed) : "Connecting…";
  const bars = networkBars(localQuality);
  const ask = ui.notices.find((notice) => notice.kind === "ask-unmute");
  const recordingNotice = ui.notices.find((notice) => notice.kind === "recording");
  const lowerNotice = ui.notices.find((notice) => notice.kind === "lower-hand");

  useEffect(() => {
    if (!recordingNotice && !lowerNotice) return undefined;
    const timer = setTimeout(() => {
      if (recordingNotice) dispatch({ id: recordingNotice.id, type: "dismiss-notice" });
      if (lowerNotice) dispatch({ id: lowerNotice.id, type: "dismiss-notice" });
    }, 4000);
    return () => clearTimeout(timer);
  }, [lowerNotice, recordingNotice]);

  const moreActions: MoreAction[] = [
    {
      icon: { android: "back_hand", ios: handRaised ? "hand.raised.slash" : "hand.raised" },
      label: handRaised ? "Lower hand" : "Raise hand",
      onPress: () => {
        setSheet(null);
        void toggleHand();
      },
      testID: "more-hand",
    },
    ...(captionsAvailable
      ? [
          {
            detail: "Live captions from OpenMeet AI",
            icon: { android: "closed_caption", ios: "captions.bubble" } as IconName,
            label: ui.captionsOn ? "Hide captions" : "Show captions",
            onPress: () => {
              setSheet(null);
              void toggleCaptions();
            },
            testID: "more-captions",
          },
        ]
      : []),
    {
      icon: ui.layout === "grid" ? { android: "person", ios: "person.crop.rectangle" } : { android: "grid_view", ios: "square.grid.2x2" },
      label: ui.layout === "grid" ? "Speaker view" : "Grid view",
      onPress: () => {
        dispatch({ layout: ui.layout === "grid" ? "speaker" : "grid", type: "layout" });
        setSheet(null);
      },
      testID: "more-layout",
    },
    {
      icon: { android: "volume_up", ios: "speaker.wave.2" },
      label: "Audio output",
      onPress: () => {
        setSheet(null);
        setTimeout(() => void chooseAudioRoute(), 300);
      },
    },
    {
      icon: { android: "group", ios: "person.2" },
      label: "People",
      onPress: () => switchSheet("people"),
    },
  ];
  const hostMoreActions: MoreAction[] = isHost
    ? [
        ...(canModerate ? [{ icon: { android: "mic_off", ios: "mic.slash" } as IconName, label: "Mute everyone else", onPress: () => { setSheet(null); hostActions.muteAll(); }, testID: "more-mute-all" }] : []),
        {
          detail: admission.data?.lobbyEnabled ? "On: you admit each person" : "Off: people with the link join directly",
          icon: { android: "door_front", ios: "door.left.hand.open" },
          label: "Waiting room",
          onPress: () => switchSheet("people"),
          testID: "more-lobby",
        },
      ]
    : [];

  return (
    <View style={styles.screen} testID="call-screen">
      <StatusBar style="light" />
      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: insets.top + 4 }]}>
        <View style={styles.flex}>
          <Text color={CALL.text} maxFontSizeMultiplier={CHROME_MAX_SCALE} numberOfLines={1} variant="headline">
            {title}
          </Text>
          <View style={styles.statusRow}>
            {captions.data && ui.captionsOn ? <Icon color={CALL.textSecondary} name={{ android: "closed_caption", ios: "captions.bubble.fill" }} size={12} /> : null}
            <Text color={reconnecting ? CALL.warning : CALL.textSecondary} maxFontSizeMultiplier={CHROME_MAX_SCALE} tabular testID="call-status" variant="footnote">
              {status} · {participants.length} {participants.length === 1 ? "person" : "people"}
            </Text>
            <NetworkBars bars={bars.bars} level={bars.level} />
          </View>
        </View>
        <IconButton
          accessibilityLabel={ui.layout === "grid" ? "Speaker view" : "Grid view"}
          icon={ui.layout === "grid" ? { android: "person", ios: "person.crop.rectangle" } : { android: "grid_view", ios: "square.grid.2x2" }}
          onPress={() => dispatch({ layout: ui.layout === "grid" ? "speaker" : "grid", type: "layout" })}
          style={styles.topButton}
          testID="toggle-layout"
          variant="tinted"
        />
        <IconButton
          accessibilityLabel="Audio output"
          icon={{ android: "volume_up", ios: "speaker.wave.2.fill" }}
          onPress={() => void chooseAudioRoute()}
          style={styles.topButton}
          testID="audio-route"
          variant="tinted"
        />
        {canPublish ? (
          <IconButton
            accessibilityLabel="Switch camera"
            disabled={!isCameraEnabled}
            icon={{ android: "cameraswitch", ios: "arrow.triangle.2.circlepath.camera" }}
            onPress={() => void flipCamera()}
            style={styles.topButton}
            variant="tinted"
          />
        ) : null}
      </View>

      <View style={styles.flex}>
        <Stage layout={ui.layout} onPin={(identity) => dispatch({ identity, type: "pin" })} spotlight={spotlight} tiles={tiles} />
        <ReactionsOverlay reactions={ui.reactions} />
        <View pointerEvents="box-none" style={styles.notices}>
          {reconnecting ? <NoticePill icon={{ android: "sync", ios: "arrow.triangle.2.circlepath" }} text="Reconnecting…" tone="warning" /> : null}
          {screenSharer && ui.layout === "speaker" ? <NoticePill icon={{ android: "screen_share", ios: "rectangle.on.rectangle" }} text={`${screenSharer.participant.name || "Someone"} is presenting`} /> : null}
          {recordingNotice && recordingNotice.kind === "recording" ? <NoticePill icon={{ android: "fiber_manual_record", ios: "record.circle" }} text={recordingNotice.state === "started" ? "Recording started" : "Recording stopped"} tone="danger" /> : null}
          {lowerNotice ? <NoticePill text="The host lowered your hand" /> : null}
          {ask && canPublish ? (
            <Pressable
              accessibilityHint="Turns your microphone on"
              feedback="scale"
              onPress={() => {
                dispatch({ id: ask.id, type: "dismiss-notice" });
                void localParticipant.setMicrophoneEnabled(true);
              }}
              style={styles.askPill}
            >
              <Icon color={CALL.onLight} name={{ android: "mic", ios: "mic.fill" }} size={14} />
              <Text color={CALL.onLight} variant="footnoteStrong">
                The host asks you to unmute · Unmute
              </Text>
            </Pressable>
          ) : null}
          {isHost && knocking.length ? (
            <KnockBanner
              count={knocking.length}
              name={knocking[0]!.requestedBy.name || knocking[0]!.requestedBy.email || "Someone"}
              onAdmit={() => admit(knocking[0]!.id)}
              onDeny={() => deny(knocking[0]!.id)}
              onView={() => setSheet("people")}
            />
          ) : null}
        </View>
        <View pointerEvents="box-none" style={[styles.captions, { bottom: ui.layout === "speaker" && (tiles.length > 2 || Boolean(screenSharer)) ? 150 : 56 }]}>
          {ui.captionsOn ? <CaptionsOverlay captions={ui.captions} waiting /> : null}
        </View>
      </View>

      {/* Controls */}
      <View style={[styles.controls, { paddingBottom: insets.bottom + 10 }]}>
        <MediaControls
          cameraOn={isCameraEnabled}
          canPublish={canPublish}
          micOn={isMicrophoneEnabled}
          onToggleCamera={() => void toggleCamera()}
          onToggleMic={() => void toggleMic()}
        />
        <ControlButton
          badge={ui.unreadChat}
          disabled={!meetingRoom.data}
          icon={{ android: "chat_bubble", ios: "bubble.left.fill" }}
          label="Chat"
          onPress={() => {
            dispatch({ open: true, type: "chat-open" });
            setSheet("chat");
          }}
          testID="call-chat-button"
        />
        <ControlButton
          active={handRaised}
          badge={isHost ? knocking.length : undefined}
          disabled={handBusy}
          icon={{ android: "more_horiz", ios: "ellipsis" }}
          label={handRaised ? "Hand up" : "More"}
          onPress={() => setSheet("more")}
          testID="call-more"
        />
        <ControlButton danger icon={{ android: "call_end", ios: "phone.down.fill" }} label="Leave" onPress={confirmLeave} testID="call-leave" />
      </View>

      <Sheet
        maxHeight={0.9}
        onClose={() => {
          if (sheet === "chat") dispatch({ open: false, type: "chat-open" });
          setSheet(null);
        }}
        testID="call-sheet"
        title={panel === "chat" ? "Chat" : panel === "people" ? `People · ${participants.length}` : undefined}
        visible={sheet !== null}
      >
        {panel === "more" ? (
          <MorePanel actions={moreActions} allowReactions={ui.options.allowReactions} hostActions={hostMoreActions} onReact={react} />
        ) : panel === "people" ? (
          <ParticipantsPanel
            admission={isHost ? admission.data : undefined}
            canModerate={canModerate}
            hostActions={hostActions}
            isHost={isHost}
            lobbyBusy={lobby.isPending}
            onAdmit={admit}
            onDeny={deny}
            onLobbyChange={(enabled: boolean) =>
              lobby.mutate(enabled, { onError: (caught) => toast.show({ message: describeError(caught), title: "Couldn't change the waiting room", tone: "error" }) })
            }
            participants={participants}
          />
        ) : panel === "chat" && meetingRoom.data ? (
          <ChatPanel roomId={meetingRoom.data.roomId} timeZone={timeZone} />
        ) : null}
      </Sheet>
      {meetingRoom.data ? <ChatWatcher onUnread={onUnread} open={sheet === "chat"} roomId={meetingRoom.data.roomId} /> : null}
    </View>
  );
}

function NetworkBars({ bars, level }: { bars: number; level: string }) {
  const color = level === "poor" || level === "lost" ? CALL.warning : CALL.textSecondary;
  return (
    <View accessibilityLabel={`Network ${level}`} style={styles.bars} testID="network-quality">
      {[1, 2, 3].map((bar) => (
        <View key={bar} style={[styles.bar, { backgroundColor: bar <= bars ? color : CALL.subtle, height: 3 + bar * 3 }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  askPill: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: CALL.controlActive,
    borderRadius: 999,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  bar: { borderRadius: 1, width: 3 },
  bars: { alignItems: "flex-end", flexDirection: "row", gap: 2, height: 12, marginLeft: 4 },
  captions: { left: 0, position: "absolute", right: 0 },
  center: { textAlign: "center" },
  centered: { alignItems: "center", gap: 14, justifyContent: "center", paddingHorizontal: 32 },
  controls: {
    backgroundColor: CALL.background,
    flexDirection: "row",
    justifyContent: "space-evenly",
    paddingHorizontal: 4,
    paddingTop: 12,
  },
  endActions: { flexDirection: "row", gap: 12, marginTop: 8 },
  flex: { flex: 1 },
  notices: { gap: 8, left: 0, position: "absolute", right: 0, top: 10, zIndex: 10 },
  screen: { backgroundColor: CALL.background, flex: 1 },
  statusRow: { alignItems: "center", flexDirection: "row", gap: 4, marginTop: 1 },
  topBar: { alignItems: "center", flexDirection: "row", gap: 8, paddingBottom: 10, paddingHorizontal: 16 },
  topButton: { marginLeft: 2 },
});
