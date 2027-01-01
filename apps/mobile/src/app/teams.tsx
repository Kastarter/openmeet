import { useState } from "react";
import { Alert, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { describeError, type TeamAction } from "@/lib/api";
import { useTeamAction, useTeams } from "@/lib/queries/teams";
import { Button, ErrorState, gutter, haptics, ListRow, ListSection, ListSkeleton, radius, space, Text, TextField, useTheme, useToast } from "@/ui";

export default function TeamsScreen() {
  const { colors } = useTheme();
  const { data, error, isFetching, isPending, refetch } = useTeams();
  const command = useTeamAction();
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const busy = command.isPending;
  const active = data?.teams.find((team) => team.id === data.activeId);

  if (isPending) return <ListSkeleton avatar={0} rows={4} />;
  if (!active || !data) {
    return (
      <ErrorState
        message={error ? describeError(error) : "Your team is unavailable. Refresh to check your access."}
        onRetry={() => void refetch()}
        retrying={isFetching}
        title="Couldn't open your teams"
      />
    );
  }

  function run(input: TeamAction) {
    if (busy) return;
    command.mutate(input, {
      onError: (reason) => {
        haptics.error();
        toast.show({ title: "Couldn't update teams", message: describeError(reason), tone: "error" });
      },
      onSuccess: (result) => {
        haptics.success();
        if (input.action === "invite") {
          setEmail("");
          toast.show({
            title: result.emailed ? "Invitation sent" : "Invitation saved",
            message: result.emailed ? undefined : "Ask them to open Teams after signing in with that address.",
            tone: "success",
          });
        }
      },
    });
  }

  function confirmRemoval(invitationId: string, recipient: string, action: "revoke" | "decline") {
    const label = action === "revoke" ? "Revoke" : "Decline";
    Alert.alert(`${label} invitation?`, recipient, [
      { text: "Cancel", style: "cancel" },
      { text: label, style: "destructive", onPress: () => run({ action, invitationId }) },
    ]);
  }

  const panel = [styles.panel, { backgroundColor: colors.surface }];
  return (
    <ScrollView
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl onRefresh={() => void refetch()} refreshing={isFetching && !busy} />}
      style={{ backgroundColor: colors.groupedBackground }}
      testID="teams-screen"
    >
      <ListSection title="Your teams" footer="Switching teams clears unsent drafts on this device.">
        {data.teams.map((team, index) => {
          const current = active.id === team.id;
          return (
            <ListRow
              key={team.id}
              accessibilityLabel={current ? `${team.name}, current team` : `Switch to ${team.name}`}
              detail={team.role === "admin" ? "Administrator" : "Member"}
              emphasized={current}
              last={index === data.teams.length - 1}
              onPress={current || busy ? undefined : () => run({ action: "switch", teamId: team.id })}
              testID={`team-${index}`}
              title={team.name}
              value={current ? "Current" : "Switch"}
            />
          );
        })}
      </ListSection>

      <View style={panel}>
        <Text accessibilityRole="header" variant="headline">Invitations</Text>
        {!data.invitations.length ? <Text tone="secondary" variant="subhead">No pending invitations</Text> : null}
        {data.invitations.map((invite, index) => (
          <View key={invite.id} style={styles.invitation}>
            <Text variant="body">{invite.name}</Text>
            <Text tone="secondary" variant="footnote">Expires {new Date(invite.expiresAt).toLocaleDateString()}</Text>
            <View style={styles.actions}>
              <Button
                accessibilityLabel={`Join ${invite.name}`}
                disabled={busy}
                label="Join"
                onPress={() => run({ action: "accept", invitationId: invite.id })}
                size="medium"
                testID={`accept-invite-${index}`}
                variant="secondary"
              />
              <Button
                accessibilityLabel={`Decline invitation to ${invite.name}`}
                disabled={busy}
                label="Decline"
                onPress={() => confirmRemoval(invite.id, invite.name, "decline")}
                size="medium"
                testID={`decline-invite-${index}`}
                variant="ghost"
              />
            </View>
          </View>
        ))}
      </View>

      {active.role === "admin" ? (
        <View style={panel}>
          <Text accessibilityRole="header" variant="headline">Invite to {active.name}</Text>
          <TextField
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            editable={!busy}
            keyboardType="email-address"
            label="Work email"
            maxLength={254}
            onChangeText={setEmail}
            placeholder="you@company.com"
            testID="team-email"
            value={email}
          />
          <Button
            disabled={busy || !email.trim()}
            label="Send invitation"
            onPress={() => run({ action: "invite", email: email.trim() })}
            testID="invite-member"
            variant="secondary"
          />
          {data.sent.map((invite, index) => (
            <ListRow
              key={invite.id}
              last={index === data.sent.length - 1}
              title={invite.email}
              accessory={
                <Button
                  accessibilityLabel={`Revoke invitation to ${invite.email}`}
                  disabled={busy}
                  label="Revoke"
                  onPress={() => confirmRemoval(invite.id, invite.email, "revoke")}
                  size="medium"
                  testID={`revoke-invite-${index}`}
                  variant="destructive"
                />
              }
            />
          ))}
        </View>
      ) : null}

      <View style={panel}>
        <Text accessibilityRole="header" variant="headline">Create a team</Text>
        <TextField editable={!busy} label="Team name" maxLength={80} onChangeText={setName} testID="team-name" value={name} />
        <Button
          disabled={busy || name.trim().length < 2}
          label="Create and switch"
          loading={busy && command.variables?.action === "create"}
          onPress={() => run({ action: "create", name: name.trim() })}
          testID="create-team"
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  content: { gap: space.xl, padding: gutter, paddingBottom: space.huge },
  invitation: { gap: space.xs },
  panel: { borderRadius: radius.lg, gap: space.md, padding: gutter },
});
