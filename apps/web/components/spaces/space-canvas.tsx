"use client";

import "./canvas.css";

import { cn } from "@openmeet/ui";
import {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

import {
  type BindTarget,
  type CanvasElement,
  type ConnectorElement,
  type ConnectorEnd,
  bindTargetAt,
  connectorPoints,
  elementBounds,
  MIN_ELEMENT_SIZE,
  newElementId,
  pathFromPoints,
  rectFromPoints,
  rectsIntersect,
  STICKY_SIZE,
} from "@/lib/spaces/canvas-elements";
import { MIN_CARD_SIZE, type SpaceRect } from "@/lib/spaces/shared";
import type { SpaceItemDto } from "@/lib/spaces/types";

import type { SpaceApiTarget } from "./api";
import { ConnectorView, DraftPath, ElementView } from "./canvas-elements";
import type { ToolState } from "./canvas-toolbar";
import type { PresenceUser } from "./collab";
import { SpaceCard, type CardMenuAction } from "./space-card";

/**
 * The infinite canvas. Our own pan/zoom (no tldraw): screen = world * zoom +
 * offset. Trackpad two-finger scroll pans and pinch zooms (ctrl+wheel), the
 * mouse wheel pans and ctrl/cmd+wheel zooms; the hand tool, space or the
 * middle button drag the canvas, and two fingers pinch on touch screens.
 *
 * Tools (canvas-toolbar.tsx) decide what a drag does: select (click, shift
 * click, box select, group move, corner resize), shapes, stickies, text,
 * marker strokes and connectors that attach to cards and shapes. Every write
 * goes through `ops`, straight into the canvas Yjs document, so others see it
 * live and each person can undo their own changes.
 */

export interface CanvasView {
  x: number;
  y: number;
  zoom: number;
}

export type CardLayout = SpaceRect & { z: number };

export interface RemoteCursor {
  clientId: number;
  color: string;
  name: string;
  x: number;
  y: number;
}

export interface CanvasHandle {
  centerOn: (rect: SpaceRect, options?: { animate?: boolean; maxZoom?: number }) => void;
  fitAll: (options?: { animate?: boolean }) => void;
  getSize: () => { h: number; w: number };
  getView: () => CanvasView;
  screenToWorld: (clientX: number, clientY: number) => { x: number; y: number };
  setView: (view: CanvasView, options?: { animate?: boolean }) => void;
  viewCenterWorld: () => { x: number; y: number };
  zoomBy: (factor: number) => void;
}

/** Writes from the canvas. `transact` groups several into one undo step. */
export interface CanvasOps {
  deleteElements: (ids: string[]) => void;
  setElement: (element: CanvasElement) => void;
  setLayout: (id: string, layout: CardLayout) => void;
  transact: (fn: () => void) => void;
  /** Ends the current undo step, so the next gesture undoes on its own. */
  checkpoint: () => void;
  /** A discrete action (recolour, paste, delete) as one undo step of its own. */
  step: (fn: () => void) => void;
}

export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 4;
/** Below this zoom cards show thumbnails instead of their live content. */
const LIVE_ZOOM = 0.3;
/** Live card bodies mounted per frame while panning brings cards into view. */
const MOUNTS_PER_FRAME = 2;

function clampZoom(zoom: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
}

type Handle = "nw" | "ne" | "sw" | "se";
type Point = { x: number; y: number };

type Gesture =
  | { kind: "none" }
  | { kind: "pan"; pointerId: number; startView: CanvasView; startX: number; startY: number }
  | { kind: "pinch"; startDistance: number; startMid: Point; startView: CanvasView }
  | {
      kind: "move";
      moved: boolean;
      pointerId: number;
      startCards: Map<string, CardLayout>;
      startElements: Map<string, CanvasElement>;
      startX: number;
      startY: number;
    }
  | {
      handle: Handle;
      id: string;
      kind: "resize";
      pointerId: number;
      startCard: CardLayout | null;
      startElement: CanvasElement | null;
      startX: number;
      startY: number;
    }
  | { additive: boolean; base: Set<string>; kind: "marquee"; origin: Point; pointerId: number }
  | { kind: "create"; origin: Point; pointerId: number; type: "shape" | "sticky" | "text" }
  | { existing: ConnectorElement | null; kind: "connector"; movingEnd: "start" | "end"; pointerId: number; start: ConnectorEnd }
  | { kind: "pen"; pointerId: number; points: Point[] };

interface SpaceCanvasProps {
  /** Height of the chrome floating over the bottom of the canvas (AI box, tool bar). */
  bottomInset?: number;
  canEdit: boolean;
  /** Open comment threads per card. */
  commentCounts?: Record<string, number>;
  className?: string;
  /** Rendered inside each card's body (live content); null keeps the preview. */
  renderCardBody?: (item: SpaceItemDto, layout: CardLayout, entered: boolean, renderScale: number) => ReactNode;
  /** Card whose title is being renamed in place. */
  renamingId?: string | null;
  onRename?: (id: string, title: string | null) => void;
  editingId: string | null;
  elements: CanvasElement[];
  /** The card someone double-clicked into (edit or scroll inside it). */
  enteredId?: string | null;
  /** Card or element to flash briefly (opened from a link). */
  flashId?: string | null;
  /** Border colour while following someone. */
  followColor?: string | null;
  items: SpaceItemDto[];
  layouts: Map<string, CardLayout>;
  meId: string;
  onCardMenu: (id: string, action: CardMenuAction) => void;
  /** Comment tool clicked on a card. */
  onCommentAt?: (itemId: string, clientX: number, clientY: number) => void;
  onCursor: (point: { x: number; y: number } | null) => void;
  onDropFiles?: (files: File[], at: { x: number; y: number }) => void;
  onEditingChange: (id: string | null) => void;
  onEnter: (id: string | null) => void;
  onSelectionChange: (ids: Set<string>) => void;
  onToolChange: (next: Partial<ToolState>) => void;
  /** Any pan or zoom the person did themselves (stops following). */
  onUserGesture?: () => void;
  onViewChange?: (view: CanvasView, size: { h: number; w: number }) => void;
  openers: Map<string, PresenceUser[]>;
  ops: CanvasOps;
  remoteCursors: RemoteCursor[];
  selectedIds: Set<string>;
  /** Floating chrome over the selection (colour picker), in screen space. */
  selectionToolbar?: (rect: { bottom: number; left: number; right: number; top: number }) => ReactNode;
  target: SpaceApiTarget;
  tool: ToolState;
}

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
}

