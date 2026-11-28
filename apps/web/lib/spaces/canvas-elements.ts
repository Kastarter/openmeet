/**
 * Canvas elements drawn on a Space next to the file cards: shapes, sticky
 * notes, text, pen strokes and connectors (arrows and lines). They live in the
 * canvas Yjs document (map "elements", id -> plain object), so they sync and
 * persist with the card layout and undo per person through Y.UndoManager.
 * Pure: shared by the browser and tests.
 */

import type { SpaceRect } from "./shared";

export type ShapeKind = "rect" | "ellipse" | "diamond";

export const ELEMENT_COLORS = ["gray", "red", "orange", "yellow", "green", "blue", "purple", "pink"] as const;
export type ElementColor = (typeof ELEMENT_COLORS)[number];

export interface ConnectorEnd {
  /** Card or shape id the end is attached to; it follows that box. */
  bind: string | null;
  x: number;
  y: number;
}

interface ElementBase {
  createdBy?: string;
  id: string;
  z: number;
}

export interface ShapeElement extends ElementBase {
  color: ElementColor;
  h: number;
  shape: ShapeKind;
  text: string;
  type: "shape";
  w: number;
  x: number;
  y: number;
}

export interface StickyElement extends ElementBase {
  color: ElementColor;
  h: number;
  text: string;
  type: "sticky";
  w: number;
  x: number;
  y: number;
}

export interface TextElement extends ElementBase {
  color: ElementColor;
  fontSize: number;
  h: number;
  text: string;
  type: "text";
  w: number;
  x: number;
  y: number;
}

export interface PathElement extends ElementBase {
  color: ElementColor;
  h: number;
  /** Flat [x0, y0, x1, y1, ...] relative to x, y. */
  points: number[];
  strokeWidth: number;
  type: "path";
  w: number;
  x: number;
  y: number;
}

export interface ConnectorElement extends ElementBase {
  arrow: boolean;
  color: ElementColor;
  end: ConnectorEnd;
  start: ConnectorEnd;
  type: "connector";
}

export type CanvasElement = ConnectorElement | PathElement | ShapeElement | StickyElement | TextElement;
export type BoxElement = ShapeElement | StickyElement | TextElement | PathElement;

export const STICKY_SIZE = 200;
export const MIN_ELEMENT_SIZE = 16;
const LIMIT = 1_000_000;
const MAX_TEXT = 4000;
const MAX_POINTS = 4000;

function finite(value: unknown, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? Math.min(LIMIT, Math.max(-LIMIT, value)) : fallback;
}

function size(value: unknown, fallback: number) {
  return Math.min(4000, Math.max(MIN_ELEMENT_SIZE, finite(value, fallback)));
}

function color(value: unknown, fallback: ElementColor): ElementColor {
  return ELEMENT_COLORS.includes(value as ElementColor) ? (value as ElementColor) : fallback;
}

function text(value: unknown) {
  return typeof value === "string" ? value.slice(0, MAX_TEXT) : "";
}

function end(value: unknown): ConnectorEnd {
  const record = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  return {
    bind: typeof record.bind === "string" && record.bind.length <= 64 ? record.bind : null,
    x: finite(record.x),
    y: finite(record.y),
  };
}

