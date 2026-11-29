import { useIsMuted, useParticipantInfo } from "@livekit/react-native";
import { Track, type Participant } from "livekit-client";
import { ScrollView, StyleSheet, Switch, View } from "react-native";
import type { AdmissionQueue } from "@/lib/api/meeting-types";
import { handRaisedAt, participantRole } from "@/lib/call/protocol";
import { useParticipantAttributes } from "@/lib/call/use-participant";
import { Avatar, Button, gutter, Icon, ListRow, SectionHeader, space, Tag, Text, useMenu, useTheme, type MenuAction } from "@/ui";

export interface HostActions {
  askToUnmute: (participant: Participant) => void;
  lowerHand: (participant: Participant) => void;
  mute: (participant: Participant) => void;
  muteAll: () => void;
  remove: (participant: Participant) => void;
}

/**
 * Everyone in the call (raised hands first, in the order they went up), and
 * for hosts the waiting room queue, its switch, mute all and per-person
 * controls (mute, ask to unmute, lower hand, remove).
 */
export function ParticipantsPanel({
  admission,
  canModerate,
  hostActions,
  isHost,
  lobbyBusy,
  onAdmit,
  onDeny,
  onLobbyChange,
  participants,
}: {
  admission: AdmissionQueue | undefined;
  canModerate: boolean;
  hostActions: HostActions;
  isHost: boolean;
  lobbyBusy: boolean;
  onAdmit: (requestId: string) => void;
  onDeny: (requestId: string) => void;
  onLobbyChange: (enabled: boolean) => void;
  participants: Participant[];
}) {
  const { colors } = useTheme();
  const sorted = [...participants].sort((a, b) => {
    const handA = handRaisedAt(a.attributes) ?? Infinity;
    const handB = handRaisedAt(b.attributes) ?? Infinity;
    if (handA !== handB) return handA - handB;
    if (a.isLocal !== b.isLocal) return a.isLocal ? -1 : 1;
    return (a.name || a.identity).localeCompare(b.name || b.identity);
  });
  const waiting = admission?.requests ?? [];

  return (
      <ScrollView contentContainerStyle={styles.content} style={styles.scroll} testID="participants-panel">
        {isHost && admission ? (
          <View style={styles.section}>
            <SectionHeader title={waiting.length ? `Waiting · ${waiting.length}` : "Waiting room"} />
            <ListRow
              accessory={
                <Switch
                  accessibilityLabel="Waiting room"
                  disabled={lobbyBusy}
                  ios_backgroundColor={colors.surfacePressed}
                  onValueChange={onLobbyChange}
                  testID="call-lobby-switch"
                  trackColor={{ false: colors.surfacePressed, true: colors.success }}
                  value={admission.lobbyEnabled}
                />
              }
              detail={admission.lobbyEnabled ? "You admit each person who joins" : "Anyone with the link joins directly"}
              last={waiting.length === 0}
              title="Waiting room"
            />
            {waiting.map((request, index) => {
              const name = request.requestedBy.name || request.requestedBy.email || "Guest";
              return (
                <ListRow
                  accessory={
                    <View style={styles.decide}>
                      <Button accessibilityLabel={`Deny ${name}`} label="Deny" onPress={() => onDeny(request.id)} size="small" variant="secondary" />
                      <Button accessibilityLabel={`Admit ${name}`} label="Admit" onPress={() => onAdmit(request.id)} size="small" testID={`admit-${index}`} />
                    </View>
                  }
                  detail={request.requestedBy.email && request.requestedBy.email !== name ? request.requestedBy.email : "Asking to join"}
                  key={request.id}
                  last={index === waiting.length - 1}
                  leading={<Avatar name={name} size={36} />}
                  title={name}
                />
              );
            })}
          </View>
        ) : null}

        <View style={styles.section}>
          <SectionHeader
            action={
              isHost && canModerate && participants.length > 1 ? (
                <Button label="Mute all" onPress={hostActions.muteAll} size="small" testID="mute-all" variant="ghost" />
              ) : undefined
            }
            title="In the call"
          />
          {sorted.map((participant, index) => (
            <PersonRow
              canModerate={isHost && canModerate}
              hostActions={hostActions}
              key={participant.identity}
              last={index === sorted.length - 1}
              participant={participant}
            />
          ))}
        </View>
      </ScrollView>
  );
}

function PersonRow({ canModerate, hostActions, last, participant }: { canModerate: boolean; hostActions: HostActions; last: boolean; participant: Participant }) {
  const { colors } = useTheme();
  const menu = useMenu();
  const { identity, name } = useParticipantInfo({ participant });
  const attributes = useParticipantAttributes(participant);
  const micMuted = useIsMuted({ participant, source: Track.Source.Microphone });
  const cameraMuted = useIsMuted({ participant, source: Track.Source.Camera });
  const hand = handRaisedAt(attributes) !== null;
  const host = participantRole(attributes, participant.metadata) === "host";
  const displayName = name || identity || "Guest";
  const actionable = canModerate && !participant.isLocal;

  function openActions() {
    const actions: MenuAction[] = [
      ...(micMuted ? [{ label: "Ask to unmute", onPress: () => hostActions.askToUnmute(participant) }] : [{ label: "Mute", onPress: () => hostActions.mute(participant) }]),
      ...(hand ? [{ label: "Lower hand", onPress: () => hostActions.lowerHand(participant) }] : []),
      { destructive: true, label: "Remove from call", onPress: () => hostActions.remove(participant) },
    ];
    menu.open({ actions, title: displayName });
  }

  return (
    <ListRow
      accessibilityLabel={`${displayName}${participant.isLocal ? ", you" : ""}${host ? ", host" : ""}${hand ? ", hand raised" : ""}${micMuted ? ", muted" : ""}`}
      accessory={
        <View style={styles.status}>
          {hand ? <Text variant="body">✋</Text> : null}
          <Icon
            color={cameraMuted ? colors.textTertiary : colors.textSecondary}
            name={cameraMuted ? { android: "videocam_off", ios: "video.slash" } : { android: "videocam", ios: "video" }}
            size={16}
          />
          <Icon
            color={micMuted ? colors.danger : colors.textSecondary}
            name={micMuted ? { android: "mic_off", ios: "mic.slash" } : { android: "mic", ios: "mic" }}
            size={16}
          />
        </View>
      }
      chevron={actionable}
      last={last}
      leading={<Avatar name={displayName} seed={identity} size={36} />}
      onPress={actionable ? openActions : undefined}
      title={
        <View style={styles.nameRow}>
          <Text numberOfLines={1} style={styles.shrink} variant="bodyStrong">
            {displayName}
            {participant.isLocal ? " (you)" : ""}
          </Text>
          {host ? <Tag label="Host" tone="accent" /> : null}
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  content: { gap: space.lg, paddingBottom: space.lg },
  decide: { flexDirection: "row", gap: space.sm },
  nameRow: { alignItems: "center", flexDirection: "row", gap: space.sm },
  scroll: { flexGrow: 0 },
  section: { gap: space.xs },
  shrink: { flexShrink: 1 },
  status: { alignItems: "center", flexDirection: "row", gap: space.md, paddingLeft: gutter / 2 },
});