function maxZ(layouts: Map<string, CardLayout>, elements: CanvasElement[]) {
  let value = 0;
  layouts.forEach((layout) => {
    value = Math.max(value, layout.z);
  });
  for (const element of elements) value = Math.max(value, element.z);
  return value;
}

function resizeRect(start: SpaceRect, handle: Handle, dx: number, dy: number, min: { h: number; w: number }, keepRatio: boolean) {
  let { h, w, x, y } = start;
  const right = start.x + start.w;
  const bottom = start.y + start.h;
  if (handle === "se" || handle === "ne") w = Math.max(min.w, start.w + dx);
  if (handle === "sw" || handle === "nw") w = Math.max(min.w, start.w - dx);
  if (handle === "se" || handle === "sw") h = Math.max(min.h, start.h + dy);
  if (handle === "ne" || handle === "nw") h = Math.max(min.h, start.h - dy);
  if (keepRatio) {
    const ratio = start.w / Math.max(1, start.h);
    if (w / ratio > h) h = w / ratio;
    else w = h * ratio;
  }
  if (handle === "sw" || handle === "nw") x = right - w;
  if (handle === "ne" || handle === "nw") y = bottom - h;
  return { h: Math.round(h), w: Math.round(w), x: Math.round(x), y: Math.round(y) };
}

