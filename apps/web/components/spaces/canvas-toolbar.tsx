"use client";

import { DropdownMenu, Tooltip, cn } from "@openmeet/ui";
import {
  ChevronUp,
  Circle,
  Diamond,
  Hand,
  MessageSquarePlus,
  MousePointer2,
  MoveUpRight,
  PenLine,
  Slash,
  Square,
  StickyNote,
  Type,
} from "lucide-react";
import type { ReactNode } from "react";

import type { ElementColor, ShapeKind } from "@/lib/spaces/canvas-elements";

export type CanvasTool = "select" | "hand" | "connector" | "shape" | "sticky" | "text" | "pen" | "comment";

export interface ToolState {
  color: ElementColor;
  connector: "arrow" | "line";
  shape: ShapeKind;
  stickyColor: ElementColor;
  tool: CanvasTool;
}

export const TOOL_KEYS: Record<string, Partial<ToolState> & { tool: CanvasTool }> = {
  a: { connector: "arrow", tool: "connector" },
  c: { tool: "comment" },
  h: { tool: "hand" },
  l: { connector: "line", tool: "connector" },
  m: { tool: "pen" },
  o: { shape: "ellipse", tool: "shape" },
  p: { tool: "pen" },
  r: { shape: "rect", tool: "shape" },
  s: { tool: "sticky" },
  t: { tool: "text" },
  v: { tool: "select" },
};

const SHAPES: Array<{ icon: ReactNode; key: string; label: string; shape: ShapeKind }> = [
  { icon: <Square className="size-[18px]" />, key: "R", label: "Rectangle", shape: "rect" },
  { icon: <Circle className="size-[18px]" />, key: "O", label: "Ellipse", shape: "ellipse" },
  { icon: <Diamond className="size-[18px]" />, key: "", label: "Diamond", shape: "diamond" },
];

const CONNECTORS: Array<{ icon: ReactNode; key: string; kind: "arrow" | "line"; label: string }> = [
  { icon: <MoveUpRight className="size-[18px]" />, key: "A", kind: "arrow", label: "Arrow" },
  { icon: <Slash className="size-[18px]" />, key: "L", kind: "line", label: "Line" },
];

function ToolButton({
  active,
  children,
  label,
  onClick,
  shortcut,
  testId,
}: {
  active: boolean;
  children: ReactNode;
  label: string;
  onClick: () => void;
  shortcut?: string;
  testId?: string;
}) {
  return (
    <Tooltip
      content={shortcut ? `${label} (${shortcut})` : label}
      position="top"
      trigger={
        <button
          aria-label={label}
          aria-pressed={active}
          className={cn(
            "inline-flex size-10 shrink-0 items-center justify-center rounded-[10px] text-secondary-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
            active && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
          )}
          data-testid={testId}
          onClick={onClick}
          type="button"
        >
          {children}
        </button>
      }
    />
  );
}

