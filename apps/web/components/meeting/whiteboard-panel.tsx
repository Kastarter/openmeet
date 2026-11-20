"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Badge, Button, Separator, Tooltip, cn } from "@openmeet/ui";
import { Eraser, Pencil, Square, Trash2, Undo2, X } from "lucide-react";

type WhiteboardTool = "eraser" | "pen" | "rectangle";

interface WhiteboardPoint {
  x: number;
  y: number;
}

interface WhiteboardStroke {
  color: string;
  points: WhiteboardPoint[];
  tool: WhiteboardTool;
}

// Swatch colour lives in a Tailwind class for the button and as a canvas value
// for the 2D context — canvas cannot read a CSS class.
const WHITEBOARD_COLORS: Array<{ canvas: string; label: string; swatch: string }> = [
  { canvas: "#0f172a", label: "Ink", swatch: "bg-slate-900" },
  { canvas: "#0d9488", label: "Teal", swatch: "bg-teal-600" },
  { canvas: "#2563eb", label: "Blue", swatch: "bg-blue-600" },
  { canvas: "#dc2626", label: "Red", swatch: "bg-red-600" },
  { canvas: "#f59e0b", label: "Amber", swatch: "bg-amber-500" },
];

function drawStroke(context: CanvasRenderingContext2D, stroke: WhiteboardStroke) {
  if (stroke.points.length === 0) {
    return;
  }

  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = stroke.tool === "eraser" ? "#ffffff" : stroke.color;
  context.lineWidth = stroke.tool === "eraser" ? 20 : 2.5;

  if (stroke.tool === "rectangle" && stroke.points.length >= 2) {
    const start = stroke.points[0];
    const end = stroke.points[stroke.points.length - 1];
    context.strokeRect(start.x, start.y, end.x - start.x, end.y - start.y);
    return;
  }

  context.beginPath();
  stroke.points.forEach((point, index) => {
    if (index === 0) {
      context.moveTo(point.x, point.y);
    } else {
      context.lineTo(point.x, point.y);
    }
  });
  context.stroke();
}

/**
 * Local sketch surface used only when this deployment has NOT enabled Jitsi's
 * own whiteboard (`NEXT_PUBLIC_WHITEBOARD_AVAILABLE`). Jitsi's whiteboard needs a
 * reachable Excalidraw collab backend; until that is wired this panel is a
 * personal scratch surface and says so, rather than pretending to be shared.
 */
export function WhiteboardPanel({ onClose }: { onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [strokes, setStrokes] = useState<WhiteboardStroke[]>([]);
  const [tool, setTool] = useState<WhiteboardTool>("pen");
  const [color, setColor] = useState(WHITEBOARD_COLORS[0].canvas);
  const drawingRef = useRef(false);

  const repaint = useCallback(
    (nextStrokes: WhiteboardStroke[]) => {
      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d");

      if (!canvas || !context) {
        return;
      }

      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      nextStrokes.forEach((stroke) => drawStroke(context, stroke));
    },
    [],
  );

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width));
      canvas.height = Math.max(1, Math.floor(rect.height));
      repaint(strokes);
    };

    resize();
    window.addEventListener("resize", resize);

    return () => window.removeEventListener("resize", resize);
  }, [repaint, strokes]);

  function pointFromEvent(event: React.PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    drawingRef.current = true;
    setStrokes((current) => [
      ...current,
      { color, points: [pointFromEvent(event)], tool },
    ]);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) {
      return;
    }

    const point = pointFromEvent(event);
    setStrokes((current) => {
      if (current.length === 0) {
        return current;
      }

      const next = current.slice(0, -1);
      const active = current[current.length - 1];
      next.push({ ...active, points: [...active.points, point] });
      repaint(next);
      return next;
    });
  }

  function handlePointerUp() {
    drawingRef.current = false;
  }

  function undo() {
    setStrokes((current) => {
      const next = current.slice(0, -1);
      repaint(next);
      return next;
    });
  }

  function clear() {
    setStrokes([]);
    repaint([]);
  }

  return (
    <div
      aria-label="Whiteboard"
      className="pointer-events-auto absolute inset-3 z-[95] flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xl"
      role="dialog"
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-border-subtle px-3 py-2">
        <p className="text-sm font-semibold">Whiteboard</p>
        <Badge color="secondary" size="sm">
          On this device
        </Badge>
        <Separator className="mx-1 h-5" orientation="vertical" />
        <Tooltip
          content="Pen"
          position="bottom"
          trigger={
            <Button
              appearance={tool === "pen" ? "soft" : "ghost"}
              aria-label="Pen"
              aria-pressed={tool === "pen"}
              onClick={() => setTool("pen")}
              size="icon-sm"
              variant={tool === "pen" ? "primary" : "secondary"}
            >
              <Pencil className="size-4" />
            </Button>
          }
        />
        <Tooltip
          content="Rectangle"
          position="bottom"
          trigger={
            <Button
              appearance={tool === "rectangle" ? "soft" : "ghost"}
              aria-label="Rectangle"
              aria-pressed={tool === "rectangle"}
              onClick={() => setTool("rectangle")}
              size="icon-sm"
              variant={tool === "rectangle" ? "primary" : "secondary"}
            >
              <Square className="size-4" />
            </Button>
          }
        />
        <Tooltip
          content="Eraser"
          position="bottom"
          trigger={
            <Button
              appearance={tool === "eraser" ? "soft" : "ghost"}
              aria-label="Eraser"
              aria-pressed={tool === "eraser"}
              onClick={() => setTool("eraser")}
              size="icon-sm"
              variant={tool === "eraser" ? "primary" : "secondary"}
            >
              <Eraser className="size-4" />
            </Button>
          }
        />
        <Separator className="mx-1 h-5" orientation="vertical" />
        {WHITEBOARD_COLORS.map((option) => (
          <button
            aria-label={option.label}
            aria-pressed={color === option.canvas}
            className={cn(
              "size-6 rounded-full border border-border-subtle",
              option.swatch,
              color === option.canvas && "ring-2 ring-primary ring-offset-2",
            )}
            key={option.canvas}
            onClick={() => {
              setColor(option.canvas);
              setTool((current) => (current === "eraser" ? "pen" : current));
            }}
            type="button"
          />
        ))}
        <div className="ml-auto flex items-center gap-1">
          <Button
            appearance="ghost"
            aria-label="Undo"
            disabled={strokes.length === 0}
            onClick={undo}
            size="icon-sm"
            variant="secondary"
          >
            <Undo2 className="size-4" />
          </Button>
          <Button
            appearance="ghost"
            aria-label="Clear whiteboard"
            disabled={strokes.length === 0}
            onClick={clear}
            size="icon-sm"
            variant="secondary"
          >
            <Trash2 className="size-4" />
          </Button>
          <Button
            appearance="ghost"
            aria-label="Close whiteboard"
            onClick={onClose}
            size="icon-sm"
            variant="secondary"
          >
            <X className="size-4" />
          </Button>
        </div>
      </div>
      <canvas
        className="min-h-0 flex-1 cursor-crosshair touch-none bg-white"
        onPointerCancel={handlePointerUp}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        ref={canvasRef}
      />
    </div>
  );
}
