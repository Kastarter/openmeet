"use client";

import { cn } from "@openmeet/ui";
import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";

import {
  type BindTarget,
  type CanvasElement,
  type ConnectorElement,
  connectorPoints,
  smoothPath,
} from "@/lib/spaces/canvas-elements";

/**
 * How shapes, stickies, text, pen strokes and connectors draw on the canvas.
 * They sit in the same world layer as the cards (same z order). Pointer input
 * is handled by the canvas through data-element-id; only the text editor
 * takes its own events.
 */

function EditableText({
  className,
  editing,
  onChange,
  onDone,
  placeholder,
  style,
  value,
}: {
  className?: string;
  editing: boolean;
  onChange: (value: string) => void;
  onDone: () => void;
  placeholder?: string;
  style?: React.CSSProperties;
  value: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  // While editing, the textarea owns its text: the shared value comes back a
  // frame later and must not rewind what was just typed.
  const [draft, setDraft] = useState(value);
  const [wasEditing, setWasEditing] = useState(editing);
  if (editing !== wasEditing) {
    setWasEditing(editing);
    if (editing) setDraft(value);
  }
  // Layout effect: focused before the next key arrives, so nothing typed
  // right after placing a sticky is lost (or taken as a tool shortcut).
  useLayoutEffect(() => {
    if (!editing) return;
    const element = ref.current;
    if (!element) return;
    element.focus();
    element.setSelectionRange(element.value.length, element.value.length);
  }, [editing]);
  if (!editing) {
    return (
      <div className={cn("pointer-events-none whitespace-pre-wrap break-words", className)} style={style}>
        {value || (placeholder ? <span className="opacity-45">{placeholder}</span> : null)}
      </div>
    );
  }
  return (
    <textarea
      aria-label="Text"
      className={cn("pointer-events-auto resize-none bg-transparent outline-none", className)}
      data-canvas-editing=""
      maxLength={4000}
      onBlur={onDone}
      onChange={(event) => {
        setDraft(event.target.value);
        onChange(event.target.value);
      }}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === "Escape" || (event.key === "Enter" && (event.metaKey || event.ctrlKey))) {
          event.preventDefault();
          onDone();
        }
      }}
      onPointerDown={(event) => event.stopPropagation()}
      placeholder={placeholder}
      ref={ref}
      style={style}
      value={draft}
    />
  );
}

function ShapeOutline({ h, shape, w }: { h: number; shape: "rect" | "ellipse" | "diamond"; w: number }) {
  const inset = 1.5;
  const common = {
    fill: "var(--el-fill)",
    stroke: "var(--el-stroke)",
    strokeWidth: 2,
    vectorEffect: "non-scaling-stroke" as const,
  };
  return (
    <svg className="absolute inset-0 overflow-visible" height={h} width={w}>
      {shape === "ellipse" ? (
        <ellipse cx={w / 2} cy={h / 2} rx={Math.max(1, w / 2 - inset)} ry={Math.max(1, h / 2 - inset)} {...common} />
      ) : shape === "diamond" ? (
        <polygon points={`${w / 2},${inset} ${w - inset},${h / 2} ${w / 2},${h - inset} ${inset},${h / 2}`} strokeLinejoin="round" {...common} />
      ) : (
        <rect height={Math.max(1, h - inset * 2)} rx={10} width={Math.max(1, w - inset * 2)} x={inset} y={inset} {...common} />
      )}
    </svg>
  );
}

export const ConnectorView = memo(function ConnectorView({
  connector,
  draft,
  selected,
  targets,
}: {
  connector: ConnectorElement;
  draft?: boolean;
  selected: boolean;
  targets: Map<string, BindTarget>;
}) {
  const { end, start } = connectorPoints(connector, targets);
  const pad = 24;
  const left = Math.min(start.x, end.x) - pad;
  const top = Math.min(start.y, end.y) - pad;
  const width = Math.abs(end.x - start.x) + pad * 2;
  const height = Math.abs(end.y - start.y) + pad * 2;
  const x1 = start.x - left;
  const y1 = start.y - top;
  const x2 = end.x - left;
  const y2 = end.y - top;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = 12;
  const headPoints = connector.arrow
    ? `${x2},${y2} ${x2 - head * Math.cos(angle - 0.45)},${y2 - head * Math.sin(angle - 0.45)} ${x2 - head * Math.cos(angle + 0.45)},${y2 - head * Math.sin(angle + 0.45)}`
    : null;
  return (
    <svg
      className={cn("space-el absolute overflow-visible", draft && "pointer-events-none")}
      data-color={connector.color}
      data-element-id={draft ? undefined : connector.id}
      data-testid={draft ? "space-connector-draft" : "space-connector"}
      height={height}
      style={{ left, pointerEvents: "none", top, zIndex: connector.z }}
      width={width}
    >
      {/* Wide invisible stroke: an easy target to click. */}
      {!draft ? (
        <line
          stroke="transparent"
          strokeLinecap="round"
          strokeWidth={16}
          style={{ cursor: "pointer", pointerEvents: "stroke" }}
          x1={x1}
          x2={x2}
          y1={y1}
          y2={y2}
        />
      ) : null}
      {selected ? (
        <line stroke="var(--primary)" strokeLinecap="round" strokeOpacity={0.35} strokeWidth={7} x1={x1} x2={x2} y1={y1} y2={y2} />
      ) : null}
      <line stroke="var(--el-stroke)" strokeLinecap="round" strokeWidth={2.25} x1={x1} x2={x2} y1={y1} y2={y2} />
      {headPoints ? <polygon fill="var(--el-stroke)" points={headPoints} stroke="var(--el-stroke)" strokeLinejoin="round" strokeWidth={1.5} /> : null}
    </svg>
  );
});