/** A tool with variants: the main button picks the last variant, the chevron opens the flyout. */
function FlyoutTool<T extends string>({
  active,
  current,
  label,
  onPick,
  options,
  testId,
}: {
  active: boolean;
  current: T;
  label: string;
  onPick: (value: T) => void;
  options: Array<{ icon: ReactNode; key: string; label: string; value: T }>;
  testId: string;
}) {
  const selected = options.find((option) => option.value === current) ?? options[0];
  return (
    <div className="relative flex items-center">
      <ToolButton
        active={active}
        label={selected.label}
        onClick={() => onPick(selected.value)}
        shortcut={selected.key || undefined}
        testId={`${testId}-${selected.value}`}
      >
        {selected.icon}
      </ToolButton>
      <DropdownMenu.Simple
        trigger={
          <button
            aria-label={`${label} options`}
            className="absolute -top-1 right-0 inline-flex h-4 w-4 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            data-testid={`${testId}-menu`}
            type="button"
          >
            <ChevronUp className="size-3" />
          </button>
        }
      >
        <DropdownMenu.Popup align="center" className="min-w-40 bg-dialog" side="top" sideOffset={10}>
          <DropdownMenu.Items>
            {options.map((option) => (
              <DropdownMenu.Item
                icon={option.icon}
                key={option.value}
                onClick={() => onPick(option.value)}
                data-testid={`${testId}-option-${option.value}`}
              >
                <span className="flex-1">{option.label}</span>
                {option.key ? <span className="text-xs text-muted-foreground">{option.key}</span> : null}
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Items>
        </DropdownMenu.Popup>
      </DropdownMenu.Simple>
    </div>
  );
}

function Divider() {
  return <span aria-hidden="true" className="mx-1 h-6 w-px shrink-0 bg-border" />;
}

/**
 * The floating tool bar at the bottom centre of a Space, like FigJam's.
 * Guests (comment role) only get select, hand and comment.
 */
export function CanvasToolbar({
  addSlot,
  canEdit,
  onChange,
  state,
}: {
  addSlot?: ReactNode;
  canEdit: boolean;
  onChange: (next: Partial<ToolState>) => void;
  state: ToolState;
}) {
  const is = (tool: CanvasTool) => state.tool === tool;
  return (
    <div
      aria-label="Canvas tools"
      className="pointer-events-auto flex max-w-[calc(100vw-1.5rem)] items-center gap-0.5 overflow-x-auto rounded-2xl border border-border bg-dialog p-1.5 shadow-[0_2px_6px_var(--shadow-ink-soft),0_12px_32px_var(--shadow-ink-faint)] [scrollbar-width:none]"
      data-testid="space-toolbar"
      role="toolbar"
    >
      <ToolButton active={is("select")} label="Select" onClick={() => onChange({ tool: "select" })} shortcut="V" testId="space-tool-select">
        <MousePointer2 className="size-[18px]" />
      </ToolButton>
      <ToolButton active={is("hand")} label="Hand" onClick={() => onChange({ tool: "hand" })} shortcut="H" testId="space-tool-hand">
        <Hand className="size-[18px]" />
      </ToolButton>
      {canEdit ? (
        <>
          <Divider />
          <FlyoutTool
            active={is("connector")}
            current={state.connector}
            label="Lines"
            onPick={(connector) => onChange({ connector, tool: "connector" })}
            options={CONNECTORS.map((entry) => ({ icon: entry.icon, key: entry.key, label: entry.label, value: entry.kind }))}
            testId="space-tool-connector"
          />
          <FlyoutTool
            active={is("shape")}
            current={state.shape}
            label="Shapes"
            onPick={(shape) => onChange({ shape, tool: "shape" })}
            options={SHAPES.map((entry) => ({ icon: entry.icon, key: entry.key, label: entry.label, value: entry.shape }))}
            testId="space-tool-shape"
          />
          <ToolButton active={is("sticky")} label="Sticky note" onClick={() => onChange({ tool: "sticky" })} shortcut="S" testId="space-tool-sticky">
            <StickyNote className="size-[18px]" />
          </ToolButton>
          <ToolButton active={is("text")} label="Text" onClick={() => onChange({ tool: "text" })} shortcut="T" testId="space-tool-text">
            <Type className="size-[18px]" />
          </ToolButton>
          <ToolButton active={is("pen")} label="Marker" onClick={() => onChange({ tool: "pen" })} shortcut="P" testId="space-tool-pen">
            <PenLine className="size-[18px]" />
          </ToolButton>
        </>
      ) : null}
      <Divider />
      <ToolButton active={is("comment")} label="Comment" onClick={() => onChange({ tool: "comment" })} shortcut="C" testId="space-tool-comment">
        <MessageSquarePlus className="size-[18px]" />
      </ToolButton>
      {addSlot ? (
        <>
          <Divider />
          {addSlot}
        </>
      ) : null}
    </div>
  );
}
