"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { Badge, Button, DropdownMenu, EmptyState, FileTypeIcon, Tooltip, toast } from "@openmeet/ui";
import {
  ArrowLeft,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  Maximize,
  Minus,
  Plus,
  Redo2,
  Sparkles,
  Undo2,
  Upload,
  WifiOff,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as Y from "yjs";

import { BrandSymbol } from "@/components/brand-logo";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { useActiveCall } from "@/components/call-session-provider";
import { useCompactDock } from "@/components/meeting/meeting-dock";
import { CallDock } from "@/components/meeting/mini-call";
import {
  CANVAS_CLIPBOARD_PREFIX,
  type CanvasElement,
  duplicateElements,
  type ElementColor,
  newElementId,
  sanitizeElement,
} from "@/lib/spaces/canvas-elements";
import { parseSpaceSignal, sanitizeRect, type SpaceRole } from "@/lib/spaces/shared";
import type { AttachableFileDto, SpaceBootstrapDto, SpaceItemDto } from "@/lib/spaces/types";

import { spaceApiUrl, spaceFetch, spaceFileUrl, type SpaceApiTarget } from "./api";
import {
  type CanvasPresence,
  type PresenceUser,
  SpaceCollabClient,
  SpaceCollabContext,
  useAwarenessStates,
  useConnectionStatus,
  useYjsVersion,
} from "./collab";
import { CanvasToolbar, TOOL_KEYS, type ToolState } from "./canvas-toolbar";
import { SpacePeopleProvider } from "./comments";
import { downloadExport, saveVersion } from "./export-menu";
import { SelectionToolbar } from "./selection-toolbar";
import { type SpaceAiContext, SpaceAiBox, type SpaceAiHandle } from "./space-ai";
import { VersionHistoryDialog } from "./version-history";
import { PresenceBar } from "./presence";
import { type CanvasHandle, type CanvasOps, type CanvasView, type CardLayout, SpaceCanvas } from "./space-canvas";
import type { CardMenuAction } from "./space-card";
import { CardBody } from "./card-body";
import { SpaceFocus } from "./space-focus";

interface SpaceShellProps {
  initialItemId: string | null;
  initialThreadId: string | null;
  meetingId: string;
  meetingTitle: string;
  slug: string;
}


/**
 * Scrolls a card's own scroller so a suggestion is in view. Only the card's
 * scroller moves: scrollIntoView could shift the clipped canvas around it.
 * Live card bodies mount a frame or two after centring, so it retries briefly.
 */
function revealSuggestion(itemId: string, suggestionId: string, attempt = 0) {
  const card = document.querySelector<HTMLElement>(`[data-item-id="${CSS.escape(itemId)}"]`);
  const target = card?.querySelector<HTMLElement>(`[data-suggestion-id="${CSS.escape(suggestionId)}"]`);
  if (!card || !target) {
    if (attempt < 20) window.setTimeout(() => revealSuggestion(itemId, suggestionId, attempt + 1), 100);
    return;
  }
  let scroller: HTMLElement | null = target.parentElement;
  while (scroller && scroller !== card) {
    const overflow = getComputedStyle(scroller).overflowY;
    if ((overflow === "auto" || overflow === "scroll") && scroller.scrollHeight > scroller.clientHeight) break;
    scroller = scroller.parentElement;
  }
  if (!scroller || scroller === card) return;
  const offset =
    target.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
  // Card content is scaled with the canvas; convert screen pixels to the card's own.
  const scale = scroller.getBoundingClientRect().height / scroller.offsetHeight || 1;
  scroller.scrollTo({ behavior: "smooth", top: scroller.scrollTop + offset / scale - scroller.clientHeight / 3 });
}

export function SpaceShell(props: SpaceShellProps) {
  return <SpaceLoader key={props.meetingId} {...props} />;
}

function SpaceLoader(props: SpaceShellProps) {
  const router = useRouter();
  const target = useMemo(() => ({ meetingId: props.meetingId, slug: props.slug }), [props.meetingId, props.slug]);
  const [bootstrap, setBootstrap] = useState<SpaceBootstrapDto | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    spaceFetch<SpaceBootstrapDto>(target, "", { signal })
      .then((body) => {
        if (!signal.aborted) setBootstrap(body);
      })
      .catch((error: unknown) => {
        if (!signal.aborted) setFailed(error instanceof Error ? error.message : "The Space could not be opened.");
      });
    return () => controller.abort();
  }, [target]);

  if (failed) {
    return (
      <div className="flex h-dvh items-center justify-center bg-background p-6">
        <EmptyState
          description={failed}
          primaryAction={{ label: "Back to meeting", onClick: () => router.push(`/m/${encodeURIComponent(props.slug)}`) }}
          title="Space unavailable"
        />
      </div>
    );
  }
  if (!bootstrap) {
    return (
      <div className="flex h-dvh flex-col bg-background">
        <SpaceTopBarSkeleton title={props.meetingTitle} />
        <div className="flex-1 bg-surface-1 dark:bg-background" />
      </div>
    );
  }
  return <SpaceWorkspace {...props} bootstrap={bootstrap} target={target} />;
}

function SpaceTopBarSkeleton({ title }: { title: string }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-dialog px-3 sm:px-4">
      <BrandSymbol className="size-6 shrink-0" />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground">Opening Space…</p>
      </div>
    </header>
  );
}

function useCollabClient(bootstrap: SpaceBootstrapDto, target: SpaceApiTarget, onRoleChange: (role: SpaceRole) => void) {
  const [client, setClient] = useState<SpaceCollabClient | null>(null);
  const roleRef = useRef(onRoleChange);
  useEffect(() => {
    roleRef.current = onRoleChange;
  });
  useEffect(() => {
    const next = new SpaceCollabClient({
      canvasDocName: bootstrap.collab.docName,
      initialToken: bootstrap.collab.token,
      onRoleChange: (role) => roleRef.current(role),
      tokenUrl: spaceApiUrl(target, "/token"),
      url: bootstrap.collab.url,
    });
    setClient(next);
    if (process.env.NODE_ENV !== "production") {
      (window as unknown as { __openMeetSpace?: SpaceCollabClient }).__openMeetSpace = next;
    }
    return () => {
      next.destroy();
      setClient(null);
    };
  }, [bootstrap.collab.docName, bootstrap.collab.token, bootstrap.collab.url, target]);
  return client;
}

function SpaceWorkspace(props: SpaceShellProps & { bootstrap: SpaceBootstrapDto; target: SpaceApiTarget }) {
  const [role, setRole] = useState<SpaceRole>(props.bootstrap.role);
  const client = useCollabClient(props.bootstrap, props.target, setRole);
  if (!client) {
    return (
      <div className="flex h-dvh flex-col bg-background">
        <SpaceTopBarSkeleton title={props.meetingTitle} />
        <div className="flex-1 bg-surface-1 dark:bg-background" />
      </div>
    );
  }
  return (
    <SpaceCollabContext.Provider value={client}>
      <SpacePeopleProvider target={props.target}>
        <SpaceWorkspaceInner {...props} client={client} role={role} />
      </SpacePeopleProvider>
    </SpaceCollabContext.Provider>
  );
}

