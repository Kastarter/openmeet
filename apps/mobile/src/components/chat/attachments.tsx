import { Image } from "expo-image";
import { router } from "expo-router";
import { memo, useState } from "react";
import { ActivityIndicator, StyleSheet, View, useWindowDimensions } from "react-native";
import { describeError } from "@/lib/api";
import { downloadChatFile, previewChatFile, useAuthHeaders } from "@/lib/chat/files";
import type { CachedMessage } from "@/lib/chat/message-cache";
import { fileDetail, fileExtension, type FileMedia, type ImageMedia, type MessageMedia } from "@/lib/chat/message-content";
import { useUploadProgress } from "@/lib/chat/upload";
import { useApi } from "@/lib/session";
import { hairline, Icon, Pressable, radius, space, Text, useTheme, useToast } from "@/ui";
import { chatIcons } from "./chat-icons";

const MAX_IMAGE_HEIGHT = 300;

function fitImage(width: number | null | undefined, height: number | null | undefined, maxWidth: number) {
  const w = width && width > 0 ? width : 4;
  const h = height && height > 0 ? height : 3;
  const scale = Math.min(maxWidth / w, MAX_IMAGE_HEIGHT / h, 1.5);
  return { height: Math.max(80, Math.round(h * scale)), width: Math.max(120, Math.round(w * scale)) };
}

function useMaxMediaWidth() {
  const { width } = useWindowDimensions();
  // Row inset (gutter + avatar + gap) on the left, gutter on the right.
  return Math.min(300, width - 16 - 36 - 12 - 16);
}

export function openImageViewer(image: Pick<ImageMedia, "name" | "type" | "url">) {
  router.push({ params: { name: image.name, type: image.type, url: image.url }, pathname: "/viewer" });
}

export const MessageAttachments = memo(function MessageAttachments({ media }: { media: MessageMedia[] }) {
  if (media.length === 0) return null;
  return (
    <View style={styles.stack}>
      {media.map((item) => (item.kind === "image" ? <ImageAttachment image={item} key={item.key} /> : <FileAttachment file={item} key={item.key} />))}
    </View>
  );
});

function ImageAttachment({ image }: { image: ImageMedia }) {
  const api = useApi();
  const headers = useAuthHeaders(api);
  const { colors } = useTheme();
  const maxWidth = useMaxMediaWidth();
  const box = fitImage(image.width, image.height, maxWidth);
  return (
    <Pressable
      accessibilityHint="Opens the image full screen"
      accessibilityLabel={`Image, ${image.name}`}
      accessibilityRole="imagebutton"
      feedback="scale"
      onPress={() => openImageViewer(image)}
      style={[styles.image, box, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }]}
      testID="message-image"
    >
      {headers ? (
        <Image
          cachePolicy="none"
          contentFit="cover"
          placeholder={image.preview ? { uri: `data:image/jpeg;base64,${image.preview}` } : undefined}
          placeholderContentFit="cover"
          recyclingKey={image.key}
          source={{ headers, uri: `${api.baseUrl}${image.thumbnailUrl}` }}
          style={StyleSheet.absoluteFill}
          transition={160}
        />
      ) : null}
    </Pressable>
  );
}

function fileIcon(type: string | null | undefined, name: string) {
  const ext = fileExtension(name);
  if (type?.startsWith("image/")) return chatIcons.image;
  if (type?.startsWith("video/")) return chatIcons.video;
  if (ext === "PDF" || ext === "DOC" || ext === "DOCX" || ext === "TXT" || ext === "MD") return chatIcons.document;
  return chatIcons.file;
}

