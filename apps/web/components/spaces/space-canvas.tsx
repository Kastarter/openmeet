"use client";

import { cn } from "@openmeet/ui";
import {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

import { MIN_CARD_SIZE, type SpaceRect } from "@/lib/spaces/shared";
import type { SpaceItemDto } from "@/lib/spaces/types";

import type { SpaceApiTarget } from "./api";
import type { PresenceUser } from "./collab";
import { SpaceCard, type CardMenuAction } from "./space-card";

/**
 * The infinite canvas. Our own pan/zoom (no tldraw): screen = world * zoom +
 * offset. Trackpad two-finger scroll pans and pinch zooms (ctrl+wheel), the
 * mouse wheel pans and ctrl/cmd+wheel zooms, dragging empty canvas (or with
 * space held, or the middle button) pans, and two fingers pinch on touch
 * screens. Cards move and resize for editors; every change goes straight into
 * the canvas Yjs document so others see it live.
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

export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 4;

function clampZoom(zoom: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
}

type Gesture =
  | { kind: "none" }
  | { kind: "pan"; pointerId: number; startView: CanvasView; startX: number; startY: number; moved: boolean }
  | {
      id: string;
      kind: "move" | "resize";
      moved: boolean;
      pointerId: number;
      startRect: CardLayout;
      startX: number;
      startY: number;
    }
  | { kind: "pinch"; startDistance: number; startMid: { x: number; y: number }; startView: CanvasView };

interface SpaceCanvasProps {
  canEdit: boolean;
  /** Open comment threads per card. */
  commentCounts?: Record<string, number>;
  className?: string;
  /** Border colour while following someone. */
  followColor?: string | null;
  items: SpaceItemDto[];
  layouts: Map<string, CardLayout>;
  onBringToFront: (id: string) => void;
  onCardMenu: (id: string, action: CardMenuAction) => void;
  onCursor: (point: { x: number; y: number } | null) => void;
  onDropFiles?: (files: File[], at: { x: number; y: number }) => void;
  onLayoutChange: (id: string, layout: CardLayout) => void;
  onOpen: (id: string) => void;
  onSelect: (id: string | null) => void;
  /** Any pan or zoom the person did themselves (stops following). */
  onUserGesture?: () => void;
  onViewChange?: (view: CanvasView, size: { h: number; w: number }) => void;
  openers: Map<string, PresenceUser[]>;
  remoteCursors: RemoteCursor[];
  selectedId: string | null;
  target: SpaceApiTarget;
}

