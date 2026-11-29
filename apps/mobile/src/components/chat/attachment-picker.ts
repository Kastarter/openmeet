import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { Alert, Linking } from "react-native";
import type { LocalUpload } from "@/lib/chat/message-cache";
import { formatBytes, isImageType, MAX_UPLOAD_BYTES } from "@/lib/chat/message-content";

export type AttachmentSource = "camera" | "file" | "library";

function extensionFor(mimeType: string) {
  const sub = mimeType.split("/")[1] ?? "bin";
  return sub === "jpeg" ? "jpg" : sub.replace(/[^a-z0-9]/gi, "").slice(0, 6) || "bin";
}

function fromImageAsset(asset: ImagePicker.ImagePickerAsset): LocalUpload {
  const mimeType = asset.mimeType ?? (asset.type === "video" ? "video/mp4" : "image/jpeg");
  const name = asset.fileName?.trim() || `${asset.type === "video" ? "video" : "photo"}-${Date.now()}.${extensionFor(mimeType)}`;
  return {
    height: asset.height || null,
    kind: isImageType(mimeType) ? "image" : "file",
    mimeType,
    name,
    size: asset.fileSize ?? null,
    uri: asset.uri,
    width: asset.width || null,
  };
}

function fromDocument(asset: DocumentPicker.DocumentPickerAsset): LocalUpload {
  const mimeType = asset.mimeType ?? "application/octet-stream";
  return { kind: isImageType(mimeType) ? "image" : "file", mimeType, name: asset.name, size: asset.size ?? null, uri: asset.uri };
}

function askForSettings(title: string, message: string) {
  Alert.alert(title, message, [
    { style: "cancel", text: "Not now" },
    { onPress: () => void Linking.openSettings(), text: "Open Settings" },
  ]);
}

/** Opens a picker and returns what the person chose (nothing when cancelled). Files over 25 MB are left out with a notice. */
export async function pickAttachments(source: AttachmentSource): Promise<LocalUpload[]> {
  let picked: LocalUpload[] = [];
  if (source === "camera") {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      askForSettings("Camera access is off", "Allow OpenMeet to use the camera in Settings to take a photo for this conversation.");
      return [];
    }
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.85 });
    if (result.canceled) return [];
    picked = result.assets.map(fromImageAsset);
  } else if (source === "library") {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsMultipleSelection: true,
      mediaTypes: ["images", "videos"],
      preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
      quality: 0.85,
      selectionLimit: 6,
    });
    if (result.canceled) return [];
    picked = result.assets.map(fromImageAsset);
  } else {
    const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, multiple: true });
    if (result.canceled) return [];
    picked = result.assets.map(fromDocument);
  }
  const tooBig = picked.filter((file) => (file.size ?? 0) > MAX_UPLOAD_BYTES);
  if (tooBig.length) {
    Alert.alert(
      tooBig.length === 1 ? "File too large" : "Some files are too large",
      `Files must be ${formatBytes(MAX_UPLOAD_BYTES)} or smaller. ${tooBig.map((file) => file.name).join(", ")} ${tooBig.length === 1 ? "wasn't" : "weren't"} added.`,
    );
  }
  return picked.filter((file) => (file.size ?? 0) <= MAX_UPLOAD_BYTES);
}