function FileAttachment({ file }: { file: FileMedia }) {
  const api = useApi();
  const toast = useToast();
  const { colors } = useTheme();
  const [progress, setProgress] = useState<number | null>(null);

  const open = async () => {
    if (progress !== null) return;
    setProgress(0);
    try {
      const local = await downloadChatFile(api, file.url, file.name, setProgress);
      await previewChatFile(local, file.type);
    } catch (error) {
      toast.show({ message: describeError(error), title: "Couldn't open the file", tone: "error" });
    } finally {
      setProgress(null);
    }
  };

  return (
    <Pressable
      accessibilityHint="Downloads and opens the file"
      accessibilityLabel={`File, ${file.name}, ${fileDetail(file.name, file.size)}`}
      feedback="scale"
      onPress={() => void open()}
      style={[styles.file, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }]}
      testID="message-file"
    >
      <FileGlyph icon={fileIcon(file.type, file.name)} />
      <View style={styles.fileText}>
        <Text numberOfLines={1} variant="subheadStrong">
          {file.name}
        </Text>
        <Text numberOfLines={1} tabular tone="secondary" variant="caption">
          {progress !== null ? `Opening… ${Math.round(progress * 100)}%` : fileDetail(file.name, file.size) || "File"}
        </Text>
      </View>
      {progress !== null ? <ActivityIndicator color={colors.textSecondary} /> : null}
    </Pressable>
  );
}

function FileGlyph({ icon }: { icon: (typeof chatIcons)[keyof typeof chatIcons] }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.glyph, { backgroundColor: colors.accentSoft }]}>
      <Icon color={colors.accentText} name={icon} size={18} />
    </View>
  );
}

/** A file still uploading (or failed): the local picture or a file card, with progress. */
export const PendingUpload = memo(function PendingUpload({ message }: { message: CachedMessage }) {
  const { colors } = useTheme();
  const maxWidth = useMaxMediaWidth();
  const upload = message.local?.upload;
  const progress = useUploadProgress(message.local?.status === "sending" ? message.local.clientId : undefined);
  if (!upload) return null;
  const failed = message.local?.status === "failed";
  const percent = Math.round(progress * 100);
  const label = failed ? "Upload failed" : `Uploading… ${percent}%`;
  const bar = (
    <View style={[styles.track, { backgroundColor: colors.separator }]}>
      <View style={[styles.fill, { backgroundColor: failed ? colors.danger : colors.accent, width: `${failed ? 100 : Math.max(4, percent)}%` }]} />
    </View>
  );
  if (upload.kind === "image") {
    const box = fitImage(upload.width, upload.height, maxWidth);
    return (
      <View accessibilityLabel={`${upload.name}. ${label}`} style={[styles.image, box, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }]}>
        <Image contentFit="cover" source={{ uri: upload.uri }} style={[StyleSheet.absoluteFill, !failed && styles.dim]} />
        <View style={styles.imageOverlay}>{bar}</View>
      </View>
    );
  }
  return (
    <View accessibilityLabel={`${upload.name}. ${label}`} style={[styles.file, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }]}>
      <FileGlyph icon={fileIcon(upload.mimeType, upload.name)} />
      <View style={styles.fileText}>
        <Text numberOfLines={1} variant="subheadStrong">
          {upload.name}
        </Text>
        <Text tabular tone={failed ? "danger" : "secondary"} variant="caption">
          {failed ? label : `${label}${upload.size ? ` · ${fileDetail("", upload.size)}` : ""}`}
        </Text>
        {failed ? null : bar}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  dim: { opacity: 0.7 },
  file: {
    alignItems: "center",
    alignSelf: "flex-start",
    borderCurve: "continuous",
    borderRadius: radius.md,
    borderWidth: hairline,
    flexDirection: "row",
    gap: space.md - 2,
    maxWidth: 300,
    minWidth: 220,
    paddingHorizontal: space.md - 2,
    paddingVertical: space.sm + 2,
  },
  fileText: { flex: 1, gap: 2 },
  fill: { borderRadius: 2, height: 4 },
  glyph: { alignItems: "center", borderCurve: "continuous", borderRadius: radius.sm, height: 36, justifyContent: "center", width: 36 },
  image: { borderCurve: "continuous", borderRadius: radius.md, borderWidth: hairline, overflow: "hidden" },
  imageOverlay: { bottom: space.sm, left: space.sm, position: "absolute", right: space.sm },
  stack: { gap: space.xs + 2 },
  track: { borderRadius: 2, height: 4, marginTop: space.xs, overflow: "hidden" },
});
