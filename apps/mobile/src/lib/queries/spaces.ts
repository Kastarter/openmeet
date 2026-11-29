import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../query/keys";
import { useApi } from "../session";

export type SpaceItemKind = "doc" | "file" | "sheet";

/** `GET /api/spaces`. */
export interface SpaceSummary {
  counts: Record<SpaceItemKind, number>;
  id: string;
  meeting: { id: string; scheduledAt: string | null; slug: string; title: string };
  updatedAt: string;
}

/** A card on a Space canvas (SpaceItemDto, narrowed). */
export interface SpaceItem {
  attachment: { contentType: string; filename: string; id: string; sizeBytes: string } | null;
  createdBy: { id: string; name: string } | null;
  id: string;
  kind: SpaceItemKind;
  title: string;
  updatedAt: string;
}

export interface SpaceBootstrap {
  items: SpaceItem[];
  meeting: { id: string; slug: string; title: string };
  role: "comment" | "edit";
}

export interface SpaceSheetView {
  cols: number;
  id: string;
  name: string;
  rows: string[][];
  truncated: boolean;
}

/** `GET /api/meetings/[id]/space/items/[itemId]/content`. */
export type SpaceItemContent =
  | { id: string; kind: "doc"; markdown: string; title: string; updatedAt: string }
  | { id: string; kind: "sheet"; sheets: SpaceSheetView[]; title: string; updatedAt: string }
  | { attachment: SpaceItem["attachment"]; fileUrl: string; id: string; kind: "file"; title: string; updatedAt: string };

const spacePath = (meetingId: string) => `/api/meetings/${encodeURIComponent(meetingId)}/space`;

export function useSpacesQuery() {
  const api = useApi();
  return useQuery({
    queryFn: ({ signal }) => api.get<{ spaces: SpaceSummary[] }>("/api/spaces", { signal }).then((response) => response.spaces),
    queryKey: queryKeys.spaces.list(),
  });
}

/** The Space's cards. The slug is the meeting link (the Space's bearer capability). */
export function useSpaceQuery(meetingId: string, slug: string) {
  const api = useApi();
  return useQuery({
    queryFn: ({ signal }) =>
      api.get<SpaceBootstrap>(`${spacePath(meetingId)}?slug=${encodeURIComponent(slug)}`, { signal }).then((response) => ({
        items: response.items,
        meeting: response.meeting,
        role: response.role,
      })),
    queryKey: queryKeys.spaces.space(meetingId),
  });
}

export function useSpaceItemQuery(meetingId: string, slug: string, itemId: string) {
  const api = useApi();
  return useQuery({
    // Doc text can be long and private; read it fresh instead of keeping it on the device.
    meta: { persist: false },
    queryFn: ({ signal }) =>
      api.get<SpaceItemContent>(`${spacePath(meetingId)}/items/${encodeURIComponent(itemId)}/content?slug=${encodeURIComponent(slug)}`, { signal }),
    queryKey: queryKeys.spaces.item(meetingId, itemId),
  });
}

export function formatBytes(value: string | number) {
  const bytes = Number(value);
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