/** Reads one stored element defensively; anything malformed is dropped. */
export function sanitizeElement(id: string, value: unknown): CanvasElement | null {
  if (!value || typeof value !== "object" || id.length > 64) return null;
  const record = value as Record<string, unknown>;
  const z = Math.round(finite(record.z));
  const createdBy = typeof record.createdBy === "string" ? record.createdBy.slice(0, 64) : undefined;
  const box = { h: size(record.h, 100), w: size(record.w, 100), x: finite(record.x), y: finite(record.y) };
  switch (record.type) {
    case "shape":
      return {
        ...box,
        color: color(record.color, "blue"),
        createdBy,
        id,
        shape: record.shape === "ellipse" || record.shape === "diamond" ? record.shape : "rect",
        text: text(record.text),
        type: "shape",
        z,
      };
    case "sticky":
      return { ...box, color: color(record.color, "yellow"), createdBy, id, text: text(record.text), type: "sticky", z };
    case "text":
      return {
        ...box,
        color: color(record.color, "gray"),
        createdBy,
        fontSize: Math.min(96, Math.max(10, finite(record.fontSize, 18))),
        id,
        text: text(record.text),
        type: "text",
        z,
      };
    case "path": {
      const points = Array.isArray(record.points)
        ? record.points.slice(0, MAX_POINTS * 2).map((point) => finite(point))
        : [];
      if (points.length < 2) return null;
      return {
        ...box,
        color: color(record.color, "gray"),
        createdBy,
        id,
        points: points.length % 2 ? points.slice(0, -1) : points,
        strokeWidth: Math.min(32, Math.max(1, finite(record.strokeWidth, 3))),
        type: "path",
        z,
      };
    }
    case "connector":
      return {
        arrow: record.arrow !== false,
        color: color(record.color, "gray"),
        createdBy,
        end: end(record.end),
        id,
        start: end(record.start),
        type: "connector",
        z,
      };
    default:
      return null;
  }
}

export function newElementId() {
  const bytes = new Uint8Array(9);
  crypto.getRandomValues(bytes);
  return `el_${[...bytes].map((byte) => byte.toString(36).padStart(2, "0")).join("").slice(0, 16)}`;
}

/** Boxes connectors can attach to: cards and shapes (with their outline kind). */
export interface BindTarget extends SpaceRect {
  id: string;
  shape: ShapeKind;
  z: number;
}

function center(rect: SpaceRect) {
  return { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
}

/**
 * Where a ray from the centre of `target` towards `toward` leaves its outline,
 * pushed out by `gap` so arrowheads do not touch the box.
 */
export function outlinePoint(target: BindTarget, toward: { x: number; y: number }, gap = 6) {
  const c = center(target);
  const dx = toward.x - c.x;
  const dy = toward.y - c.y;
  if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) return c;
  const a = target.w / 2;
  const b = target.h / 2;
  let t: number;
  if (target.shape === "ellipse") {
    t = 1 / Math.sqrt((dx * dx) / (a * a) + (dy * dy) / (b * b));
  } else if (target.shape === "diamond") {
    t = 1 / (Math.abs(dx) / a + Math.abs(dy) / b);
  } else {
    t = Math.min(Math.abs(dx) > 0 ? a / Math.abs(dx) : Infinity, Math.abs(dy) > 0 ? b / Math.abs(dy) : Infinity);
  }
  const length = Math.hypot(dx, dy);
  const extra = gap / length;
  return { x: c.x + dx * (t + extra), y: c.y + dy * (t + extra) };
}

/** Both visible endpoints of a connector, following the boxes it is attached to. */
export function connectorPoints(connector: ConnectorElement, targets: Map<string, BindTarget>) {
  const startTarget = connector.start.bind ? targets.get(connector.start.bind) : undefined;
  const endTarget = connector.end.bind ? targets.get(connector.end.bind) : undefined;
  const rawStart = startTarget ? center(startTarget) : connector.start;
  const rawEnd = endTarget ? center(endTarget) : connector.end;
  const start = startTarget ? outlinePoint(startTarget, rawEnd) : { x: rawStart.x, y: rawStart.y };
  const finish = endTarget ? outlinePoint(endTarget, rawStart) : { x: rawEnd.x, y: rawEnd.y };
  return { end: finish, start };
}

/** Topmost bind target under a world point, ignoring `exclude`. */
export function bindTargetAt(point: { x: number; y: number }, targets: Iterable<BindTarget>, exclude?: string | null) {
  let best: BindTarget | null = null;
  for (const target of targets) {
    if (target.id === exclude) continue;
    if (point.x < target.x || point.x > target.x + target.w || point.y < target.y || point.y > target.y + target.h) continue;
    if (!best || target.z >= best.z) best = target;
  }
  return best;
}

