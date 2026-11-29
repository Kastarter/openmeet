import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut, SlideInUp, SlideOutUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useConnectionState, useServerReachability } from "@/lib/network";
import { useSession } from "@/lib/session";
import { Banner, icons, motion, space, useMotion } from "@/ui";

/** Waits this long before showing, so a blip while switching networks never flashes the banner. */
const SHOW_DELAY_MS = 1500;

/**
 * App-wide connection pill under the status bar: "You're offline" or "Can't
 * reach <server>". Cached data stays on screen; queries resume on reconnect.
 */
export function ConnectionBanner() {
  const { serverUrl } = useSession();
  useServerReachability(serverUrl);
  const state = useConnectionState();
  const insets = useSafeAreaInsets();
  const { reduced } = useMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (state === "online") {
      setVisible(false);
      return undefined;
    }
    const timer = setTimeout(() => setVisible(true), SHOW_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state]);

  if (!visible || state === "online") return null;
  let host = "the server";
  try {
    if (serverUrl) host = new URL(serverUrl).host;
  } catch {
    // keep the generic name
  }
  return (
    <View pointerEvents="none" style={[styles.host, { top: insets.top + space.xs }]}>
      <Animated.View
        entering={reduced ? FadeIn.duration(motion.duration.fast) : SlideInUp.springify().damping(motion.spring.gentle.damping)}
        exiting={reduced ? FadeOut.duration(motion.duration.fast) : SlideOutUp.duration(motion.duration.base)}
      >
        <Banner
          icon={icons.offline}
          shape="pill"
          testID="connection-banner"
          title={state === "offline" ? "You're offline · showing saved data" : `Can't reach ${host}`}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: { alignItems: "center", left: 0, position: "absolute", right: 0 },
});
