import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEventListener } from "expo";
import { useVideoPlayer, VideoView, type VideoSource } from "expo-video";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { describeError, isApiError } from "@/lib/api";
import { callClock } from "@/lib/call/call-state";
import { useMeetingDetail } from "@/lib/queries/meetings";
import { unlockRecording } from "@/lib/queries/recordings";
import { useApi } from "@/lib/session";
import { serverUrl } from "@/lib/urls";
import { Button, IconButton, icons, palettes, space, Text, TextField } from "@/ui";

const CALL = palettes.dark;

/**
 * Plays a meeting recording with the native player (expo-video: AirPlay,
 * picture in picture, background audio). The stream is the server's
 * range-capable playback route with the session cookie; a password-protected
 * recording asks for its password and plays with the 15-minute unlock token.
 */
export default function RecordingScreen() {
  const api = useApi();
  const insets = useSafeAreaInsets();
  const { meetingId, recordingId } = useLocalSearchParams<{ meetingId: string; recordingId: string }>();
  const detail = useMeetingDetail(meetingId);
  const recording = detail.data?.recordings.find((item) => item.id === recordingId) ?? null;
  const [source, setSource] = useState<VideoSource>(null);
  const [password, setPassword] = useState("");
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [unlocking, setUnlocking] = useState(false);
  const [playError, setPlayError] = useState<string | null>(null);
  const locked = Boolean(recording?.passwordProtected) && !source;

  useEffect(() => {
    if (!recording || recording.passwordProtected) return;
    const uri = serverUrl(api.baseUrl, recording.playbackPath);
    if (!uri) return;
    let cancelled = false;
    void api.authHeaders().then((headers) => {
      if (!cancelled && headers.cookie) setSource({ contentType: "progressive", headers, uri });
    });
    return () => {
      cancelled = true;
    };
  }, [api, recording]);

  const player = useVideoPlayer(source, (instance) => {
    instance.staysActiveInBackground = true;
    instance.showNowPlayingNotification = true;
    instance.play();
  });

  useEventListener(player, "statusChange", ({ error, status }) => {
    if (status === "error") setPlayError(error?.message ?? "This recording can't be played.");
  });

  async function unlock() {
    if (!recording || !password) return;
    setUnlocking(true);
    setUnlockError(null);
    try {
      const uri = serverUrl(api.baseUrl, recording.playbackPath);
      if (!uri) throw new Error("That recording is not on this server.");
      const token = await unlockRecording(api, recording.id, password);
      const headers = await api.authHeaders();
      if (headers.cookie) setSource({ contentType: "progressive", headers, uri: `${uri}?t=${encodeURIComponent(token)}` });
    } catch (error) {
      setUnlockError(isApiError(error) && error.kind === "forbidden" ? "Incorrect password. Try again." : describeError(error));
    } finally {
      setUnlocking(false);
    }
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]} testID="recording-player">
      <StatusBar style="light" />
      <View style={styles.header}>
        <IconButton accessibilityLabel="Close" icon={icons.close} onPress={() => router.back()} style={styles.close} variant="tinted" />
        <View style={styles.flex}>
          <Text color={CALL.text} numberOfLines={1} variant="headline">
            {detail.data?.meeting.title ?? "Recording"}
          </Text>
          <Text color={CALL.textSecondary} variant="footnote">
            {recording?.durationSeconds ? `Recording · ${callClock(recording.durationSeconds)}` : "Recording"}
          </Text>
        </View>
      </View>

      <View style={styles.stage}>
        {locked ? (
          <View style={styles.lock}>
            <Text color={CALL.text} style={styles.center} variant="title3">
              This recording is password protected
            </Text>
            <Text color={CALL.textSecondary} style={styles.center} variant="callout">
              Ask the organizer for the password.
            </Text>
            <TextField
              autoFocus
              error={unlockError}
              keyboardAppearance="dark"
              onChangeText={setPassword}
              onSubmitEditing={unlock}
              placeholder="Password"
              returnKeyType="go"
              secureTextEntry
              testID="recording-password"
              value={password}
            />
            <Button disabled={!password} label="Unlock" loading={unlocking} onPress={unlock} />
          </View>
        ) : playError ? (
          <Text color={CALL.textSecondary} style={styles.center} variant="callout">
            {playError}
          </Text>
        ) : source ? (
          <VideoView allowsPictureInPicture contentFit="contain" nativeControls player={player} startsPictureInPictureAutomatically style={styles.video} />
        ) : detail.isError ? (
          <Text color={CALL.textSecondary} style={styles.center} variant="callout">
            {describeError(detail.error)}
          </Text>
        ) : (
          <ActivityIndicator color={CALL.text} />
        )}
      </View>
      <View style={{ height: insets.bottom + space.md }} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: "center" },
  close: { marginRight: space.sm },
  flex: { flex: 1 },
  header: { alignItems: "center", flexDirection: "row", paddingHorizontal: space.lg, paddingVertical: space.sm },
  lock: { alignSelf: "stretch", gap: space.md, paddingHorizontal: space.xxl },
  screen: { backgroundColor: CALL.callBackground, flex: 1 },
  stage: { alignItems: "center", flex: 1, justifyContent: "center" },
  video: { alignSelf: "stretch", flex: 1 },
});