export const SpaceCanvas = forwardRef<CanvasHandle, SpaceCanvasProps>(function SpaceCanvas(props, ref) {
  const {
    canEdit,
    className,
    commentCounts,
    editingId,
    elements,
    enteredId,
    flashId,
    followColor,
    items,
    layouts,
    onCardMenu,
    onDropFiles,
    onRename,
    openers,
    renamingId,
    remoteCursors,
    renderCardBody,
    selectedIds,
    selectionToolbar,
    target,
    tool,
  } = props;
  const containerRef = useRef<HTMLDivElement>(null);
  const [view, setViewState] = useState<CanvasView>({ x: 80, y: 80, zoom: 1 });
  const viewRef = useRef(view);
  const [animating, setAnimating] = useState(false);
  const [size, setSize] = useState({ h: 0, w: 0 });
  const gestureRef = useRef<Gesture>({ kind: "none" });
  const touchPointsRef = useRef(new Map<number, Point>());
  const spaceHeldRef = useRef(false);
  const [panning, setPanning] = useState(false);
  const [dropping, setDropping] = useState(false);
  const [marquee, setMarquee] = useState<SpaceRect | null>(null);
  const [createDraft, setCreateDraft] = useState<{ rect: SpaceRect; type: "shape" | "sticky" | "text" } | null>(null);
  const [connectorDraft, setConnectorDraft] = useState<ConnectorElement | null>(null);
  const [penDraft, setPenDraft] = useState<Point[] | null>(null);
  const [hoverBind, setHoverBind] = useState<string | null>(null);

  const elementMap = useMemo(() => new Map(elements.map((element) => [element.id, element])), [elements]);
  const bindTargets = useMemo(() => {
    const map = new Map<string, BindTarget>();
    layouts.forEach((layout, id) => map.set(id, { ...layout, id, shape: "rect" }));
    for (const element of elements) {
      if (element.type === "shape") map.set(element.id, { h: element.h, id: element.id, shape: element.shape, w: element.w, x: element.x, y: element.y, z: element.z });
      else if (element.type === "sticky" || element.type === "text") {
        map.set(element.id, { h: element.h, id: element.id, shape: "rect", w: element.w, x: element.x, y: element.y, z: element.z });
      }
    }
    return map;
  }, [elements, layouts]);

  const latest = useRef({ bindTargets, elementMap, elements, layouts, props, selectedIds });
  useEffect(() => {
    latest.current = { bindTargets, elementMap, elements, layouts, props, selectedIds };
  });

  const applyView = useCallback((next: CanvasView, animate = false) => {
    const clamped = { ...next, zoom: clampZoom(next.zoom) };
    viewRef.current = clamped;
    setAnimating(animate);
    setViewState(clamped);
  }, []);

  useEffect(() => {
    latest.current.props.onViewChange?.(view, size);
  }, [view, size]);

  useLayoutEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setSize({ h: element.clientHeight, w: element.clientWidth }));
    observer.observe(element);
    setSize({ h: element.clientHeight, w: element.clientWidth });
    return () => observer.disconnect();
  }, []);

  const screenToWorld = useCallback((clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    const current = viewRef.current;
    return { x: (clientX - (rect?.left ?? 0) - current.x) / current.zoom, y: (clientY - (rect?.top ?? 0) - current.y) / current.zoom };
  }, []);

  const zoomAt = useCallback(
    (screenX: number, screenY: number, factor: number) => {
      const current = viewRef.current;
      const zoom = clampZoom(current.zoom * factor);
      const ratio = zoom / current.zoom;
      applyView({ x: screenX - (screenX - current.x) * ratio, y: screenY - (screenY - current.y) * ratio, zoom });
    },
    [applyView],
  );

  const centerOn = useCallback(
    (rect: SpaceRect, options: { animate?: boolean; maxZoom?: number } = {}) => {
      const element = containerRef.current;
      if (!element) return;
      const width = element.clientWidth;
      const height = element.clientHeight;
      const padding = Math.min(96, width * 0.08);
      // Keep what we frame clear of the AI box and tool bar at the bottom.
      const inset = latest.current.props.bottomInset ?? 0;
      const bottom = height - padding - inset > 240 ? Math.max(padding, inset + 24) : padding;
      const top = Math.min(padding, 48);
      const zoom = clampZoom(
        Math.min(options.maxZoom ?? 1, (width - padding * 2) / Math.max(1, rect.w), (height - top - bottom) / Math.max(1, rect.h)),
      );
      const centerY = top + (height - top - bottom) / 2;
      applyView({ x: width / 2 - (rect.x + rect.w / 2) * zoom, y: centerY - (rect.y + rect.h / 2) * zoom, zoom }, options.animate);
    },
    [applyView],
  );

  const fitAll = useCallback(
    (options: { animate?: boolean } = {}) => {
      const { bindTargets: targets, elements: all, layouts: cards } = latest.current;
      const rects: SpaceRect[] = [...cards.values(), ...all.map((element) => elementBounds(element, targets))];
      if (rects.length === 0) {
        applyView({ x: 80, y: 80, zoom: 1 }, options.animate);
        return;
      }
      const minX = Math.min(...rects.map((rect) => rect.x));
      const minY = Math.min(...rects.map((rect) => rect.y));
      const maxX = Math.max(...rects.map((rect) => rect.x + rect.w));
      const maxY = Math.max(...rects.map((rect) => rect.y + rect.h));
      centerOn({ h: maxY - minY, w: maxX - minX, x: minX, y: minY }, { animate: options.animate, maxZoom: 1 });
    },
    [applyView, centerOn],
  );

  useImperativeHandle(
    ref,
    () => ({
      centerOn,
      fitAll,
      getSize: () => ({ h: containerRef.current?.clientHeight ?? 0, w: containerRef.current?.clientWidth ?? 0 }),
      getView: () => viewRef.current,
      screenToWorld,
      setView: (next, options) => applyView(next, options?.animate),
      viewCenterWorld: () => {
        const element = containerRef.current;
        const current = viewRef.current;
        return { x: ((element?.clientWidth ?? 0) / 2 - current.x) / current.zoom, y: ((element?.clientHeight ?? 0) / 2 - current.y) / current.zoom };
      },
      zoomBy: (factor) => {
        const element = containerRef.current;
        zoomAt((element?.clientWidth ?? 0) / 2, (element?.clientHeight ?? 0) / 2, factor);
      },
    }),
    [applyView, centerOn, fitAll, screenToWorld, zoomAt],
  );

  // Wheel: non-passive so pinch-to-zoom never zooms the whole page. Inside an
  // entered card the content scrolls (unless it is a zoom gesture).
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const handleWheel = (event: WheelEvent) => {
      const zoomGesture = event.ctrlKey || event.metaKey;
      if (!zoomGesture && (event.target as HTMLElement).closest("[data-canvas-scroll]")) return;
      event.preventDefault();
      latest.current.props.onUserGesture?.();
      const rect = element.getBoundingClientRect();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rect.height : 1;
      if (zoomGesture) {
        zoomAt(event.clientX - rect.left, event.clientY - rect.top, Math.exp(-event.deltaY * unit * 0.0085));
        return;
      }
      const current = viewRef.current;
      const dx = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
      const dy = event.shiftKey && !event.deltaX ? 0 : event.deltaY;
      applyView({ ...current, x: current.x - dx * unit, y: current.y - dy * unit });
    };
    let gestureStartZoom = 1;
    const handleGestureStart = (event: Event) => {
      event.preventDefault();
      gestureStartZoom = viewRef.current.zoom;
    };
    const handleGestureChange = (event: Event) => {
      event.preventDefault();
      const gesture = event as Event & { clientX: number; clientY: number; scale: number };
      const rect = element.getBoundingClientRect();
      const targetZoom = clampZoom(gestureStartZoom * gesture.scale);
      zoomAt(gesture.clientX - rect.left, gesture.clientY - rect.top, targetZoom / viewRef.current.zoom);
    };
    element.addEventListener("wheel", handleWheel, { passive: false });
    element.addEventListener("gesturestart", handleGestureStart);
    element.addEventListener("gesturechange", handleGestureChange);
    return () => {
      element.removeEventListener("wheel", handleWheel);
      element.removeEventListener("gesturestart", handleGestureStart);
      element.removeEventListener("gesturechange", handleGestureChange);
    };
  }, [applyView, zoomAt]);

  // Space to pan.
  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (event.code === "Space" && !isTyping(event.target) && !event.repeat) {
        spaceHeldRef.current = true;
        setPanning(true);
      }
    };
    const up = (event: KeyboardEvent) => {
      if (event.code === "Space") {
        spaceHeldRef.current = false;
        if (gestureRef.current.kind !== "pan") setPanning(false);
      }
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  const capture = (pointerId: number) => {
    try {
      containerRef.current?.setPointerCapture(pointerId);
    } catch {
      // The pointer is already gone.
    }
  };

  const startPan = (event: ReactPointerEvent) => {
    gestureRef.current = { kind: "pan", pointerId: event.pointerId, startView: viewRef.current, startX: event.clientX, startY: event.clientY };
    capture(event.pointerId);
    setPanning(true);
  };

  // Capture phase, so a second finger landing on a card still turns into a pinch.
  const handlePointerDownCapture = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch") return;
    touchPointsRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (touchPointsRef.current.size === 2) {
      const [a, b] = [...touchPointsRef.current.values()];
      gestureRef.current = {
        kind: "pinch",
        startDistance: Math.hypot(a.x - b.x, a.y - b.y),
        startMid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
        startView: viewRef.current,
      };
      setMarquee(null);
      setCreateDraft(null);
      setConnectorDraft(null);
      setPenDraft(null);
      latest.current.props.onUserGesture?.();
      event.stopPropagation();
      event.preventDefault();
    }
  };

  const startMove = (event: ReactPointerEvent, ids: Set<string>) => {
    const { elementMap: map, layouts: cards } = latest.current;
    const startCards = new Map<string, CardLayout>();
    const startElements = new Map<string, CanvasElement>();
    ids.forEach((id) => {
      const card = cards.get(id);
      if (card) startCards.set(id, card);
      const element = map.get(id);
      if (element) startElements.set(id, element);
    });
    gestureRef.current = {
      kind: "move",
      moved: false,
      pointerId: event.pointerId,
      startCards,
      startElements,
      startX: event.clientX,
      startY: event.clientY,
    };
    // Pointer capture waits for real movement, so double clicks still reach the target.
  };

  // React events bubble through portals: a click in a card's menu or popover
  // (rendered in <body>) must not count as a click on the canvas.
  const fromPortal = (event: { target: EventTarget | null }) =>
    !(event.target instanceof Node && containerRef.current?.contains(event.target));

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (gestureRef.current.kind === "pinch" || fromPortal(event)) return;
    const element = event.target as HTMLElement;
    if (element.closest("[data-canvas-editing], [data-canvas-overlay]")) return;
    const { props: current, selectedIds: selection } = latest.current;
    current.ops.checkpoint();
    // Inside an entered card the content takes the pointer (scroll, select, edit).
    if (current.enteredId && element.closest(`[data-card-body="${current.enteredId}"]`)) return;
    if (event.button === 1 || spaceHeldRef.current || (current.tool.tool === "hand" && event.button === 0)) {
      event.preventDefault();
      current.onUserGesture?.();
      startPan(event);
      return;
    }
    if (event.button !== 0) return;
    if (event.pointerType === "touch" && touchPointsRef.current.size > 1) return;

    const handle = element.closest<HTMLElement>("[data-handle]");
    const interactive = element.closest("button, input, a, textarea, [role='menuitem']");
    const elementId = element.closest<HTMLElement>("[data-element-id]")?.dataset.elementId ?? null;
    const itemId = element.closest<HTMLElement>("[data-space-card]")?.dataset.itemId ?? null;
    const hitId = elementId ?? itemId;
    const point = screenToWorld(event.clientX, event.clientY);

    if (current.enteredId && current.enteredId !== itemId) current.onEnter(null);
    if (current.editingId && current.editingId !== elementId) current.onEditingChange(null);

    if (handle && canEdit) {
      event.preventDefault();
      event.stopPropagation();
      const id = handle.dataset.target ?? "";
      const kind = handle.dataset.handle ?? "";
      if (kind === "start" || kind === "end") {
        const connector = latest.current.elementMap.get(id);
        if (connector?.type !== "connector") return;
        const fixed = kind === "start" ? connector.end : connector.start;
        gestureRef.current = { existing: connector, kind: "connector", movingEnd: kind, pointerId: event.pointerId, start: fixed };
      } else {
        gestureRef.current = {
          handle: kind as Handle,
          id,
          kind: "resize",
          pointerId: event.pointerId,
          startCard: latest.current.layouts.get(id) ?? null,
          startElement: latest.current.elementMap.get(id) ?? null,
          startX: event.clientX,
          startY: event.clientY,
        };
      }
      capture(event.pointerId);
      return;
    }
    if (interactive) return;

    const mode = current.tool.tool;
    if (mode === "comment") {
      if (itemId) current.onCommentAt?.(itemId, event.clientX, event.clientY);
      else current.onCommentAt?.("", event.clientX, event.clientY);
      return;
    }
    if (!canEdit || mode === "select") {
      if (hitId) {
        let next = selection;
        if (event.shiftKey || event.metaKey) {
          next = new Set(selection);
          if (next.has(hitId)) next.delete(hitId);
          else next.add(hitId);
          current.onSelectionChange(next);
        } else if (!selection.has(hitId)) {
          next = new Set([hitId]);
          current.onSelectionChange(next);
        }
        if (canEdit && next.has(hitId)) startMove(event, next);
        return;
      }
      event.preventDefault();
      gestureRef.current = {
        additive: event.shiftKey || event.metaKey,
        base: event.shiftKey || event.metaKey ? new Set(selection) : new Set(),
        kind: "marquee",
        origin: point,
        pointerId: event.pointerId,
      };
      if (!event.shiftKey && !event.metaKey && selection.size) current.onSelectionChange(new Set());
      capture(event.pointerId);
      return;
    }
    event.preventDefault();
    capture(event.pointerId);
    if (mode === "shape" || mode === "sticky" || mode === "text") {
      gestureRef.current = { kind: "create", origin: point, pointerId: event.pointerId, type: mode };
      return;
    }
    if (mode === "connector") {
      const bind = bindTargetAt(point, latest.current.bindTargets.values());
      gestureRef.current = {
        existing: null,
        kind: "connector",
        movingEnd: "end",
        pointerId: event.pointerId,
        start: { bind: bind?.id ?? null, x: Math.round(point.x), y: Math.round(point.y) },
      };
      return;
    }
    if (mode === "pen") {
      gestureRef.current = { kind: "pen", pointerId: event.pointerId, points: [point] };
      setPenDraft([point]);
    }
  };

  /** The connector a connector gesture describes with its moving end at `point`. */
  const connectorAt = (gesture: Extract<Gesture, { kind: "connector" }>, point: Point) => {
    const { bindTargets: targets, props: current } = latest.current;
    const hit = bindTargetAt(point, targets.values(), gesture.start.bind);
    const moving: ConnectorEnd = { bind: hit?.id ?? null, x: Math.round(point.x), y: Math.round(point.y) };
    const base: ConnectorElement = gesture.existing ?? {
      arrow: current.tool.connector === "arrow",
      color: current.tool.color === "yellow" ? "gray" : current.tool.color,
      end: moving,
      id: "draft",
      start: gesture.start,
      type: "connector",
      z: 1_000_000,
    };
    const next: ConnectorElement =
      gesture.movingEnd === "end" ? { ...base, end: moving, start: gesture.start } : { ...base, end: gesture.start, start: moving };
    return { hit: hit?.id ?? null, next };
  };

  const lastCursorRef = useRef(0);
  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (gestureRef.current.kind === "none" && fromPortal(event)) return;
    const current = latest.current.props;
    if (event.pointerType !== "touch") {
      const now = performance.now();
      if (now - lastCursorRef.current > 33) {
        lastCursorRef.current = now;
        current.onCursor(screenToWorld(event.clientX, event.clientY));
      }
    } else if (touchPointsRef.current.has(event.pointerId)) {
      touchPointsRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }

    const gesture = gestureRef.current;
    if (gesture.kind === "pinch") {
      const points = [...touchPointsRef.current.values()];
      if (points.length < 2) return;
      const [a, b] = points;
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const rect = containerRef.current?.getBoundingClientRect();
      const zoom = clampZoom(gesture.startView.zoom * (distance / Math.max(1, gesture.startDistance)));
      const startMidLocal = { x: gesture.startMid.x - (rect?.left ?? 0), y: gesture.startMid.y - (rect?.top ?? 0) };
      const midLocal = { x: mid.x - (rect?.left ?? 0), y: mid.y - (rect?.top ?? 0) };
      const worldX = (startMidLocal.x - gesture.startView.x) / gesture.startView.zoom;
      const worldY = (startMidLocal.y - gesture.startView.y) / gesture.startView.zoom;
      applyView({ x: midLocal.x - worldX * zoom, y: midLocal.y - worldY * zoom, zoom });
      return;
    }
    if (gesture.kind === "none" || gesture.pointerId !== event.pointerId) {
      if (current.tool.tool === "connector" && gesture.kind === "none") {
        const hit = bindTargetAt(screenToWorld(event.clientX, event.clientY), latest.current.bindTargets.values());
        setHoverBind(hit?.id ?? null);
      }
      return;
    }
    const point = screenToWorld(event.clientX, event.clientY);
    const zoom = viewRef.current.zoom;
    const { ops } = current;

    if (gesture.kind === "pan") {
      applyView({ ...gesture.startView, x: gesture.startView.x + event.clientX - gesture.startX, y: gesture.startView.y + event.clientY - gesture.startY });
      return;
    }
    if (gesture.kind === "move") {
      const dxScreen = event.clientX - gesture.startX;
      const dyScreen = event.clientY - gesture.startY;
      if (!gesture.moved && Math.hypot(dxScreen, dyScreen) < 3) return;
      if (!gesture.moved) {
        gesture.moved = true;
        capture(event.pointerId);
        // Moving brings the moved things to the front.
        let top = maxZ(latest.current.layouts, latest.current.elements);
        gesture.startCards.forEach((layout, id) => gesture.startCards.set(id, { ...layout, z: ++top }));
        gesture.startElements.forEach((element, id) => {
          if (element.type !== "connector") gesture.startElements.set(id, { ...element, z: ++top });
        });
      }
      const dx = Math.round(dxScreen / zoom);
      const dy = Math.round(dyScreen / zoom);
      ops.transact(() => {
        gesture.startCards.forEach((layout, id) => ops.setLayout(id, { ...layout, x: layout.x + dx, y: layout.y + dy }));
        gesture.startElements.forEach((element) => {
          if (element.type === "connector") {
            const shift = (end: ConnectorEnd) => (end.bind ? end : { bind: null, x: end.x + dx, y: end.y + dy });
            ops.setElement({ ...element, end: shift(element.end), start: shift(element.start) });
          } else {
            ops.setElement({ ...element, x: element.x + dx, y: element.y + dy });
          }
        });
      });
      return;
    }
    if (gesture.kind === "resize") {
      const dx = (event.clientX - gesture.startX) / zoom;
      const dy = (event.clientY - gesture.startY) / zoom;
      if (gesture.startCard) {
        const next = resizeRect(gesture.startCard, gesture.handle, dx, dy, MIN_CARD_SIZE, false);
        ops.setLayout(gesture.id, { ...gesture.startCard, ...next });
      } else if (gesture.startElement && gesture.startElement.type !== "connector") {
        const start = gesture.startElement;
        const next = resizeRect(start, gesture.handle, dx, dy, { h: MIN_ELEMENT_SIZE, w: MIN_ELEMENT_SIZE }, event.shiftKey);
        if (start.type === "path") {
          const sx = next.w / Math.max(1, start.w);
          const sy = next.h / Math.max(1, start.h);
          ops.setElement({ ...start, ...next, points: start.points.map((value, index) => Math.round(value * (index % 2 ? sy : sx) * 10) / 10) });
        } else if (start.type === "text") {
          ops.setElement({ ...start, w: next.w, x: next.x });
        } else {
          ops.setElement({ ...start, ...next });
        }
      }
      return;
    }
    if (gesture.kind === "marquee") {
      const rect = rectFromPoints(gesture.origin, point);
      setMarquee(rect);
      const next = new Set(gesture.base);
      latest.current.layouts.forEach((layout, id) => {
        if (rectsIntersect(rect, layout)) next.add(id);
      });
      for (const element of latest.current.elements) {
        if (rectsIntersect(rect, elementBounds(element, latest.current.bindTargets))) next.add(element.id);
      }
      const previous = latest.current.selectedIds;
      if (next.size !== previous.size || [...next].some((id) => !previous.has(id))) current.onSelectionChange(next);
      return;
    }
    if (gesture.kind === "create") {
      setCreateDraft({ rect: rectFromPoints(gesture.origin, point), type: gesture.type });
      return;
    }
    if (gesture.kind === "connector") {
      const { hit, next } = connectorAt(gesture, point);
      setHoverBind(hit);
      if (gesture.existing) ops.setElement(next);
      else setConnectorDraft(next);
      return;
    }
    if (gesture.kind === "pen") {
      const last = gesture.points[gesture.points.length - 1];
      if (Math.hypot(point.x - last.x, point.y - last.y) * zoom < 2) return;
      gesture.points.push(point);
      setPenDraft([...gesture.points]);
    }
  };

  const finishGesture = (event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    touchPointsRef.current.delete(event.pointerId);
    const gesture = gestureRef.current;
    if (gesture.kind === "pinch") {
      if (touchPointsRef.current.size < 2) gestureRef.current = { kind: "none" };
      return;
    }
    if (gesture.kind === "none" || gesture.pointerId !== event.pointerId) return;
    gestureRef.current = { kind: "none" };
    if (containerRef.current?.hasPointerCapture(event.pointerId)) containerRef.current.releasePointerCapture(event.pointerId);
    const current = latest.current.props;
    const { ops } = current;
    const point = screenToWorld(event.clientX, event.clientY);
    setHoverBind(null);

    if (gesture.kind === "pan") {
      setPanning(spaceHeldRef.current);
      return;
    }
    if (gesture.kind === "marquee") {
      setMarquee(null);
      return;
    }
    if (cancelled) {
      setCreateDraft(null);
      setConnectorDraft(null);
      setPenDraft(null);
      return;
    }
    const z = maxZ(latest.current.layouts, latest.current.elements) + 1;
    const createdBy = current.meId;
    if (gesture.kind === "create") {
      setCreateDraft(null);
      const dragged = rectFromPoints(gesture.origin, point);
      const big = dragged.w * viewRef.current.zoom > 8 || dragged.h * viewRef.current.zoom > 8;
      const id = newElementId();
      let element: CanvasElement;
      if (gesture.type === "sticky") {
        const side = big ? Math.max(80, Math.max(dragged.w, dragged.h)) : STICKY_SIZE;
        const x = big ? dragged.x : Math.round(point.x - side / 2);
        const y = big ? dragged.y : Math.round(point.y - side / 2);
        element = { color: current.tool.stickyColor, createdBy, h: side, id, text: "", type: "sticky", w: side, x, y, z };
      } else if (gesture.type === "text") {
        const w = big ? Math.max(60, dragged.w) : 240;
        element = { color: "gray", createdBy, fontSize: 20, h: 30, id, text: "", type: "text", w, x: big ? dragged.x : Math.round(point.x), y: big ? dragged.y : Math.round(point.y - 15), z };
      } else {
        const w = big ? Math.max(MIN_ELEMENT_SIZE, dragged.w) : 160;
        const h = big ? Math.max(MIN_ELEMENT_SIZE, dragged.h) : 110;
        element = {
          color: current.tool.color,
          createdBy,
          h: Math.round(h),
          id,
          shape: current.tool.shape,
          text: "",
          type: "shape",
          w: Math.round(w),
          x: Math.round(big ? dragged.x : point.x - w / 2),
          y: Math.round(big ? dragged.y : point.y - h / 2),
          z,
        };
      }
      ops.setElement(element);
      current.onSelectionChange(new Set([id]));
      current.onToolChange({ tool: "select" });
      if (element.type !== "shape") current.onEditingChange(id);
      return;
    }
    if (gesture.kind === "connector") {
      setConnectorDraft(null);
      // Built from the release point, not the last rendered draft: on a quick
      // drag React has not rendered the final move yet, and the arrow would
      // miss (or not bind to) what it was dropped on.
      const { next: draft } = connectorAt(gesture, point);
      if (gesture.existing) {
        ops.setElement(draft);
        return;
      }
      const { end, start } = connectorPoints(draft, latest.current.bindTargets);
      if (Math.hypot(end.x - start.x, end.y - start.y) < 12 && !(draft.start.bind && draft.end.bind)) return;
      if (draft.start.bind && draft.start.bind === draft.end.bind) return;
      const id = newElementId();
      ops.setElement({ ...draft, createdBy, id, z });
      current.onSelectionChange(new Set([id]));
      return;
    }
    if (gesture.kind === "pen") {
      setPenDraft(null);
      if (gesture.points.length < 1) return;
      const strokeWidth = 4;
      const path = pathFromPoints(gesture.points, strokeWidth);
      ops.setElement({ ...path, color: current.tool.color, createdBy, id: newElementId(), strokeWidth, type: "path", z });
    }
  };

  const handleDoubleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (fromPortal(event)) return;
    const element = event.target as HTMLElement;
    if (element.closest("button, [role='menuitem'], [data-canvas-editing], [data-canvas-overlay]")) return;
    const current = latest.current.props;
    const elementId = element.closest<HTMLElement>("[data-element-id]")?.dataset.elementId;
    if (elementId) {
      const target_ = latest.current.elementMap.get(elementId);
      if (canEdit && target_ && (target_.type === "shape" || target_.type === "sticky" || target_.type === "text")) {
        current.onSelectionChange(new Set([elementId]));
        current.onEditingChange(elementId);
      }
      return;
    }
    const itemId = element.closest<HTMLElement>("[data-space-card]")?.dataset.itemId;
    if (itemId) {
      if (current.enteredId === itemId) return;
      current.onSelectionChange(new Set([itemId]));
      current.onEnter(itemId);
    }
  };

  const onTextChange = useCallback((id: string, text: string, height?: number) => {
    const element = latest.current.elementMap.get(id);
    if (!element || element.type === "connector" || element.type === "path") return;
    if (!latest.current.props.canEdit) return;
    const next = { ...element, text };
    if (height !== undefined && element.type === "text") next.h = height;
    if (next.text === element.text && next.h === element.h) return;
    latest.current.props.ops.setElement(next);
  }, []);
  const onEditDone = useCallback(() => {
    const current = latest.current;
    const id = current.props.editingId;
    const element = id ? current.elementMap.get(id) : null;
    current.props.onEditingChange(null);
    // An empty text box disappears when you leave it.
    if (element?.type === "text" && !element.text.trim()) current.props.ops.deleteElements([element.id]);
  }, []);

  const zoom = view.zoom;
  // Card content switches (live <-> thumbnail, PDF sharpness) only once a zoom
  // gesture settles, so pinching never remounts thirty editors mid-gesture.
  const [settledZoom, setSettledZoom] = useState(zoom);
  useEffect(() => {
    if (zoom === settledZoom) return;
    const timer = setTimeout(() => setSettledZoom(zoom), 220);
    return () => clearTimeout(timer);
  }, [settledZoom, zoom]);
  const margin = 400 / zoom;
  const visibleRect = {
    maxX: (size.w - view.x) / zoom + margin,
    maxY: (size.h - view.y) / zoom + margin,
    minX: -view.x / zoom - margin,
    minY: -view.y / zoom - margin,
  };
  // PDFs re-render sharper only at a few zoom steps, not on every frame.
  const renderScale = settledZoom > 2.5 ? 3 : settledZoom > 1.4 ? 2 : 1;

  // Cards whose live content should be mounted: on screen at a readable zoom
  // (and the one you are in). New ones mount a couple per frame, so a pan
  // that brings many cards into view does not freeze for one long task.
  const wantedLive = new Set<string>();
  if (renderCardBody) {
    for (const item of items) {
      const layout = layouts.get(item.id);
      if (!layout) continue;
      const onScreen =
        layout.x < visibleRect.maxX && layout.x + layout.w > visibleRect.minX && layout.y < visibleRect.maxY && layout.y + layout.h > visibleRect.minY;
      if ((onScreen && settledZoom >= LIVE_ZOOM) || item.id === enteredId) wantedLive.add(item.id);
    }
  }
  const wantedKey = [...wantedLive].sort().join(",");
  const [liveIds, setLiveIds] = useState<ReadonlySet<string>>(() => new Set());
  const liveRef = useRef(liveIds);
  useEffect(() => {
    const wanted = new Set(wantedKey ? wantedKey.split(",") : []);
    let frame = 0;
    const step = () => {
      const current = liveRef.current;
      const next = new Set([...current].filter((id) => wanted.has(id)));
      let added = 0;
      for (const id of wanted) {
        if (added >= MOUNTS_PER_FRAME) break;
        if (!next.has(id)) {
          next.add(id);
          added += 1;
        }
      }
      if (added || next.size !== current.size) {
        liveRef.current = next;
        setLiveIds(next);
      }
      if ([...wanted].some((id) => !next.has(id))) frame = requestAnimationFrame(step);
    };
    step();
    return () => cancelAnimationFrame(frame);
  }, [wantedKey]);
  let gridSize = 24 * zoom;
  while (gridSize < 14) gridSize *= 2;

  // Selection outline and handles.
  const selectedRects: Array<{ id: string; rect: SpaceRect }> = [];
  selectedIds.forEach((id) => {
    const card = layouts.get(id);
    if (card) {
      selectedRects.push({ id, rect: card });
      return;
    }
    const element = elementMap.get(id);
    if (element && element.type !== "connector") selectedRects.push({ id, rect: elementBounds(element, bindTargets) });
  });
  const single = selectedIds.size === 1 ? [...selectedIds][0] : null;
  const singleElement = single ? elementMap.get(single) : undefined;
  const singleConnector = singleElement?.type === "connector" ? singleElement : null;
  const selectionBox = (() => {
    const rects: SpaceRect[] = [...selectedRects.map((entry) => entry.rect)];
    selectedIds.forEach((id) => {
      const element = elementMap.get(id);
      if (element?.type === "connector") rects.push(elementBounds(element, bindTargets));
    });
    if (!rects.length) return null;
    const minX = Math.min(...rects.map((rect) => rect.x));
    const minY = Math.min(...rects.map((rect) => rect.y));
    const maxX = Math.max(...rects.map((rect) => rect.x + rect.w));
    const maxY = Math.max(...rects.map((rect) => rect.y + rect.h));
    return { h: maxY - minY, w: maxX - minX, x: minX, y: minY };
  })();
  const handleSize = 10 / zoom;
  const commentCursor =
    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M4 4h16v12H9l-5 4z' fill='%23D92D33' stroke='white' stroke-width='1.5'/></svg>\") 4 20, crosshair";
  const cursor = panning
    ? "grabbing"
    : tool.tool === "hand"
      ? "grab"
      : tool.tool === "select"
        ? "default"
        : tool.tool === "comment"
          ? commentCursor
          : "crosshair";
  const hoverTarget = hoverBind ? bindTargets.get(hoverBind) : null;

  return (
    <div
      aria-label="Space canvas"
      className={cn(
        "relative isolate size-full touch-none overflow-hidden bg-surface-1 outline-none select-none dark:bg-background",
        className,
      )}
      data-testid="space-canvas"
      data-tool={tool.tool}
      onDoubleClick={handleDoubleClick}
      onDragLeave={() => setDropping(false)}
      onDragOver={(event) => {
        if (!canEdit || !onDropFiles || !event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        setDropping(true);
      }}
      onDrop={(event) => {
        setDropping(false);
        if (!canEdit || !onDropFiles) return;
        const files = [...event.dataTransfer.files];
        if (files.length === 0) return;
        event.preventDefault();
        onDropFiles(files, screenToWorld(event.clientX, event.clientY));
      }}
      onPointerCancel={(event) => finishGesture(event, true)}
      onPointerDown={handlePointerDown}
      onPointerDownCapture={handlePointerDownCapture}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") latest.current.props.onCursor(null);
      }}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => finishGesture(event, false)}
      ref={containerRef}
      role="application"
      style={{
        backgroundImage: "radial-gradient(circle, var(--border-prominent) 1px, transparent 1.2px)",
        backgroundPosition: `${view.x}px ${view.y}px`,
        backgroundSize: `${gridSize}px ${gridSize}px`,
        cursor,
      }}
      tabIndex={-1}
    >
      <div
        className={cn("absolute left-0 top-0 origin-top-left", animating && "transition-transform duration-300 ease-out motion-reduce:transition-none")}
        data-canvas-world=""
        onTransitionEnd={() => setAnimating(false)}
        style={{ transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${zoom})` }}
      >
        {items.map((item) => {
          const layout = layouts.get(item.id);
          if (!layout) return null;
          const visible =
            layout.x < visibleRect.maxX && layout.x + layout.w > visibleRect.minX && layout.y < visibleRect.maxY && layout.y + layout.h > visibleRect.minY;
          return (
            <SpaceCard
              body={renderCardBody && (liveIds.has(item.id) || enteredId === item.id) ? renderCardBody(item, layout, enteredId === item.id, renderScale) : null}
              canEdit={canEdit}
              commentCount={commentCounts?.[item.id] ?? 0}
              entered={enteredId === item.id}
              flash={flashId === item.id}
              item={item}
              key={item.id}
              layout={layout}
              onMenu={onCardMenu}
              onRename={onRename}
              renaming={renamingId === item.id}
              openers={openers.get(item.id)}
              selected={selectedIds.has(item.id)}
              target={target}
              visible={visible}
              zoomedOut={settledZoom < 0.45}
            />
          );
        })}
        {elements.map((element) => (
          <ElementView
            editing={editingId === element.id}
            element={element}
            key={element.id}
            onEditDone={onEditDone}
            onTextChange={onTextChange}
            selected={selectedIds.has(element.id)}
            targets={bindTargets}
          />
        ))}
        {connectorDraft ? <ConnectorView connector={connectorDraft} draft selected={false} targets={bindTargets} /> : null}
        {penDraft ? <DraftPath color={tool.color} points={penDraft} width={4} /> : null}
        {createDraft ? (
          <div
            className={cn(
              "pointer-events-none absolute border-2 border-primary/70 bg-primary/5",
              createDraft.type === "shape" && tool.shape === "ellipse" && "rounded-[50%]",
              createDraft.type === "shape" && tool.shape === "rect" && "rounded-[10px]",
            )}
            style={{ height: createDraft.rect.h, left: createDraft.rect.x, top: createDraft.rect.y, width: createDraft.rect.w, zIndex: 1_000_001 }}
          />
        ) : null}
        {hoverTarget ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute rounded-xl border-2 border-primary/60"
            style={{ height: hoverTarget.h + 8, left: hoverTarget.x - 4, top: hoverTarget.y - 4, width: hoverTarget.w + 8, zIndex: 1_000_002 }}
          />
        ) : null}

        {/* Selection: one outline per selected thing, plus handles. */}
        {selectedRects.map(({ id, rect }) => (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute border-primary"
            key={`sel-${id}`}
            style={{ borderWidth: 1.5 / zoom, height: rect.h, left: rect.x, top: rect.y, width: rect.w, zIndex: 1_000_003 }}
          />
        ))}
        {selectedIds.size > 1 && selectionBox ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute border-dashed border-primary/60"
            style={{ borderWidth: 1 / zoom, height: selectionBox.h + 12 / zoom, left: selectionBox.x - 6 / zoom, top: selectionBox.y - 6 / zoom, width: selectionBox.w + 12 / zoom, zIndex: 1_000_003 }}
          />
        ) : null}
        {canEdit && single && selectedRects.length === 1 && enteredId !== single && editingId !== single
          ? (["nw", "ne", "sw", "se"] as Handle[]).map((handle) => {
              const rect = selectedRects[0].rect;
              const left = handle.endsWith("w") ? rect.x : rect.x + rect.w;
              const top = handle.startsWith("n") ? rect.y : rect.y + rect.h;
              return (
                <div
                  className={cn(
                    "absolute rounded-[3px] border-primary bg-white",
                    handle === "nw" || handle === "se" ? "cursor-nwse-resize" : "cursor-nesw-resize",
                  )}
                  data-handle={handle}
                  data-target={single}
                  data-testid={`space-handle-${handle}`}
                  key={handle}
                  style={{ borderWidth: 1.5 / zoom, height: handleSize, left: left - handleSize / 2, top: top - handleSize / 2, width: handleSize, zIndex: 1_000_004 }}
                />
              );
            })
          : null}
        {canEdit && singleConnector
          ? (["start", "end"] as const).map((which) => {
              const points = connectorPoints(singleConnector, bindTargets);
              const at = points[which];
              const radius = 7 / zoom;
              return (
                <div
                  className="absolute cursor-move rounded-full border-primary bg-white"
                  data-handle={which}
                  data-target={singleConnector.id}
                  data-testid={`space-connector-${which}`}
                  key={which}
                  style={{ borderWidth: 2 / zoom, height: radius * 2, left: at.x - radius, top: at.y - radius, width: radius * 2, zIndex: 1_000_004 }}
                />
              );
            })
          : null}
        {marquee ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute border-primary bg-primary/8"
            data-testid="space-marquee"
            style={{ borderWidth: 1 / zoom, height: marquee.h, left: marquee.x, top: marquee.y, width: marquee.w, zIndex: 1_000_005 }}
          />
        ) : null}
        {remoteCursors.map((cursor_) => (
          <RemoteCursorMark cursor={cursor_} key={cursor_.clientId} zoom={zoom} />
        ))}
      </div>
      {selectionBox && selectionToolbar && !marquee && gestureRef.current.kind !== "move"
        ? selectionToolbar({
            bottom: (selectionBox.y + selectionBox.h) * zoom + view.y,
            left: selectionBox.x * zoom + view.x,
            right: (selectionBox.x + selectionBox.w) * zoom + view.x,
            top: selectionBox.y * zoom + view.y,
          })
        : null}
      {followColor ? <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 border-[3px]" style={{ borderColor: followColor }} /> : null}
      {dropping ? (
        <div className="pointer-events-none absolute inset-3 z-10 flex items-center justify-center rounded-2xl border-2 border-dashed border-primary bg-primary/5 text-sm font-medium text-primary">
          Drop to add to the Space
        </div>
      ) : null}
    </div>
  );
});

const RemoteCursorMark = memo(function RemoteCursorMark({ cursor, zoom }: { cursor: RemoteCursor; zoom: number }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-[2000000] transition-transform duration-[90ms] ease-linear motion-reduce:transition-none"
      data-testid="space-remote-cursor"
      style={{ transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0) scale(${1 / zoom})`, transformOrigin: "0 0" }}
    >
      <svg fill="none" height="20" viewBox="0 0 16 20" width="16">
        <path
          d="M1 1.5v15.2c0 .5.6.7.9.3l3.6-4.1c.1-.1.3-.2.4-.2h5.6c.5 0 .7-.6.4-.9L1.9 1.1C1.5.8 1 1 1 1.5Z"
          fill={cursor.color}
          stroke="white"
          strokeWidth="1.2"
        />
      </svg>
      <span className="absolute left-3.5 top-4 whitespace-nowrap rounded-md px-1.5 py-0.5 text-xs font-medium text-white shadow-sm" style={{ backgroundColor: cursor.color }}>
        {cursor.name}
      </span>
    </div>
  );
});
