import { StyleSheet, View } from "react-native";
import { CHROME_MAX_SCALE, Icon, Text } from "@/ui";
import { ControlButton } from "./control-button";
import { CALL } from "./theme";

export const ATTENDEE_NOTE = "You're watching as an attendee";

/**
 * Mic and camera buttons of the call bar. A participant who may not publish
 * (a webinar attendee) gets a short note in their place, so nothing offers an
 * action the server would refuse.
 */
export function MediaControls({
  canPublish,
  cameraOn,
  micOn,
  onToggleCamera,
  onToggleMic,
}: {
  canPublish: boolean;
  cameraOn: boolean;
  micOn: boolean;
  onToggleCamera: () => void;
  onToggleMic: () => void;
}) {
  if (!canPublish) {
    return (
      <View accessibilityLabel={ATTENDEE_NOTE} accessibilityRole="text" accessible style={styles.note} testID="call-attendee-note">
        <Icon color={CALL.textSecondary} name={{ android: "visibility", ios: "eye" }} size={16} />
        <Text color={CALL.textSecondary} maxFontSizeMultiplier={CHROME_MAX_SCALE} numberOfLines={2} style={styles.noteText} variant="caption">
          {ATTENDEE_NOTE}
        </Text>
      </View>
    );
  }
  return (
    <>
      <ControlButton
        active={!micOn}
        icon={micOn ? { android: "mic", ios: "mic.fill" } : { android: "mic_off", ios: "mic.slash.fill" }}
        label={micOn ? "Mute" : "Unmute"}
        onPress={onToggleMic}
        testID="call-mic"
      />
      <ControlButton
        active={!cameraOn}
        icon={cameraOn ? { android: "videocam", ios: "video.fill" } : { android: "videocam_off", ios: "video.slash.fill" }}
        label={cameraOn ? "Stop video" : "Start video"}
        onPress={onToggleCamera}
        testID="call-camera"
      />
    </>
  );
}

const styles = StyleSheet.create({
  note: { alignItems: "center", alignSelf: "center", flexDirection: "row", gap: 6, maxWidth: 150, paddingHorizontal: 4 },
  noteText: { flexShrink: 1 },
});
