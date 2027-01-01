import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CALL } from "@/components/call/theme";
import { chatIcons } from "@/components/chat/chat-icons";
import { describeError } from "@/lib/api";
import { downloadChatFile, shareChatFile, useAuthHeaders } from "@/lib/chat/files";
import { proxyFileId } from "@/lib/chat/message-content";
import { useApi } from "@/lib/session";
import { serverUrl } from "@/lib/urls";
import { Icon, icons, Pressable, space, Text, useToast } from "@/ui";

/** The image viewer is always dark, like calls. */
const VIEWER = { background: CALL.background, control: CALL.control, text: CALL.text };

/** Full-screen image: pinch to zoom, share, close. Always dark. */
export default function ImageViewerScreen() {
  const { name, type, url } = useLocalSearchParams<{ name?: string; type?: string; url: string }>();
  const api = useApi();
  const headers = useAuthHeaders(api);
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { height, width } = useWindowDimensions();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [sharing, setSharing] = useState(false);
  const source = url && proxyFileId(url) ? serverUrl(api.baseUrl, url) : null;
  const valid = Boolean(source);

  const close = () => (router.canGoBack() ? router.back() : router.replace("/chat"));

  const share = async () => {
    if (!url || sharing) return;
    setSharing(true);
    try {
      const file = await downloadChatFile(api, url, name || "image");
      await shareChatFile(file, type);
    } catch (error) {
      toast.show({ message: describeError(error), title: "Couldn't share the image", tone: "error" });
    } finally {
      setSharing(false);
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: VIEWER.background }]}>
      <StatusBar style="light" />
        <ScrollView
          bouncesZoom
          centerContent
          contentContainerStyle={styles.center}
          maximumZoomScale={4}
          minimumZoomScale={1}
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
        >
          {valid && headers ? (
            <Image
              cachePolicy="none"
              accessibilityLabel={name ? `Image, ${name}` : "Image"}
              contentFit="contain"
              onError={() => {
                setLoading(false);
                setFailed(true);
              }}
              onLoad={() => setLoading(false)}
              source={{ headers, uri: source ?? undefined }}
              style={{ height, width }}
              testID="viewer-image"
            />
          ) : null}
        </ScrollView>
      {loading && !failed && valid ? <ActivityIndicator color={VIEWER.text} style={StyleSheet.absoluteFill} /> : null}
      {failed || !valid ? (
        <View style={[StyleSheet.absoluteFill, styles.center]}>
          <Text color={VIEWER.text} variant="headline">
            Couldn't load the image
          </Text>
        </View>
      ) : null}
      <View style={[styles.bar, { paddingTop: insets.top + space.sm }]}>
        <Pressable accessibilityLabel="Close" feedback="scale" hitSlop={8} onPress={close} style={[styles.control, { backgroundColor: VIEWER.control }]} testID="viewer-close">
          <Icon color={VIEWER.text} name={icons.close} size={16} weight="semibold" />
        </Pressable>
        <Text color={VIEWER.text} numberOfLines={1} style={styles.title} variant="subheadStrong">
          {name ?? ""}
        </Text>
        <Pressable
          accessibilityLabel="Share image"
          disabled={!valid || sharing}
          feedback="scale"
          hitSlop={8}
          onPress={() => void share()}
          style={[styles.control, { backgroundColor: VIEWER.control }]}
          testID="viewer-share"
        >
          {sharing ? <ActivityIndicator color={VIEWER.text} size="small" /> : <Icon color={VIEWER.text} name={chatIcons.share} size={16} weight="semibold" />}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { alignItems: "center", flexDirection: "row", gap: space.md, left: 0, paddingHorizontal: space.lg, position: "absolute", right: 0, top: 0 },
  center: { alignItems: "center", flexGrow: 1, justifyContent: "center" },
  control: { alignItems: "center", borderRadius: 18, height: 36, justifyContent: "center", width: 36 },
  screen: { flex: 1 },
  title: { flex: 1, textAlign: "center" },
});