export const ElementView = memo(function ElementView({
  editing,
  element,
  onEditDone,
  onTextChange,
  selected,
  targets,
}: {
  editing: boolean;
  element: CanvasElement;
  onEditDone: () => void;
  onTextChange: (id: string, text: string, height?: number) => void;
  selected: boolean;
  targets: Map<string, BindTarget>;
}) {
  if (element.type === "connector") {
    return <ConnectorView connector={element} selected={selected} targets={targets} />;
  }
  const box = { height: element.h, left: element.x, top: element.y, width: element.w, zIndex: element.z };
  if (element.type === "path") {
    const scaleX = 1;
    const scaleY = 1;
    return (
      <svg
        className="space-el absolute overflow-visible"
        data-color={element.color}
        data-element-id={element.id}
        data-testid="space-path"
        style={{ ...box, pointerEvents: "none" }}
      >
        <path
          d={smoothPath(element.points, scaleX, scaleY)}
          fill="none"
          stroke="transparent"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={Math.max(14, element.strokeWidth + 10)}
          style={{ cursor: "pointer", pointerEvents: "stroke" }}
        />
        <path
          d={smoothPath(element.points, scaleX, scaleY)}
          fill="none"
          stroke="var(--el-stroke)"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={element.strokeWidth}
        />
      </svg>
    );
  }
  if (element.type === "sticky") {
    return (
      <div
        className={cn(
          "space-el absolute flex flex-col rounded-[4px] p-4 shadow-[0_1px_2px_var(--shadow-ink-soft),0_6px_14px_var(--shadow-ink-faint)]",
          selected && "ring-2 ring-primary/60",
        )}
        data-color={element.color}
        data-element-id={element.id}
        data-testid="space-sticky"
        style={{ ...box, background: "var(--el-sticky)", color: "var(--el-ink)" }}
      >
        <EditableText
          className="min-h-0 w-full flex-1 text-[17px] leading-snug font-medium"
          editing={editing}
          onChange={(text) => onTextChange(element.id, text)}
          onDone={onEditDone}
          placeholder={editing ? "Type something" : undefined}
          value={element.text}
        />
      </div>
    );
  }
  if (element.type === "text") {
    return <TextView editing={editing} element={element} onEditDone={onEditDone} onTextChange={onTextChange} selected={selected} />;
  }
  return (
    <div
      className="space-el absolute flex items-center justify-center"
      data-color={element.color}
      data-element-id={element.id}
      data-testid="space-shape"
      data-shape={element.shape}
      style={{ ...box, color: "var(--el-ink)" }}
    >
      <ShapeOutline h={element.h} shape={element.shape} w={element.w} />
      <EditableText
        className={cn(
          "relative w-[80%] text-center text-[15px] leading-snug font-medium",
          editing ? "h-[70%] content-center" : "max-h-[80%] overflow-hidden",
        )}
        editing={editing}
        onChange={(text) => onTextChange(element.id, text)}
        onDone={onEditDone}
        value={element.text}
      />
    </div>
  );
});

function TextView({
  editing,
  element,
  onEditDone,
  onTextChange,
  selected,
}: {
  editing: boolean;
  element: Extract<CanvasElement, { type: "text" }>;
  onEditDone: () => void;
  onTextChange: (id: string, text: string, height?: number) => void;
  selected: boolean;
}) {
  const measureRef = useRef<HTMLDivElement>(null);
  // Text boxes grow with their content.
  useLayoutEffect(() => {
    const element_ = measureRef.current;
    if (!element_) return;
    const height = Math.ceil(element_.scrollHeight);
    if (Math.abs(height - element.h) > 1) onTextChange(element.id, element.text, height);
  });
  return (
    <div
      className={cn("space-el absolute", selected && !editing && "outline-1 outline-dashed outline-primary/40")}
      data-color={element.color}
      data-element-id={element.id}
      data-testid="space-text"
      style={{ left: element.x, minHeight: element.h, top: element.y, width: element.w, zIndex: element.z }}
    >
      <div
        aria-hidden="true"
        className="invisible absolute inset-x-0 top-0 whitespace-pre-wrap break-words px-1 leading-snug font-medium"
        ref={measureRef}
        style={{ fontSize: element.fontSize }}
      >
        {`${element.text || "Text"}​`}
      </div>
      <EditableText
        className="block w-full px-1 leading-snug font-medium"
        editing={editing}
        onChange={(text) => onTextChange(element.id, text)}
        onDone={onEditDone}
        placeholder="Text"
        style={{ color: element.color === "gray" ? "var(--foreground)" : "var(--el-stroke)", fontSize: element.fontSize, height: editing ? element.h : undefined, overflow: "hidden" }}
        value={element.text}
      />
    </div>
  );
}

/** The live stroke while drawing with the pen. */
export function DraftPath({ color, points, width }: { color: string; points: Array<{ x: number; y: number }>; width: number }) {
  if (points.length < 1) return null;
  const flat = points.flatMap((point) => [point.x, point.y]);
  return (
    <svg className="space-el pointer-events-none absolute left-0 top-0 overflow-visible" data-color={color} height={1} style={{ zIndex: 1_000_000 }} width={1}>
      <path d={smoothPath(flat)} fill="none" stroke="var(--el-stroke)" strokeLinecap="round" strokeLinejoin="round" strokeWidth={width} />
    </svg>
  );
}
