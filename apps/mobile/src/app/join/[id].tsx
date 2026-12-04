import { VideoView } from "@livekit/react-native";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { createLocalVideoTrack, Room, type LocalVideoTrack } from "livekit-client";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ControlButton } from "@/components/call/control-button";
import { MediaControls } from "@/components/call/media-controls";
import { CALL } from "@/components/call/theme";
import { describeError, isApiError } from "@/lib/api";
import { putGrant } from "@/lib/call/grant-cache";
import { ADMISSION_POLL_MS, initialLobby, lobbyEffect, lobbyReducer, waitedLabel } from "@/lib/meetings/lobby";
import { admissionStatus, knock, meetingStatus, requestCallToken, useMeetingDetail } from "@/lib/queries/meetings";
import { useApi, useSignedInUser } from "@/lib/session";
import { Avatar, Button, ForceScheme, IconButton, icons, Text, useMotion } from "@/ui";

/**
 * Pre-join: camera preview and mic/camera choices, then the token. With the
 * waiting room on, knock and wait here until the host admits you (the web's
 * /join/waiting flow), then go straight into the call. A webinar attendee
 * (watch-only token) gets no preview and no mic/camera choices.
 */
export default function JoinScreen() {
  return (
    <ForceScheme scheme="dark">
      <Join />
    </ForceScheme>
  );
}