export function elementBounds(element: CanvasElement, targets: Map<string, BindTarget>): SpaceRect {
  if (element.type === "connector") {
    const { end: finish, start } = connectorPoints(element, targets);
    const x = Math.min(start.x, finish.x);
    const y = Math.min(start.y, finish.y);
    return { h: Math.abs(finish.y - start.y), w: Math.abs(finish.x - start.x), x, y };
  }
  return { h: element.h, w: element.w, x: element.x, y: element.y };
}

export function rectsIntersect(a: SpaceRect, b: SpaceRect) {
  return a.x <= b.x + b.w && b.x <= a.x + a.w && a.y <= b.y + b.h && b.y <= a.y + a.h;
}

/** Normalises a drag from one corner to another into a rect. */
export function rectFromPoints(a: { x: number; y: number }, b: { x: number; y: number }): SpaceRect {
  return { h: Math.abs(b.y - a.y), w: Math.abs(b.x - a.x), x: Math.min(a.x, b.x), y: Math.min(a.y, b.y) };
}

/** Pen points in world coordinates -> a path element's box and relative points. */
export function pathFromPoints(points: Array<{ x: number; y: number }>, strokeWidth: number) {
  const pad = strokeWidth;
  const minX = Math.min(...points.map((point) => point.x)) - pad;
  const minY = Math.min(...points.map((point) => point.y)) - pad;
  const maxX = Math.max(...points.map((point) => point.x)) + pad;
  const maxY = Math.max(...points.map((point) => point.y)) + pad;
  return {
    h: Math.max(MIN_ELEMENT_SIZE, maxY - minY),
    points: points.flatMap((point) => [Math.round((point.x - minX) * 10) / 10, Math.round((point.y - minY) * 10) / 10]),
    w: Math.max(MIN_ELEMENT_SIZE, maxX - minX),
    x: minX,
    y: minY,
  };
}

/** A smooth SVG path through pen points (quadratic curves through midpoints). */
export function smoothPath(points: number[], scaleX = 1, scaleY = 1) {
  if (points.length < 2) return "";
  const at = (index: number) => ({ x: points[index * 2] * scaleX, y: points[index * 2 + 1] * scaleY });
  const count = points.length / 2;
  const first = at(0);
  if (count === 1) return `M${first.x} ${first.y}l0.01 0`;
  let d = `M${first.x.toFixed(1)} ${first.y.toFixed(1)}`;
  for (let index = 1; index < count - 1; index += 1) {
    const current = at(index);
    const next = at(index + 1);
    d += `Q${current.x.toFixed(1)} ${current.y.toFixed(1)} ${((current.x + next.x) / 2).toFixed(1)} ${((current.y + next.y) / 2).toFixed(1)}`;
  }
  const last = at(count - 1);
  d += `L${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

/** Copies of elements moved by an offset, with fresh ids and connectors re-bound inside the copy. */
export function duplicateElements(elements: CanvasElement[], offset: { x: number; y: number }, maxZ: number) {
  const ids = new Map(elements.map((element) => [element.id, newElementId()]));
  return elements.map((element, index): CanvasElement => {
    const id = ids.get(element.id)!;
    const z = maxZ + 1 + index;
    if (element.type === "connector") {
      const moveEnd = (value: ConnectorEnd): ConnectorEnd => {
        const bound = value.bind ? ids.get(value.bind) : undefined;
        return bound ? { bind: bound, x: value.x + offset.x, y: value.y + offset.y } : { bind: null, x: value.x + offset.x, y: value.y + offset.y };
      };
      return { ...element, end: moveEnd(element.end), id, start: moveEnd(element.start), z };
    }
    return { ...element, id, x: element.x + offset.x, y: element.y + offset.y, z };
  });
}

export const CANVAS_CLIPBOARD_PREFIX = "openmeet-canvas:";
