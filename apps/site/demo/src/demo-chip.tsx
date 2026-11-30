// The always-visible "Demo, fake data" chip with Reset. It is the one piece
// of UI that is not from apps/web. It sits where the app has no controls:
// top centre on app pages, bottom left in the call room (the dock and the
// call timer are elsewhere), and a small tab on the right edge on phones.

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { resetDemo } from "./mock/reset";
import { useDemoLocation } from "./router";

export function DemoChip() {
  const [open, setOpen] = useState(false);
  const { pathname } = useDemoLocation();
  const inRoom = /^\/m\/[^/]+\/?$/.test(pathname) || pathname.startsWith("/webinar/");

  return (
    <div
      aria-label="Demo"
      className="demo-chip"
      data-open={open || undefined}
      data-place={inRoom ? "room" : "app"}
      role="region"
    >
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
