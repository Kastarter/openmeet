import type { SpaceItemKindName, SpaceRole } from "./shared";

/** Wire types of the Space API, shared by routes and the browser. */

export interface SpaceItemDto {
  attachment: { contentType: string; filename: string; id: string; sizeBytes: string } | null;
  createdAt: string;
  createdBy: { id: string; name: string } | null;
  /** Yjs document for doc and sheet cards; null for file cards. */
  docName: string | null;
  h: number;
  id: string;
  kind: SpaceItemKindName;
  title: string;
  updatedAt: string;
  w: number;
  x: number;
  y: number;
  z: number;
}

export interface AttachableFileDto {
  contentType: string;
  createdAt: string;
  filename: string;
  id: string;
  kind: SpaceItemKindName;
  sizeBytes: string;
}

export interface SpaceMeDto {
  color: string;
  guest: boolean;
  id: string;
  image: string | null;
  name: string;
}

export interface SpaceBootstrapDto {
  collab: { docName: string; token: string; url: string };
  items: SpaceItemDto[];
  me: SpaceMeDto;
  meeting: { id: string; organizerId: string; slug: string; title: string };
  role: SpaceRole;
  space: { id: string };
}