export const SpaceCanvas = forwardRef<CanvasHandle, SpaceCanvasProps>(function SpaceCanvas(
  {
    canEdit,
    className,
    commentCounts,
    followColor,
    items,
    layouts,
    onBringToFront,
    onCardMenu,
    onCursor,
    onDropFiles,
    onLayoutChange,
    onOpen,
    onSelect,
    onUserGesture,
    onViewChange,
    openers,
    remoteCursors,
    selectedId,
    target,
  },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [view, setViewState] = useState<CanvasView>({ x: 80, y: 80, zoom: 1 });
  const viewRef = useRef(view);
  const [animating, setAnimating] = useState(false);
  const [size, setSize] = useState({ h: 0, w: 0 });
  const gestureRef = useRef<Gesture>({ kind: "none" });
  const touchPointsRef = useRef(new Map<number, { x: number; y: number }>());
  const spaceHeldRef = useRef(false);
  const [panning, setPanning] = useState(false);
  const [dropping, setDropping] = useState(false);
  const layoutsRef = useRef(layouts);
  useEffect(() => {
    layoutsRef.current = layouts;
  });
  const callbacksRef = useRef({ onCursor, onLayoutChange, onUserGesture, onViewChange });
  useEffect(() => {
    callbacksRef.current = { onCursor, onLayoutChange, onUserGesture, onViewChange };
  });

  const applyView = useCallback((next: CanvasView, animate = false) => {
    const clamped = { ...next, zoom: clampZoom(next.zoom) };
    viewRef.current = clamped;
    setAnimating(animate);
    setViewState(clamped);
  }, []);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    callbacksRef.current.onViewChange?.(view, size);
  }, [view, size]);

  useLayoutEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      setSize({ h: element.clientHeight, w: element.clientWidth });
    });
    observer.observe(element);
    setSize({ h: element.clientHeight, w: element.clientWidth });
    return () => observer.disconnect();
  }, []);

  const screenToWorld = useCallback((clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    const current = viewRef.current;
    const x = clientX - (rect?.left ?? 0);
    const y = clientY - (rect?.top ?? 0);
    return { x: (x - current.x) / current.zoom, y: (y - current.y) / current.zoom };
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
      const zoom = clampZoom(
        Math.min(
          options.maxZoom ?? 1,
          (width - padding * 2) / Math.max(1, rect.w),
          (height - padding * 2) / Math.max(1, rect.h),
        ),
      );
      applyView(
        {
          x: width / 2 - (rect.x + rect.w / 2) * zoom,
          y: height / 2 - (rect.y + rect.h / 2) * zoom,
          zoom,
        },
        options.animate,
      );
    },
    [applyView],
  );

  const fitAll = useCallback(
    (options: { animate?: boolean } = {}) => {
      const rects = [...layoutsRef.current.values()];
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
        return {
          x: ((element?.clientWidth ?? 0) / 2 - current.x) / current.zoom,
          y: ((element?.clientHeight ?? 0) / 2 - current.y) / current.zoom,
        };
      },
      zoomBy: (factor) => {
        const element = containerRef.current;
        zoomAt((element?.clientWidth ?? 0) / 2, (element?.clientHeight ?? 0) / 2, factor);
      },
    }),
    [applyView, centerOn, fitAll, screenToWorld, zoomAt],
  );

  // Wheel: non-passive so pinch-to-zoom never zooms the whole page.
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const handleWheel = (event: WheelEvent) => {
      if ((event.target as HTMLElement).closest("[data-canvas-scroll]")) return;
      event.preventDefault();
      callbacksRef.current.onUserGesture?.();
      const rect = element.getBoundingClientRect();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rect.height : 1;
      if (event.ctrlKey || event.metaKey) {
        const factor = Math.exp(-event.deltaY * unit * 0.0085);
        zoomAt(event.clientX - rect.left, event.clientY - rect.top, factor);
        return;
      }
      const current = viewRef.current;
      const dx = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
      const dy = event.shiftKey && !event.deltaX ? 0 : event.deltaY;
      applyView({ ...current, x: current.x - dx * unit, y: current.y - dy * unit });
    };
    // Safari pinch gestures arrive as gesture events, not ctrl+wheel.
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
    const isTyping = (target: EventTarget | null) =>
      target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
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

  const startPan = (event: ReactPointerEvent) => {
    gestureRef.current = {
      kind: "pan",
      moved: false,
      pointerId: event.pointerId,
      startView: viewRef.current,
      startX: event.clientX,
      startY: event.clientY,
    };
    containerRef.current?.setPointerCapture(event.pointerId);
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
      callbacksRef.current.onUserGesture?.();
      event.stopPropagation();
      event.preventDefault();
    }
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (gestureRef.current.kind === "pinch") return;
    const onCard = (event.target as HTMLElement).closest("[data-space-card]");
    const interactive = (event.target as HTMLElement).closest("button, input, a, [role='menuitem']");
    if (event.button === 1 || spaceHeldRef.current || (!onCard && event.button === 0)) {
      if (interactive && !spaceHeldRef.current && event.button !== 1) return;
      event.preventDefault();
      if (!onCard) onSelect(null);
      callbacksRef.current.onUserGesture?.();
      startPan(event);
    }
  };

  const startCardGesture = useCallback(
    (id: string, event: ReactPointerEvent, kind: "move" | "resize") => {
      if (event.button !== 0 || spaceHeldRef.current) return;
      if (event.pointerType === "touch" && touchPointsRef.current.size > 1) return;
      const layout = layoutsRef.current.get(id);
      onSelect(id);
      if (!canEdit || !layout) return;
      event.stopPropagation();
      gestureRef.current = {
        id,
        kind,
        moved: false,
        pointerId: event.pointerId,
        startRect: layout,
        startX: event.clientX,
        startY: event.clientY,
      };
      // Pointer capture waits for real movement, so clicks and double clicks
      // still reach the card.
    },
    [canEdit, onSelect],
  );

  const lastCursorRef = useRef(0);
  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch") {
      const now = performance.now();
      if (now - lastCursorRef.current > 33) {
        lastCursorRef.current = now;
        callbacksRef.current.onCursor(screenToWorld(event.clientX, event.clientY));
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
    if (gesture.kind === "none" || gesture.pointerId !== event.pointerId) return;
    const dx = event.clientX - gesture.startX;
    const dy = event.clientY - gesture.startY;
    if (!gesture.moved && Math.hypot(dx, dy) < 3) return;
    if (!gesture.moved && gesture.kind !== "pan") {
      onBringToFront(gesture.id);
      containerRef.current?.setPointerCapture(event.pointerId);
    }
    gesture.moved = true;
    if (gesture.kind === "pan") {
      applyView({ ...gesture.startView, x: gesture.startView.x + dx, y: gesture.startView.y + dy });
      return;
    }
    const zoom = viewRef.current.zoom;
    const current = layoutsRef.current.get(gesture.id) ?? gesture.startRect;
    if (gesture.kind === "move") {
      callbacksRef.current.onLayoutChange(gesture.id, {
        ...current,
        x: Math.round(gesture.startRect.x + dx / zoom),
        y: Math.round(gesture.startRect.y + dy / zoom),
      });
    } else {
      callbacksRef.current.onLayoutChange(gesture.id, {
        ...current,
        h: Math.round(Math.max(MIN_CARD_SIZE.h, gesture.startRect.h + dy / zoom)),
        w: Math.round(Math.max(MIN_CARD_SIZE.w, gesture.startRect.w + dx / zoom)),
      });
    }
  };

  const endGesture = (event: ReactPointerEvent<HTMLDivElement>) => {
    touchPointsRef.current.delete(event.pointerId);
    const gesture = gestureRef.current;
    if (gesture.kind === "pinch") {
      if (touchPointsRef.current.size < 2) gestureRef.current = { kind: "none" };
      return;
    }
    if (gesture.kind !== "none" && gesture.pointerId === event.pointerId) {
      gestureRef.current = { kind: "none" };
      if (containerRef.current?.hasPointerCapture(event.pointerId)) {
        containerRef.current.releasePointerCapture(event.pointerId);
      }
      if (gesture.kind === "pan") setPanning(spaceHeldRef.current);
    }
  };

  const zoom = view.zoom;
  const margin = 400 / zoom;
  const visibleRect = {
    maxX: (size.w - view.x) / zoom + margin,
    maxY: (size.h - view.y) / zoom + margin,
    minX: -view.x / zoom - margin,
    minY: -view.y / zoom - margin,
  };
  let gridSize = 24 * zoom;
  while (gridSize < 14) gridSize *= 2;

  return (
    <div
      aria-label="Space canvas"
      className={cn(
        "relative isolate size-full touch-none overflow-hidden bg-surface-1 outline-none select-none dark:bg-background",
        panning ? "cursor-grabbing" : "cursor-default",
        className,
      )}
      data-testid="space-canvas"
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
      onPointerCancel={endGesture}
      onPointerDown={handlePointerDown}
      onPointerDownCapture={handlePointerDownCapture}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") callbacksRef.current.onCursor(null);
      }}
      onPointerMove={handlePointerMove}
      onPointerUp={endGesture}
      ref={containerRef}
      role="application"
      style={{
        backgroundImage: "radial-gradient(circle, var(--border-prominent) 1px, transparent 1.2px)",
        backgroundPosition: `${view.x}px ${view.y}px`,
        backgroundSize: `${gridSize}px ${gridSize}px`,
      }}
      tabIndex={-1}
    >
      <div
        className={cn(
          "absolute left-0 top-0 origin-top-left",
          animating && "transition-transform duration-300 ease-out motion-reduce:transition-none",
        )}
        onTransitionEnd={() => setAnimating(false)}
        style={{ transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${zoom})` }}
      >
        {items.map((item) => {
          const layout = layouts.get(item.id);
          if (!layout) return null;
          const visible =
            layout.x < visibleRect.maxX
            && layout.x + layout.w > visibleRect.minX
            && layout.y < visibleRect.maxY
            && layout.y + layout.h > visibleRect.minY;
          return (
            <SpaceCard
              canEdit={canEdit}
              commentCount={commentCounts?.[item.id] ?? 0}
              item={item}
              key={item.id}
              layout={layout}
              onGestureStart={startCardGesture}
              onMenu={onCardMenu}
              onOpen={onOpen}
              openers={openers.get(item.id)}
              selected={selectedId === item.id}
              target={target}
              visible={visible}
              zoomedOut={zoom < 0.45}
            />
          );
        })}
        {remoteCursors.map((cursor) => (
          <RemoteCursorMark cursor={cursor} key={cursor.clientId} zoom={zoom} />
        ))}
      </div>
      {followColor ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 border-[3px]"
          style={{ borderColor: followColor }}
        />
      ) : null}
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
      className="pointer-events-none absolute left-0 top-0 z-[100000] transition-transform duration-[90ms] ease-linear motion-reduce:transition-none"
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
      <span
        className="absolute left-3.5 top-4 whitespace-nowrap rounded-md px-1.5 py-0.5 text-xs font-medium text-white shadow-sm"
        style={{ backgroundColor: cursor.color }}
      >
        {cursor.name}
      </span>
    </div>
  );
});
