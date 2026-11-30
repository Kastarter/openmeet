// The always-visible "Demo, fake data" chip with Reset. It is the one piece
// of UI that is not from apps/web.

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { resetDemo } from "./mock/reset";

export function DemoChip() {
  const [open, setOpen] = useState(false);

  return (
    <div className="demo-chip" data-open={open || undefined} role="region" aria-label="Demo">
      <button
        aria-expanded={open}
        className="demo-chip-label"
        onClick={() => setOpen((value) => !value)}
        title="This is a demo. Everything runs in your browser on fake data."
        type="button"
      >
        <span aria-hidden="true" className="demo-chip-dot" />
        <span className="demo-chip-text">Demo, fake data</span>
        <span className="demo-chip-short">Demo</span>
      </button>
      <button className="demo-chip-reset" onClick={() => resetDemo()} type="button">
        <RotateCcw aria-hidden="true" className="size-3.5" />
        Reset
      </button>
    </div>
  );
}