function Join() {
  const api = useApi();
  const me = useSignedInUser();
  const insets = useSafeAreaInsets();
  const { id, slug, title } = useLocalSearchParams<{ id: string; slug: string; title?: string }>();
  const [lobby, dispatch] = useReducer(lobbyReducer, initialLobby);
  const [mic, setMic] = useState(true);
  const [camera, setCamera] = useState(true);
  const [preview, setPreview] = useState<LocalVideoTrack | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const knockRetries = useRef(0);
  const effect = lobbyEffect(lobby);
  // Webinar attendees join watch-only. While the detail loads the toggles stay
  // disabled (and no preview starts); if it fails, behave as for a regular meeting.
  const detail = useMeetingDetail(id);
  const detailLoading = detail.isPending && !detail.isError;
  const attendee = detail.data?.meeting.meetingType === "webinar" && !detail.data.meeting.viewer.isHost;
  const canPublish = !detailLoading && !attendee;
  const micOn = mic && !attendee;
  const cameraOn = camera && !attendee;

  // Camera preview while the camera is on (released before the call takes it).
  useEffect(() => {
    if (!camera || !canPublish) return undefined;
    let track: LocalVideoTrack | null = null;
    let cancelled = false;
    // A device without a camera (the iOS simulator) would preview black; say so instead.
    Room.getLocalDevices("videoinput", false)
      .catch(() => [{ deviceId: "unknown" }])
      .then((devices) => {
        if (devices.length === 0) throw new Error("no camera");
        return createLocalVideoTrack({ facingMode: "user", resolution: { height: 1280, width: 720 } });
      })
      .then((created) => {
        if (cancelled) {
          created.stop();
          return;
        }
        track = created;
        setPreview(created);
        setCameraError(null);
      })
      .catch(() => {
        if (cancelled) return;
        setCameraError("No camera available");
        setCamera(false);
      });
    return () => {
      cancelled = true;
      track?.stop();
      setPreview(null);
    };
  }, [camera, canPublish]);

  const connect = useCallback(() => {
    router.replace({ params: { camera: cameraOn ? "1" : "0", id, mic: micOn ? "1" : "0", slug, title: title ?? "" }, pathname: "/call/[id]" });
  }, [cameraOn, id, micOn, slug, title]);

  // Side effects the lobby asks for.
  useEffect(() => {
    const controller = new AbortController();
    if (effect === "request-token") {
      requestCallToken(api, id, slug, controller.signal)
        .then((grant) => {
          putGrant(id, grant);
          dispatch({ type: "token-ok" });
        })
        .catch((error) => {
          if (controller.signal.aborted) return;
          dispatch({ code: isApiError(error) ? error.code : undefined, message: describeError(error), type: "token-error" });
        });
    } else if (effect === "knock") {
      knock(api, id, slug)
        .then((request) => dispatch({ request, type: "knocked" }))
        .catch((error) => {
          // 403 "hosts don't need admission" / 409 "not enabled": ask for the token
          // again (it decides). Twice in a row means something else is wrong.
          if (isApiError(error) && (error.status === 403 || error.status === 409) && knockRetries.current < 1) {
            knockRetries.current += 1;
            dispatch({ type: "knock-not-needed" });
            return;
          }
          dispatch({ closed: isApiError(error) && error.status === 409, message: describeError(error), type: "knock-error" });
        });
    } else if (effect === "poll") {
      const poll = async () => {
        try {
          const [admission, status] = await Promise.all([admissionStatus(api, id, slug, controller.signal), meetingStatus(api, id, slug, controller.signal)]);
          if (status.endedAt) dispatch({ type: "meeting-ended" });
          else dispatch({ lobbyEnabled: admission.lobbyEnabled, request: admission.request, type: "poll" });
        } catch {
          // Keep waiting through blips; the next poll tries again.
        }
      };
      const timer = setInterval(() => void poll(), ADMISSION_POLL_MS);
      return () => {
        controller.abort();
        clearInterval(timer);
      };
    } else if (effect === "connect") {
      connect();
    }
    return () => controller.abort();
  }, [api, connect, effect, id, slug]);

  useEffect(() => {
    if (lobby.phase !== "waiting") return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [lobby.phase]);

  const name = me?.name ?? "You";
  const waiting = lobby.phase === "waiting" || lobby.phase === "knocking";
  const busy = lobby.phase === "joining" || lobby.phase === "admitted";

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom + 12, paddingTop: insets.top }]} testID="join-screen">
      <StatusBar style="light" />
      <View style={styles.header}>
        <IconButton
          accessibilityLabel="Close"
          icon={icons.close}
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/meetings"))}
          testID="join-close"
          variant="tinted"
        />
        <View style={styles.headerText}>
          <Text color={CALL.text} numberOfLines={1} style={styles.center} variant="headline">
            {title || "Meeting"}
          </Text>
          <Text color={CALL.textSecondary} style={styles.center} variant="footnote">
            {waiting ? "Waiting room" : "Ready to join?"}
          </Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.previewWrap}>
        <View style={styles.preview}>
          {cameraOn && preview ? (
            <VideoView mirror objectFit="cover" style={StyleSheet.absoluteFill} videoTrack={preview} />
          ) : (
            <View style={styles.previewEmpty}>
              <Avatar name={name} seed={me?.id ?? name} size={104} />
              <Text color={CALL.textSecondary} variant="callout">
                {cameraOn && canPublish ? "Starting camera…" : (cameraError ?? "Camera is off")}
              </Text>
            </View>
          )}
          <View style={styles.previewTag}>
            <Text color={CALL.text} variant="footnoteStrong">
              {name}
            </Text>
          </View>
          {!micOn && !attendee ? (
            <View style={styles.mutedTag}>
              <Text color={CALL.text} variant="caption">
                Muted
              </Text>
            </View>
          ) : null}
          {waiting ? <WaitingScrim label={waitedLabel(lobby.requestedAt, now)} name={name} seed={me?.id ?? name} /> : null}
        </View>
      </View>

      <View style={styles.footer}>
        {lobby.phase === "denied" ? (
          <Animated.View entering={FadeIn} style={styles.notice}>
            <Text color={CALL.text} style={styles.center} variant="headline">
              The host didn't let you in
            </Text>
            <Text color={CALL.textSecondary} style={styles.center} variant="callout">
              You can ask again.
            </Text>
          </Animated.View>
        ) : lobby.phase === "closed" || lobby.phase === "error" ? (
          <Animated.View entering={FadeIn} style={styles.notice}>
            <Text color={CALL.text} style={styles.center} testID="join-error" variant="callout">
              {lobby.message}
            </Text>
          </Animated.View>
        ) : null}

        <View style={styles.toggles}>
          {attendee ? (
            <MediaControls cameraOn={false} canPublish={false} micOn={false} onToggleCamera={() => undefined} onToggleMic={() => undefined} />
          ) : (
            <>
              <ControlButton
                active={!mic}
                disabled={detailLoading}
                icon={mic ? { android: "mic", ios: "mic.fill" } : { android: "mic_off", ios: "mic.slash.fill" }}
                label={mic ? "Mic on" : "Mic off"}
                onPress={() => setMic((value) => !value)}
                testID="prejoin-mic"
              />
              <ControlButton
                active={!camera}
                disabled={detailLoading}
                icon={camera ? { android: "videocam", ios: "video.fill" } : { android: "videocam_off", ios: "video.slash.fill" }}
                label={camera ? "Camera on" : "Camera off"}
                onPress={() => {
                  setCameraError(null);
                  setCamera((value) => !value);
                }}
                testID="prejoin-camera"
              />
            </>
          )}
        </View>

        {waiting ? (
          <Button label="Leave waiting room" onPress={() => (router.canGoBack() ? router.back() : router.replace("/meetings"))} testID="leave-waiting" variant="secondary" />
        ) : lobby.phase === "closed" ? (
          <Button label="Close" onPress={() => (router.canGoBack() ? router.back() : router.replace("/meetings"))} variant="secondary" />
        ) : (
          <Button
            label={lobby.phase === "denied" ? "Ask to join again" : lobby.phase === "error" ? "Try again" : "Join now"}
            loading={busy}
            onPress={() => {
              knockRetries.current = 0;
              dispatch({ type: "join" });
            }}
            testID="join-now"
          />
        )}
      </View>
    </View>
  );
}

