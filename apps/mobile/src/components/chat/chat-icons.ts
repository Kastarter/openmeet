import type { IconName } from "@/ui";

/** Icons only chat uses (shared ones live in `@/ui` icons). */
export const chatIcons = {
  attach: { android: "add", ios: "plus" },
  at: { android: "alternate_email", ios: "at" },
  camera: { android: "photo_camera", ios: "camera" },
  copy: { android: "content_copy", ios: "doc.on.doc" },
  delete: { android: "delete", ios: "trash" },
  document: { android: "description", ios: "doc.fill" },
  down: { android: "arrow_downward", ios: "arrow.down" },
  edit: { android: "edit", ios: "pencil" },
  emoji: { android: "add_reaction", ios: "face.smiling" },
  file: { android: "draft", ios: "doc" },
  folder: { android: "folder", ios: "folder" },
  hash: { android: "tag", ios: "number" },
  image: { android: "image", ios: "photo" },
  link: { android: "link", ios: "link" },
  lock: { android: "lock", ios: "lock.fill" },
  phone: { android: "call", ios: "phone.fill" },
  photos: { android: "photo_library", ios: "photo.on.rectangle" },
  reply: { android: "forum", ios: "bubble.left.and.text.bubble.right" },
  share: { android: "share", ios: "square.and.arrow.up" },
  compose: { android: "edit_square", ios: "square.and.pencil" },
  people: { android: "group", ios: "person.2" },
  up: { android: "arrow_upward", ios: "arrow.up" },
  video: { android: "videocam", ios: "video.fill" },
  calendar: { android: "event", ios: "calendar.badge.clock" },
} satisfies Record<string, IconName>;