function readLayouts(map: Y.Map<unknown>, items: SpaceItemDto[]) {
  const layouts = new Map<string, CardLayout>();
  for (const item of items) {
    const stored = sanitizeRect(map.get(item.id));
    layouts.set(item.id, stored ?? { h: item.h, w: item.w, x: item.x, y: item.y, z: item.z });
  }
  return layouts;
}

function readElements(map: Y.Map<unknown>) {
  const elements: CanvasElement[] = [];
  map.forEach((value, id) => {
    const element = sanitizeElement(id, value);
    if (element) elements.push(element);
  });
  return elements.sort((left, right) => left.z - right.z);
}

function presenceUsers(states: Map<number, CanvasPresence>, selfId: string) {
  const byUser = new Map<string, { clientId: number; state: CanvasPresence; user: PresenceUser }>();
  states.forEach((state, clientId) => {
    const user = state.user;
    if (!user || user.id === selfId) return;
    const existing = byUser.get(user.id);
    // Prefer the tab that has something open or a cursor on the canvas.
    if (!existing || (!existing.state.cursor && state.cursor) || (!existing.state.openItemId && state.openItemId)) {
      byUser.set(user.id, { clientId, state, user });
    }
  });
  return byUser;
}

function SpaceWorkspaceInner({
  bootstrap,
  client,
  initialItemId,
  initialThreadId,
  meetingTitle,
  role,
  slug,
  target,
}: SpaceShellProps & { bootstrap: SpaceBootstrapDto; client: SpaceCollabClient; role: SpaceRole; target: SpaceApiTarget }) {
  const canEdit = role === "edit";
  const me: PresenceUser = useMemo(
    () => ({ color: bootstrap.me.color, id: bootstrap.me.id, name: bootstrap.me.name, role }),
    [bootstrap.me, role],
  );
  const [items, setItems] = useState<SpaceItemDto[]>(bootstrap.items);
  const [attachable, setAttachable] = useState<AttachableFileDto[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const selectedId = selectedIds.size === 1 ? [...selectedIds][0] : null;
  const setSelectedId = useCallback((id: string | null) => setSelectedIds(id ? new Set([id]) : new Set()), []);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tool, setToolState] = useState<ToolState>({ color: "blue", connector: "arrow", shape: "rect", stickyColor: "yellow", tool: "select" });
  const setTool = useCallback((next: Partial<ToolState>) => setToolState((current) => ({ ...current, ...next })), []);
  /** The card shown full screen ("Open full screen" in its menu). */
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  /** The card someone double-clicked into: its content takes the pointer. */
  const [enteredId, setEnteredId] = useState<string | null>(null);
  /** Card (and comment) opened from a link, centred and flashed once. */
  const [linkFocus, setLinkFocus] = useState<{ itemId: string; threadId: string | null } | null>(
    initialItemId ? { itemId: initialItemId, threadId: initialThreadId } : null,
  );
  const [flashId, setFlashId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [historyId, setHistoryId] = useState<string | null>(null);
  const [followingId, setFollowingId] = useState<string | null>(null);
  const [commentsVersion, setCommentsVersion] = useState(0);
  const [commentCounts, setCommentCounts] = useState<Record<string, number>>({});
  const [uploading, setUploading] = useState(0);
  const canvasRef = useRef<CanvasHandle>(null);
  const bottomChromeRef = useRef<HTMLDivElement>(null);
  const [bottomInset, setBottomInset] = useState(0);
  useLayoutEffect(() => {
    const element = bottomChromeRef.current;
    if (!element) return;
    const root = document.documentElement;
    const update = () => {
      setBottomInset(element.offsetHeight + 16);
      // Toasts float above the AI box and tool bar (canvas.css).
      root.style.setProperty("--space-toast-bottom", `${element.offsetHeight + 28}px`);
    };
    update();
    root.dataset.spaceCanvas = "";
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => {
      observer.disconnect();
      delete root.dataset.spaceCanvas;
      root.style.removeProperty("--space-toast-bottom");
    };
  }, []);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirm, confirmElement] = useConfirmDialog();
  const status = useConnectionStatus(client);
  const activeCall = useActiveCall();
  const phoneLayout = useCompactDock();

  const layoutMap = useMemo(() => client.canvasDoc.getMap<unknown>("layout"), [client]);
  const layoutVersion = useYjsVersion(layoutMap);
  const layouts = useMemo(
    () => readLayouts(layoutMap, items),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [layoutMap, items, layoutVersion],
  );
  const layoutsRef = useRef(layouts);
  useEffect(() => {
    layoutsRef.current = layouts;
  });

  const elementsMap = useMemo(() => client.canvasDoc.getMap<unknown>("elements"), [client]);
  const elementsVersion = useYjsVersion(elementsMap);
  const elements = useMemo(
    () => readElements(elementsMap),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [elementsMap, elementsVersion],
  );
  // Renders lag Yjs by a frame (useYjsVersion batches per animation frame), so
  // actions read the map itself: a Delete right after a paste sees the copies.
  const elementsRef = useMemo(
    () => ({
      get current() {
        return readElements(elementsMap);
      },
    }),
    [elementsMap],
  );

  // Undo and redo are per person: only this tab's own changes are tracked.
  // Created in an effect (not a memo): a destroyed manager stops tracking, and
  // React may run effect cleanups more than once in development.
  const undoManagerRef = useRef<Y.UndoManager | null>(null);
  const [undoState, setUndoState] = useState({ redo: false, undo: false });
  useEffect(() => {
    const manager = new Y.UndoManager([layoutMap, elementsMap], { captureTimeout: 400 });
    undoManagerRef.current = manager;
    const update = () => setUndoState({ redo: manager.canRedo(), undo: manager.canUndo() });
    manager.on("stack-item-added", update);
    manager.on("stack-item-popped", update);
    manager.on("stack-cleared", update);
    const debug = window as unknown as { __openMeetSpaceUndo?: Y.UndoManager };
    if (process.env.NODE_ENV !== "production") debug.__openMeetSpaceUndo = manager;
    return () => {
      if (debug.__openMeetSpaceUndo === manager) delete debug.__openMeetSpaceUndo;
      undoManagerRef.current = null;
      manager.destroy();
    };
  }, [elementsMap, layoutMap]);

  const [aiActivity, setAiActivity] = useState<{ itemId: string | null; label: string } | null>(null);
  const refreshController = useRef<AbortController | null>(null);
  const refreshItems = useCallback(() => {
    refreshController.current?.abort();
    const controller = new AbortController();
    refreshController.current = controller;
    const { signal } = controller;
    return spaceFetch<{ attachable: AttachableFileDto[]; items: SpaceItemDto[] }>(target, "/items", { signal })
      .then((body) => {
        if (signal.aborted) return;
        setItems(body.items);
        setAttachable(body.attachable);
      })
      .catch(() => {
        // Keep what we have. The next signal or focus retries.
      });
  }, [target]);

  // Changes stored in Postgres (cards, comments) arrive as stateless signals.
  useEffect(() => {
    const handle = ({ payload }: { payload: string }) => {
      const signal = parseSpaceSignal(payload);
      if (!signal) return;
      if (signal.t === "items") void refreshItems();
      if (signal.t === "comments") setCommentsVersion((value) => value + 1);
      if (signal.t === "ai") setAiActivity(signal.state === "working" ? { itemId: signal.itemId, label: signal.label } : null);
      if (signal.t === "summon" && signal.by !== bootstrap.me.id) {
        toast(`${signal.name || "Someone"} wants everyone to follow along`, {
          action: { label: "Follow", onClick: () => setFollowingId(signal.by) },
          duration: 12_000,
          id: `space-summon-${signal.by}`,
        });
      }
    };
    client.canvas.on("stateless", handle);
    return () => {
      client.canvas.off("stateless", handle);
    };
  }, [bootstrap.me.id, client, refreshItems]);

  useEffect(() => {
    let cancelled = false;
    spaceFetch<{ counts: Record<string, number> }>(target, "/threads", { params: { counts: "1" } })
      .then((body) => {
        if (!cancelled) setCommentCounts(body.counts);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [commentsVersion, target]);

  useEffect(() => {
    void refreshItems();
    const onFocus = () => void refreshItems();
    window.addEventListener("focus", onFocus);
    return () => {
      refreshController.current?.abort();
      window.removeEventListener("focus", onFocus);
    };
  }, [refreshItems]);

  useEffect(() => {
    if (status === "connected") void refreshItems();
  }, [refreshItems, status]);

  // ---- Presence ----------------------------------------------------------
  const awarenessStates = useAwarenessStates<CanvasPresence>(client.canvas);
  const others = useMemo(() => presenceUsers(awarenessStates, bootstrap.me.id), [awarenessStates, bootstrap.me.id]);
  const otherUsers = useMemo(() => [...others.values()].map((entry) => entry.user), [others]);
  // OpenMeet AI shows as one more cursor, moving over the card it works on.
  const [aiTick, setAiTick] = useState(0);
  useEffect(() => {
    if (!aiActivity) return;
    const timer = setInterval(() => setAiTick((value) => value + 1), 700);
    return () => clearInterval(timer);
  }, [aiActivity]);
  const remoteCursors = useMemo(() => {
    const cursors = [...awarenessStates.entries()]
      .filter(([, state]) => state.user && state.user.id !== bootstrap.me.id && state.cursor && !state.fullscreen)
      .map(([clientId, state]) => ({
        clientId,
        color: state.user!.color,
        name: state.user!.name,
        x: state.cursor!.x,
        y: state.cursor!.y,
      }));
    const layout = aiActivity?.itemId ? layouts.get(aiActivity.itemId) : undefined;
    if (aiActivity && layout) {
      const angle = aiTick * 1.7;
      cursors.push({
        clientId: -1,
        color: "#6E56CF",
        name: "OpenMeet AI",
        x: Math.round(layout.x + layout.w * (0.55 + 0.25 * Math.cos(angle))),
        y: Math.round(layout.y + 60 + (layout.h - 100) * (0.35 + 0.2 * Math.sin(angle * 1.3))),
      });
    }
    return cursors;
  }, [aiActivity, aiTick, awarenessStates, bootstrap.me.id, layouts]);
  const openers = useMemo(() => {
    const map = new Map<string, PresenceUser[]>();
    for (const entry of others.values()) {
      const id = entry.state.openItemId;
      if (!id) continue;
      map.set(id, [...(map.get(id) ?? []), entry.user]);
    }
    return map;
  }, [others]);

  useEffect(() => {
    client.canvas.setAwarenessField("openItemId", openItemId ?? enteredId);
    client.canvas.setAwarenessField("fullscreen", Boolean(openItemId));
  }, [client, enteredId, openItemId]);

  const setCursor = useCallback(
    (point: { x: number; y: number } | null) => {
      client.canvas.setAwarenessField("cursor", point ? { x: Math.round(point.x), y: Math.round(point.y) } : null);
    },
    [client],
  );

  const viewTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleViewChange = useCallback(
    (view: CanvasView, size: { h: number; w: number }) => {
      if (viewTimerRef.current) return;
      viewTimerRef.current = setTimeout(() => {
        viewTimerRef.current = null;
        const current = canvasRef.current?.getView() ?? view;
        const box = canvasRef.current?.getSize() ?? size;
        client.canvas.setAwarenessField("viewport", {
          h: Math.round(box.h / current.zoom),
          w: Math.round(box.w / current.zoom),
          x: Math.round(-current.x / current.zoom),
          y: Math.round(-current.y / current.zoom),
          zoom: Number(current.zoom.toFixed(3)),
        });
      }, 120);
    },
    [client],
  );

  // ---- Follow ------------------------------------------------------------
  const followed = followingId ? others.get(followingId) : undefined;
  useEffect(() => {
    if (!followingId || followed) return;
    // A reconnect can briefly withdraw a user's presence before it returns.
    const timer = window.setTimeout(() => {
      toast("They left the Space", { id: "space-follow-ended" });
      setFollowingId(null);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [followed, followingId]);
  const followedViewport = followed?.state.viewport ?? null;
  useEffect(() => {
    if (!followingId || !followedViewport) return;
    const size = canvasRef.current?.getSize();
    if (!size || !size.w) return;
    const zoom = Math.min(size.w / followedViewport.w, size.h / followedViewport.h);
    canvasRef.current?.setView(
      {
        x: size.w / 2 - (followedViewport.x + followedViewport.w / 2) * zoom,
        y: size.h / 2 - (followedViewport.y + followedViewport.h / 2) * zoom,
        zoom,
      },
      { animate: true },
    );
  }, [followingId, followedViewport]);

  const stopFollowing = useCallback(() => {
    setFollowingId((current) => (current ? null : current));
  }, []);

  const summon = useCallback(() => {
    client.canvas.sendStateless(JSON.stringify({ itemId: openItemId, t: "summon" }));
    toast.success("Asked everyone to follow you");
  }, [client, openItemId]);

  // Arriving from the call's "Space" button with ?summon=1 asks everyone along.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("summon") !== "1" || status !== "connected") return;
    params.delete("summon");
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
    client.canvas.sendStateless(JSON.stringify({ itemId: openItemId, t: "summon" }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  // ---- URL: ?item=<id> (and &thread=) centres that card and flashes it ----
  useEffect(() => {
    if (!linkFocus) return;
    const layout = layouts.get(linkFocus.itemId);
    if (!layout) {
      // The card may arrive with the next item refresh; give up after a while.
      const timer = setTimeout(() => setLinkFocus(null), 8000);
      return () => clearTimeout(timer);
    }
    if (!client.canvas.isSynced && status !== "connected") return;
    const frame = requestAnimationFrame(() => {
      canvasRef.current?.centerOn(layout, { animate: true, maxZoom: 1 });
      setSelectedIds(new Set([linkFocus.itemId]));
      setFlashId(linkFocus.itemId);
      if (linkFocus.threadId) {
        // The card's comments open that thread once they load.
        window.setTimeout(() => {
          window.dispatchEvent(new CustomEvent("space:open-thread", { detail: { itemId: linkFocus.itemId, threadId: linkFocus.threadId } }));
        }, 500);
      }
      setLinkFocus(null);
      const url = new URL(window.location.href);
      url.searchParams.delete("item");
      url.searchParams.delete("thread");
      window.history.replaceState(null, "", `${url.pathname}${url.search}`);
    });
    return () => cancelAnimationFrame(frame);
  }, [client, layouts, linkFocus, status]);
  useEffect(() => {
    if (!flashId) return;
    const timer = setTimeout(() => setFlashId(null), 3400);
    return () => clearTimeout(timer);
  }, [flashId]);

  // ---- Layout writes -----------------------------------------------------
  const writeLayout = useCallback(
    (id: string, layout: CardLayout) => {
      if (!canEdit) return;
      layoutMap.set(id, { h: layout.h, w: layout.w, x: layout.x, y: layout.y, z: layout.z });
    },
    [canEdit, layoutMap],
  );
  const ops: CanvasOps = useMemo(
    () => ({
      deleteElements: (ids) => {
        if (!canEdit) return;
        client.canvasDoc.transact(() => ids.forEach((id) => elementsMap.delete(id)));
      },
      setElement: (element) => {
        if (!canEdit) return;
        const { id, ...rest } = element;
        elementsMap.set(id, rest);
      },
      checkpoint: () => undoManagerRef.current?.stopCapturing(),
      setLayout: writeLayout,
      transact: (fn) => client.canvasDoc.transact(fn),
      step: (fn) => {
        // Its own undo step: a recolour and a duplicate a moment later undo separately.
        undoManagerRef.current?.stopCapturing();
        client.canvasDoc.transact(fn);
        undoManagerRef.current?.stopCapturing();
      },
    }),
    [canEdit, client, elementsMap, writeLayout],
  );

  const topZ = useCallback(() => {
    let value = 0;
    layoutsRef.current.forEach((layout) => {
      value = Math.max(value, layout.z);
    });
    for (const element of elementsRef.current) value = Math.max(value, element.z);
    return value;
  }, [elementsRef]);

  // First paint: frame every card.
  const fittedRef = useRef(false);
  useEffect(() => {
    if (fittedRef.current) return;
    if (linkFocus) {
      fittedRef.current = true;
      return;
    }
    if (client.canvas.isSynced || status === "connected") {
      fittedRef.current = true;
      requestAnimationFrame(() => canvasRef.current?.fitAll());
    }
  }, [client, linkFocus, status, layouts]);

  // ---- Actions -------------------------------------------------------------
  /** Full screen. */
  const openItem = useCallback(
    (id: string | null) => {
      stopFollowing();
      setOpenItemId(id);
      if (id) setSelectedId(id);
    },
    [setSelectedId, stopFollowing],
  );
  const enterItem = useCallback(
    (id: string | null) => {
      setEnteredId(id);
      if (id) setSelectedId(id);
    },
    [setSelectedId],
  );

  const createNative = useCallback(
    async (kind: "doc" | "sheet") => {
      try {
        const center = canvasRef.current?.viewCenterWorld();
        const body = await spaceFetch<{ item: SpaceItemDto }>(target, "/items", {
          json: { at: center ? { x: Math.round(center.x - 160), y: Math.round(center.y - 160) } : undefined, kind },
          method: "POST",
        });
        setItems((current) => [...current.filter((item) => item.id !== body.item.id), body.item]);
        openItem(body.item.id);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not create it.");
      }
    },
    [openItem, target],
  );

  const addAttachment = useCallback(
    async (attachmentId: string) => {
      try {
        const center = canvasRef.current?.viewCenterWorld();
        const body = await spaceFetch<{ item: SpaceItemDto }>(target, "/items", {
          json: { at: center ? { x: Math.round(center.x - 150), y: Math.round(center.y - 200) } : undefined, attachmentId },
          method: "POST",
        });
        setItems((current) => [...current.filter((item) => item.id !== body.item.id), body.item]);
        setAttachable((current) => current.filter((file) => file.id !== attachmentId));
        setSelectedId(body.item.id);
        const layout = layoutsRef.current.get(body.item.id) ?? body.item;
        canvasRef.current?.centerOn(layout, { animate: true, maxZoom: 1 });
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not add the file.");
      }
    },
    [setSelectedId, target],
  );

  const uploadFiles = useCallback(
    async (files: File[], at?: { x: number; y: number }) => {
      // Dropped files land where they were dropped; picked files take the next free grid slots.
      for (const file of files.slice(0, 10)) {
        setUploading((value) => value + 1);
        try {
          const form = new FormData();
          form.set("file", file);
          if (at) {
            form.set("x", String(Math.round(at.x - 150)));
            form.set("y", String(Math.round(at.y - 200)));
          }
          const response = await workspaceFetch(spaceApiUrl(target, "/files"), { body: form, credentials: "same-origin", method: "POST" });
          const body = (await response.json().catch(() => ({}))) as { error?: string; item?: SpaceItemDto };
          if (!response.ok || !body.item) throw new Error(body.error ?? "Upload failed.");
          const item = body.item;
          setItems((current) => [...current.filter((entry) => entry.id !== item.id), item]);
          setSelectedId(item.id);
          window.dispatchEvent(new CustomEvent("openmeet:meeting-attachment-added"));
        } catch (error) {
          toast.error(`${file.name}: ${error instanceof Error ? error.message : "Upload failed."}`);
        } finally {
          setUploading((value) => value - 1);
        }
      }
    },
    [setSelectedId, target],
  );

  const removeItem = useCallback(
    async (id: string) => {
      const item = items.find((entry) => entry.id === id);
      if (!item) return;
      const confirmed = await confirm({
        confirmLabel: "Remove",
        description:
          item.kind === "file"
            ? "The file stays in the meeting's Files."
            : item.attachment
              ? "Edits made here and comments are removed. The original file stays in the meeting's Files."
              : "This deletes the content and its comments for everyone.",
        destructive: true,
        title: `Remove “${item.title}” from the Space?`,
      });
      if (!confirmed) return;
      try {
        await spaceFetch(target, `/items/${encodeURIComponent(id)}`, { method: "DELETE" });
        setItems((current) => current.filter((entry) => entry.id !== id));
        layoutMap.delete(id);
        if (openItemId === id) setOpenItemId(null);
        if (enteredId === id) setEnteredId(null);
        if (selectedId === id) setSelectedId(null);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not remove it.");
      }
    },
    [confirm, enteredId, items, layoutMap, openItemId, selectedId, setSelectedId, target],
  );

  /** Deletes the selection: canvas elements at once, files after one confirm. */
  const removeSelection = useCallback(
    async (ids: Set<string>) => {
      if (!canEdit) return;
      const elementIds = elementsRef.current.filter((element) => ids.has(element.id)).map((element) => element.id);
      const cards = items.filter((item) => ids.has(item.id));
      if (elementIds.length) ops.step(() => ops.deleteElements(elementIds));
      setSelectedIds(new Set());
      if (cards.length === 1) {
        await removeItem(cards[0].id);
      } else if (cards.length > 1) {
        const confirmed = await confirm({
          confirmLabel: "Remove",
          description: "Files stay in the meeting's Files. Docs and sheets made here are deleted for everyone.",
          destructive: true,
          title: `Remove ${cards.length} files from the Space?`,
        });
        if (!confirmed) return;
        for (const card of cards) {
          try {
            await spaceFetch(target, `/items/${encodeURIComponent(card.id)}`, { method: "DELETE" });
            layoutMap.delete(card.id);
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not remove it.");
          }
        }
        setItems((current) => current.filter((entry) => !cards.some((card) => card.id === entry.id)));
      }
    },
    [canEdit, confirm, elementsRef, items, layoutMap, ops, removeItem, target],
  );

  // ---- Clipboard: canvas elements copy as JSON, plain text pastes as a text box.
  // Layout effects (here and for the keyboard) so the listeners see the state
  // of the last commit: a key pressed right after Escape ends editing must not
  // reach a handler that still thinks a sticky is being edited.
  useLayoutEffect(() => {
    const editable = (element: EventTarget | null) =>
      element instanceof HTMLElement && (element.isContentEditable || ["INPUT", "TEXTAREA"].includes(element.tagName) || Boolean(element.closest("[data-card-body]")));
    const copySelection = (event: ClipboardEvent) => {
      const chosen = elementsRef.current.filter((element) => selectedIds.has(element.id));
      if (!chosen.length) return false;
      event.clipboardData?.setData("text/plain", CANVAS_CLIPBOARD_PREFIX + JSON.stringify(chosen));
      event.preventDefault();
      return true;
    };
    const onCopy = (event: ClipboardEvent) => {
      if (editable(event.target) || editingId) return;
      copySelection(event);
    };
    const onCut = (event: ClipboardEvent) => {
      if (editable(event.target) || editingId || !canEdit) return;
      if (copySelection(event)) ops.step(() => ops.deleteElements([...selectedIds]));
    };
    let pasteCount = 0;
    const onPaste = (event: ClipboardEvent) => {
      if (editable(event.target) || editingId || !canEdit) return;
      const text = event.clipboardData?.getData("text/plain") ?? "";
      if (!text) return;
      event.preventDefault();
      if (text.startsWith(CANVAS_CLIPBOARD_PREFIX)) {
        let parsed: unknown;
        try {
          parsed = JSON.parse(text.slice(CANVAS_CLIPBOARD_PREFIX.length));
        } catch {
          return;
        }
        if (!Array.isArray(parsed)) return;
        const source = parsed
          .slice(0, 500)
          .map((value) => (value && typeof value === "object" ? sanitizeElement(String((value as { id?: unknown }).id ?? ""), value) : null))
          .filter((value): value is CanvasElement => value !== null);
        pasteCount += 1;
        const offset = 24 * pasteCount;
        const copies = duplicateElements(source, { x: offset, y: offset }, topZ());
        ops.step(() => copies.forEach((element) => ops.setElement(element)));
        setSelectedIds(new Set(copies.map((element) => element.id)));
        return;
      }
      const center = canvasRef.current?.viewCenterWorld() ?? { x: 0, y: 0 };
      const id = newElementId();
      ops.step(() =>
        ops.setElement({ color: "gray", createdBy: bootstrap.me.id, fontSize: 20, h: 30, id, text: text.slice(0, 4000), type: "text", w: 320, x: Math.round(center.x - 160), y: Math.round(center.y), z: topZ() + 1 }),
      );
      setSelectedIds(new Set([id]));
    };
    window.addEventListener("copy", onCopy);
    window.addEventListener("cut", onCut);
    window.addEventListener("paste", onPaste);
    return () => {
      window.removeEventListener("copy", onCopy);
      window.removeEventListener("cut", onCut);
      window.removeEventListener("paste", onPaste);
    };
  }, [bootstrap.me.id, canEdit, editingId, elementsRef, ops, selectedIds, topZ]);

  const recolorSelection = useCallback(
    (color: ElementColor) => {
      const chosen = elementsRef.current.filter((element) => selectedIds.has(element.id));
      ops.step(() => chosen.forEach((element) => ops.setElement({ ...element, color })));
      if (chosen.some((element) => element.type === "sticky")) setTool({ stickyColor: color });
      if (chosen.some((element) => element.type !== "sticky")) setTool({ color });
    },
    [elementsRef, ops, selectedIds, setTool],
  );

  const renameItem = useCallback(
    async (id: string, title: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      setItems((current) => current.map((item) => (item.id === id ? { ...item, title: trimmed } : item)));
      try {
        await spaceFetch(target, `/items/${encodeURIComponent(id)}`, { json: { title: trimmed }, method: "PATCH" });
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not rename it.");
        void refreshItems();
      }
    },
    [refreshItems, target],
  );

  const handleCardMenu = useCallback(
    (id: string, action: CardMenuAction) => {
      if (action === "open") openItem(id);
      if (action === "rename") setRenamingId(id);
      if (action === "download") window.location.assign(spaceFileUrl(target, id, { download: "1" }));
      if (action === "remove") void removeItem(id);
      if (action.startsWith("export:")) {
        void downloadExport(target, id, action.slice("export:".length) as Parameters<typeof downloadExport>[2]);
      }
      if (action === "history") setHistoryId(id);
      if (action === "version") {
        const item = items.find((entry) => entry.id === id);
        if (item) void saveVersion(target, id, item.kind === "sheet" ? "xlsx" : "docx");
      }
    },
    [items, openItem, removeItem, target],
  );

  // ---- Keyboard ------------------------------------------------------------
  useLayoutEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const element = event.target as HTMLElement | null;
      if (element && (element.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(element.tagName))) return;
      if (document.querySelector("[role='dialog'], [role='alertdialog'], [role='menu']")) return;
      const mod = event.metaKey || event.ctrlKey;
      if (openItemId) return;
      if (event.key === "Escape" && enteredId) {
        if (document.querySelector("[data-testid='space-comment-popover']")) return;
        setEnteredId(null);
        return;
      }
      if (element?.closest("[data-card-body]")) return;
      const key = event.key.toLowerCase();
      if (mod && key === "z") {
        event.preventDefault();
        if (event.shiftKey) undoManagerRef.current?.redo();
        else undoManagerRef.current?.undo();
        return;
      }
      if (mod && key === "y") {
        event.preventDefault();
        undoManagerRef.current?.redo();
        return;
      }
      if (mod && key === "a") {
        event.preventDefault();
        setSelectedIds(new Set([...items.map((item) => item.id), ...elementsRef.current.map((entry) => entry.id)]));
        return;
      }
      if (mod && key === "d" && canEdit) {
        event.preventDefault();
        const chosen = elementsRef.current.filter((entry) => selectedIds.has(entry.id));
        if (!chosen.length) return;
        const copies = duplicateElements(chosen, { x: 24, y: 24 }, topZ());
        ops.step(() => copies.forEach((copy) => ops.setElement(copy)));
        setSelectedIds(new Set(copies.map((copy) => copy.id)));
        return;
      }
      if (!mod && !event.altKey && !editingId && TOOL_KEYS[key] && !event.repeat) {
        const next = TOOL_KEYS[key];
        if (canEdit || next.tool === "select" || next.tool === "hand" || next.tool === "comment") {
          event.preventDefault();
          setTool(next);
        }
        return;
      }
      if (mod && (event.key === "=" || event.key === "+")) {
        event.preventDefault();
        canvasRef.current?.zoomBy(1.25);
      } else if (mod && event.key === "-") {
        event.preventDefault();
        canvasRef.current?.zoomBy(0.8);
      } else if (mod && event.key === "0") {
        event.preventDefault();
        const view = canvasRef.current?.getView();
        if (view) canvasRef.current?.zoomBy(1 / view.zoom);
      } else if (event.shiftKey && (event.key === "!" || event.key === "1")) {
        event.preventDefault();
        canvasRef.current?.fitAll({ animate: true });
      } else if (event.key === "Escape") {
        if (followingId) setFollowingId(null);
        else if (tool.tool !== "select") setTool({ tool: "select" });
        else setSelectedIds(new Set());
      } else if (event.key === "Enter" && selectedId) {
        event.preventDefault();
        if (elementsRef.current.some((entry) => entry.id === selectedId && entry.type !== "connector" && entry.type !== "path")) {
          if (canEdit) setEditingId(selectedId);
        } else if (items.some((item) => item.id === selectedId)) {
          openItem(selectedId);
        }
      } else if ((event.key === "Delete" || event.key === "Backspace") && selectedIds.size && canEdit) {
        event.preventDefault();
        void removeSelection(selectedIds);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [canEdit, editingId, elementsRef, enteredId, followingId, items, openItem, openItemId, ops, removeSelection, selectedId, selectedIds, setTool, tool.tool, topZ]);

  const openItemDto = openItemId ? (items.find((item) => item.id === openItemId) ?? null) : null;
  useEffect(() => {
    // A card someone removed while it was open.
    if (openItemId && !openItemDto && items.length && !items.some((item) => item.id === openItemId)) {
      const timer = setTimeout(() => setOpenItemId(null), 1500);
      return () => clearTimeout(timer);
    }
  }, [items, openItemDto, openItemId]);

  const [zoomLabel, setZoomLabel] = useState(100);
  const onViewChange = useCallback(
    (view: CanvasView, size: { h: number; w: number }) => {
      setZoomLabel(Math.round(view.zoom * 100));
      handleViewChange(view, size);
    },
    [handleViewChange],
  );

  // ---- OpenMeet AI: the card in focus and what is selected in it ---------
  const aiAvailable = canEdit && !bootstrap.me.guest;
  const aiRef = useRef<SpaceAiHandle>(null);
  const [aiSelections, setAiSelections] = useState<Record<string, SpaceAiContext["selection"]>>({});
  const [aiDismissed, setAiDismissed] = useState<string | null>(null);
  const [aiRevise, setAiRevise] = useState<{ id: string; itemId: string; summary: string } | null>(null);
  useEffect(() => {
    const onSelection = (event: Event) => {
      const detail = (event as CustomEvent<{ itemId: string; selection: SpaceAiContext["selection"] }>).detail;
      setAiSelections((current) => ({ ...current, [detail.itemId]: detail.selection }));
    };
    const onAsk = (event: Event) => {
      const detail = (event as CustomEvent<{ itemId: string; selection: SpaceAiContext["selection"]; suggestion?: { id: string; summary: string } }>)
        .detail;
      if (detail.suggestion) setAiRevise({ id: detail.suggestion.id, itemId: detail.itemId, summary: detail.suggestion.summary });
      else {
        setAiRevise(null);
        setAiSelections((current) => ({ ...current, [detail.itemId]: detail.selection }));
      }
      setAiDismissed(null);
      setSelectedIds(new Set([detail.itemId]));
      aiRef.current?.focus();
    };
    window.addEventListener("space:selection", onSelection);
    window.addEventListener("space:ask-ai", onAsk);
    return () => {
      window.removeEventListener("space:selection", onSelection);
      window.removeEventListener("space:ask-ai", onAsk);
    };
  }, []);
  const aiFocusId = enteredId ?? (selectedId && items.some((item) => item.id === selectedId) ? selectedId : null);
  const aiFocusItem = aiFocusId ? (items.find((item) => item.id === aiFocusId) ?? null) : null;
  const aiContext: SpaceAiContext | null =
    aiFocusItem && aiDismissed !== aiFocusItem.id
      ? {
          item: aiFocusItem,
          selection: aiSelections[aiFocusItem.id] ?? null,
          suggestion: aiRevise?.itemId === aiFocusItem.id ? { id: aiRevise.id, summary: aiRevise.summary } : null,
        }
      : null;

  // When the AI answers open (the bottom chrome grows), slide the card being
  // asked about up so the panel never covers it.
  const previousInsetRef = useRef(bottomInset);
  useEffect(() => {
    const previous = previousInsetRef.current;
    previousInsetRef.current = bottomInset;
    if (bottomInset <= previous || !aiFocusId) return;
    const layout = layoutsRef.current.get(aiFocusId);
    const canvas = canvasRef.current;
    if (!layout || !canvas) return;
    const view = canvas.getView();
    const size = canvas.getSize();
    const top = layout.y * view.zoom + view.y;
    const bottom = (layout.y + layout.h) * view.zoom + view.y;
    const limit = size.h - bottomInset - 12;
    if (bottom <= limit) return;
    // Never push its top out of view; a tall card keeps its top in place.
    const shift = Math.min(bottom - limit, Math.max(0, top - 12));
    if (shift > 0) canvas.setView({ ...view, y: view.y - shift }, { animate: true });
  }, [aiFocusId, bottomInset]);

  // Live card content. Stable per card, so panning never re-renders editors.
  const exitCard = useCallback(() => setEnteredId(null), []);
  const renderCardBody = useCallback(
    (item: SpaceItemDto, _layout: CardLayout, entered: boolean, renderScale: number) =>
      // Full screen shows the live file; the card keeps its preview meanwhile.
      openItemId === item.id ? null : (
      <CardBody
        canEdit={canEdit}
        commentsVersion={commentsVersion}
        entered={entered}
        item={item}
        me={me}
        onExit={exitCard}
        renderScale={renderScale}
        target={target}
        variant="card"
      />
    ),
    [canEdit, commentsVersion, exitCard, me, openItemId, target],
  );

  const backHref = activeCall?.meetingId === bootstrap.meeting.id ? activeCall.meetingPath : `/m/${slug}`;
  const followedUser = followed?.user ?? null;

  const addMenu = canEdit ? (
    <DropdownMenu.Simple
      onOpenChange={(open) => {
        if (open) void refreshItems();
      }}
      trigger={
        <Button
          appearance="soft"
          aria-label="Add a file"
          className="h-10 shrink-0 gap-1.5 rounded-[10px] px-3"
          data-testid="space-add"
          loading={uploading > 0}
          size="sm"
          startIcon={<Plus className="size-4" />}
          variant="secondary"
        >
          <span className="hidden sm:inline">Add file</span>
        </Button>
      }
    >
      <DropdownMenu.Popup align="end" className="w-64 bg-dialog" side="top" sideOffset={10}>
        <DropdownMenu.Items>
          <DropdownMenu.Item icon={<FileText className="size-4" />} onClick={() => void createNative("doc")}>
            New doc
          </DropdownMenu.Item>
          <DropdownMenu.Item icon={<FileSpreadsheet className="size-4" />} onClick={() => void createNative("sheet")}>
            New sheet
          </DropdownMenu.Item>
          <DropdownMenu.Item icon={<Upload className="size-4" />} onClick={() => fileInputRef.current?.click()}>
            Upload files
          </DropdownMenu.Item>
          {aiAvailable ? (
            <DropdownMenu.Item data-testid="space-add-ai" icon={<Sparkles className="size-4" />} onClick={() => aiRef.current?.focus("Create a ")}>
              Ask AI to create…
            </DropdownMenu.Item>
          ) : null}
        </DropdownMenu.Items>
        {attachable.length ? (
          <>
            <DropdownMenu.Separator />
            <DropdownMenu.Group>
              <DropdownMenu.Label>Meeting files</DropdownMenu.Label>
              {attachable.slice(0, 8).map((file) => (
                <DropdownMenu.Item
                  icon={<FileTypeIcon extension={file.filename.split(".").pop() ?? ""} size="xs" variant="accent" />}
                  key={file.id}
                  onClick={() => void addAttachment(file.id)}
                >
                  <span className="truncate">{file.filename}</span>
                </DropdownMenu.Item>
              ))}
            </DropdownMenu.Group>
          </>
        ) : null}
      </DropdownMenu.Popup>
    </DropdownMenu.Simple>
  ) : null;

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-background" data-testid="space-shell">
      <header className="relative z-30 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-dialog px-2 sm:gap-3 sm:px-4">
        <Tooltip
          content={activeCall?.meetingId === bootstrap.meeting.id ? "Back to call" : "Back to meeting"}
          position="bottom"
          trigger={
            <Button
              appearance="ghost"
              aria-label={activeCall?.meetingId === bootstrap.meeting.id ? "Back to call" : "Back to meeting"}
              className="size-11 shrink-0 sm:size-9"
              iconOnly
              render={<Link href={backHref} />}
              nativeButton={false}
              size="icon-sm"
              variant="secondary"
            >
              <ArrowLeft className="size-4" />
            </Button>
          }
        />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-semibold text-foreground">{meetingTitle}</h1>
          {/* Inline, not flex, so a narrow screen ends it with an ellipsis. */}
          <p className="truncate text-xs text-muted-foreground">
            Space
            {!canEdit ? (
              <>
                <span aria-hidden="true" className="mx-1.5">·</span>
                You can view and comment
              </>
            ) : null}
          </p>
        </div>
        {status !== "connected" ? (
          <Badge
            aria-label={status === "connecting" ? "Connecting" : "Offline, changes will sync"}
            className="inline-flex shrink-0 gap-1"
            color="warning"
            data-testid="space-connection"
            size="sm"
          >
            <WifiOff className="size-3" />
            {/* On a phone the icon alone; the label is for wider screens. */}
            <span className="hidden sm:inline">{status === "connecting" ? "Connecting" : "Offline, changes will sync"}</span>
          </Badge>
        ) : null}
        <PresenceBar
          followingId={followingId}
          me={me}
          onFollow={(userId) => {
            setFollowingId(userId);
            if (userId) toast(`Following ${others.get(userId)?.user.name ?? "them"}`, { id: "space-follow" });
          }}
          onSummon={summon}
          others={otherUsers}
        />
        <input
          className="hidden"
          multiple
          onChange={(event) => {
            const files = [...(event.target.files ?? [])];
            event.target.value = "";
            if (files.length) void uploadFiles(files);
          }}
          ref={fileInputRef}
          type="file"
        />
      </header>

      <div className="flex min-h-0 flex-1">
      {activeCall && !phoneLayout ? <CallDock /> : null}
      <main className="relative min-h-0 min-w-0 flex-1">
        <SpaceCanvas
          bottomInset={bottomInset}
          canEdit={canEdit}
          commentCounts={commentCounts}
          editingId={editingId}
          elements={elements}
          followColor={followedUser?.color ?? null}
          items={items}
          layouts={layouts}
          meId={bootstrap.me.id}
          onCardMenu={handleCardMenu}
          onCommentAt={(itemId, clientX, clientY) => {
            if (!itemId) {
              toast("Click a file to comment on it", { id: "space-comment-hint" });
              return;
            }
            setTool({ tool: "select" });
            const item = items.find((entry) => entry.id === itemId);
            if (item?.kind === "doc") {
              enterItem(itemId);
              toast("Select some text, then choose Comment", { id: "space-comment-hint" });
              return;
            }
            window.dispatchEvent(new CustomEvent("space:comment-at", { detail: { clientX, clientY, itemId } }));
          }}
          onCursor={setCursor}
          onDropFiles={(files, at) => void uploadFiles(files, at)}
          onEditingChange={setEditingId}
          enteredId={enteredId}
          flashId={flashId}
          onEnter={enterItem}
          onRename={(id, title) => {
            setRenamingId(null);
            if (title !== null) void renameItem(id, title);
          }}
          renamingId={renamingId}
          renderCardBody={renderCardBody}
          onSelectionChange={setSelectedIds}
          onToolChange={setTool}
          onUserGesture={stopFollowing}
          onViewChange={onViewChange}
          openers={openers}
          ops={ops}
          ref={canvasRef}
          remoteCursors={remoteCursors}
          selectedIds={selectedIds}
          selectionToolbar={
            canEdit && elements.some((element) => selectedIds.has(element.id))
              ? (rect) => (
                  <SelectionToolbar
                    onColor={recolorSelection}
                    onDelete={() => void removeSelection(selectedIds)}
                    rect={rect}
                    value={elements.find((element) => selectedIds.has(element.id))?.color ?? "blue"}
                  />
                )
              : undefined
          }
          target={target}
          tool={tool}
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex flex-col items-center gap-2 px-3" ref={bottomChromeRef}>
          {aiAvailable ? (
            <div className="w-full max-w-[640px]">
              <SpaceAiBox
                at={() => canvasRef.current?.viewCenterWorld()}
                context={aiContext}
                onClearContext={() => {
                  if (aiContext?.suggestion) setAiRevise(null);
                  else setAiDismissed(aiContext?.item.id ?? null);
                }}
                onContextUsed={() => setAiRevise(null)}
                onItemCreated={(item) => {
                  setItems((current) => [...current.filter((entry) => entry.id !== item.id), item]);
                  setSelectedIds(new Set([item.id]));
                  setFlashId(item.id);
                  requestAnimationFrame(() => canvasRef.current?.centerOn(item, { animate: true, maxZoom: 1 }));
                }}
                onShowItem={(itemId, suggestionId) => {
                  const layout = layoutsRef.current.get(itemId);
                  if (layout) canvasRef.current?.centerOn(layout, { animate: true, maxZoom: 1 });
                  setSelectedIds(new Set([itemId]));
                  setFlashId(itemId);
                  if (suggestionId) revealSuggestion(itemId, suggestionId);
                }}
                ref={aiRef}
                target={target}
              />
            </div>
          ) : null}
          <CanvasToolbar addSlot={addMenu} canEdit={canEdit} onChange={setTool} state={tool} />
        </div>

        {items.length === 0 && elements.length === 0 && tool.tool === "select" ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
            <div className="pointer-events-auto max-w-sm rounded-2xl border border-border bg-dialog p-6 text-center shadow-lg">
              <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-xl bg-soft-primary text-primary">
                <FilePlus2 className="size-5" />
              </div>
              <h2 className="text-base font-semibold text-foreground">Nothing here yet</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {canEdit
                  ? "Start a doc or sheet everyone can edit together, or drop files here."
                  : "Files the team adds show up here."}
              </p>
              {canEdit ? (
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Button onClick={() => void createNative("doc")} size="sm" startIcon={<FileText className="size-4" />}>
                    New doc
                  </Button>
                  <Button
                    appearance="outline"
                    onClick={() => void createNative("sheet")}
                    size="sm"
                    startIcon={<FileSpreadsheet className="size-4" />}
                    variant="secondary"
                  >
                    New sheet
                  </Button>
                  <Button
                    appearance="outline"
                    onClick={() => fileInputRef.current?.click()}
                    size="sm"
                    startIcon={<Upload className="size-4" />}
                    variant="secondary"
                  >
                    Upload
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {followedUser ? (
          <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex justify-center">
            <div
              className="pointer-events-auto flex items-center gap-2 rounded-full py-1 pe-1 ps-3 text-sm font-medium text-white shadow-lg"
              data-testid="space-following"
              style={{ backgroundColor: followedUser.color }}
            >
              Following {followedUser.name}
              <button
                className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-white"
                onClick={() => setFollowingId(null)}
                type="button"
              >
                Stop
              </button>
            </div>
          </div>
        ) : null}

        {/* Bottom right, or bottom left while the minimized call sits in that corner. */}
        <div className="absolute bottom-4 right-4 z-20 hidden items-center gap-0.5 rounded-full border border-border bg-dialog p-1 shadow-md lg:flex">
          {canEdit ? (
            <>
              <Button
                appearance="ghost"
                aria-label="Undo"
                className="size-9"
                data-testid="space-undo"
                disabled={!undoState.undo}
                iconOnly
                onClick={() => undoManagerRef.current?.undo()}
                size="icon-sm"
                variant="secondary"
              >
                <Undo2 className="size-4" />
              </Button>
              <Button
                appearance="ghost"
                aria-label="Redo"
                className="size-9"
                data-testid="space-redo"
                disabled={!undoState.redo}
                iconOnly
                onClick={() => undoManagerRef.current?.redo()}
                size="icon-sm"
                variant="secondary"
              >
                <Redo2 className="size-4" />
              </Button>
              <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-border" />
            </>
          ) : null}
          <Button
            appearance="ghost"
            aria-label="Zoom out"
            className="size-9"
            iconOnly
            onClick={() => canvasRef.current?.zoomBy(0.8)}
            size="icon-sm"
            variant="secondary"
          >
            <Minus className="size-4" />
          </Button>
          <button
            aria-label="Reset zoom to 100%"
            className="min-w-12 rounded-full px-1 py-1.5 text-xs font-medium tabular-nums text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
            onClick={() => {
              const view = canvasRef.current?.getView();
              if (view) canvasRef.current?.zoomBy(1 / view.zoom);
            }}
            type="button"
          >
            {zoomLabel}%
          </button>
          <Button
            appearance="ghost"
            aria-label="Zoom in"
            className="size-9"
            iconOnly
            onClick={() => canvasRef.current?.zoomBy(1.25)}
            size="icon-sm"
            variant="secondary"
          >
            <Plus className="size-4" />
          </Button>
          <Tooltip
            content="Fit everything (Shift+1)"
            position="top"
            trigger={
              <Button
                appearance="ghost"
                aria-label="Fit everything"
                className="size-9"
                iconOnly
                onClick={() => canvasRef.current?.fitAll({ animate: true })}
                size="icon-sm"
                variant="secondary"
              >
                <Maximize className="size-4" />
              </Button>
            }
          />
        </div>

        {openItemDto ? (
          <SpaceFocus
            canEdit={canEdit}
            commentsVersion={commentsVersion}
            focusThreadId={null}
            item={openItemDto}
            key={openItemDto.id}
            me={me}
            onClose={() => openItem(null)}
            others={openers.get(openItemDto.id) ?? []}
            target={target}
          />
        ) : null}
      </main>
      </div>
      {confirmElement}
      <VersionHistoryDialog
        canEdit={canEdit}
        itemId={historyId}
        onClose={() => setHistoryId(null)}
        target={target}
        title={items.find((entry) => entry.id === historyId)?.title ?? ""}
      />
    </div>
  );
}