function WaitingScrim({ label, name, seed }: { label: string; name: string; seed: string }) {
  const { reduced } = useMotion();
  const pulse = useSharedValue(0);
  useEffect(() => {
    if (!reduced) pulse.value = withRepeat(withTiming(1, { duration: 1400 }), -1, true);
  }, [pulse, reduced]);
  const ring = useAnimatedStyle(() => ({ opacity: 0.25 + pulse.value * 0.5, transform: [{ scale: 1 + pulse.value * 0.12 }] }));
  return (
    <Animated.View entering={FadeIn.duration(220)} exiting={FadeOut.duration(160)} style={styles.scrim} testID="waiting-room">
      <View style={styles.pulseWrap}>
        <Animated.View style={[styles.pulse, ring]} />
        <Avatar name={name} seed={seed} size={88} />
      </View>
      <Text color={CALL.text} style={[styles.center, styles.waitTitle]} variant="title3">
        Waiting for the host
      </Text>
      <Text color={CALL.textSecondary} style={styles.center} variant="callout">
        You'll join as soon as someone lets you in.
      </Text>
      {label ? (
        <Text color={CALL.textTertiary} tabular variant="footnote">
          Waiting {label}
        </Text>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: "center" },
  footer: { gap: 18, paddingHorizontal: 20, paddingTop: 16 },
  header: { alignItems: "center", flexDirection: "row", paddingHorizontal: 16, paddingVertical: 8 },
  headerSpacer: { width: 36 },
  headerText: { flex: 1, gap: 2, paddingHorizontal: 8 },
  mutedTag: { backgroundColor: CALL.mutedTag, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, position: "absolute", right: 12, top: 12 },
  notice: { gap: 4 },
  preview: { backgroundColor: CALL.tile, borderCurve: "continuous", borderRadius: 28, flex: 1, overflow: "hidden" },
  previewEmpty: { alignItems: "center", flex: 1, gap: 14, justifyContent: "center" },
  previewTag: { backgroundColor: CALL.label, borderRadius: 8, bottom: 12, left: 12, paddingHorizontal: 8, paddingVertical: 4, position: "absolute" },
  previewWrap: { flex: 1, paddingHorizontal: 16, paddingTop: 8 },
  pulse: { borderColor: CALL.pulse, borderRadius: 64, borderWidth: 2, height: 128, position: "absolute", width: 128 },
  pulseWrap: { alignItems: "center", height: 132, justifyContent: "center", width: 132 },
  waitTitle: { marginTop: 8 },
  scrim: { bottom: 0, left: 0, position: "absolute", right: 0, top: 0, alignItems: "center", backgroundColor: CALL.tile, gap: 10, justifyContent: "center", paddingHorizontal: 32 },
  screen: { backgroundColor: CALL.background, flex: 1 },
  toggles: { flexDirection: "row", gap: 28, justifyContent: "center" },
});
