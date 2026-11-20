import { f as s } from "./_shared.js";
import { a as n, i as m, n as f, o as g, r as c, s as u, t as h } from "./TooltipProvider.js";
import { jsx as o, jsxs as T } from "react/jsx-runtime";
function i({ delay: t = 0, ...a }) {
  return /* @__PURE__ */ o(h, {
    "data-slot": "tooltip-provider",
    delay: t,
    ...a
  });
}
function y({ ...t }) {
  return /* @__PURE__ */ o(i, { children: /* @__PURE__ */ o(u, {
    "data-slot": "tooltip",
    ...t
  }) });
}
function _({ ...t }) {
  return /* @__PURE__ */ o(g, {
    "data-slot": "tooltip-trigger",
    ...t
  });
}
function x({ className: t, side: a = "top", sideOffset: e = 4, align: d = "center", alignOffset: r = 0, children: p, ...l }) {
  return /* @__PURE__ */ o(n, { children: /* @__PURE__ */ o(m, {
    align: d,
    alignOffset: r,
    side: a,
    sideOffset: e,
    className: "isolate z-50",
    children: /* @__PURE__ */ T(c, {
      "data-slot": "tooltip-popup",
      className: s("data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 motion-reduce:animate-none rounded-md px-3 py-1.5 text-xs bg-foreground text-background z-50 w-fit max-w-xs origin-(--transform-origin)", t),
      ...l,
      children: [p, /* @__PURE__ */ o(f, { className: "w-3 h-2 bg-foreground data-[side=top]:-bottom-2 data-[side=top]:[clip-path:polygon(50%_100%,0_0,100%_0)] data-[side=bottom]:-top-2 data-[side=bottom]:[clip-path:polygon(50%_0,0_100%,100%_100%)] data-[side=left]:-right-2 data-[side=left]:w-2 data-[side=left]:h-3 data-[side=left]:[clip-path:polygon(100%_50%,0_0,0_100%)] data-[side=right]:-left-2 data-[side=right]:w-2 data-[side=right]:h-3 data-[side=right]:[clip-path:polygon(0_50%,100%_0,100%_100%)]" })]
    })
  }) });
}
i.displayName = "Tooltip.Provider";
y.displayName = "Tooltip";
_.displayName = "Tooltip.Trigger";
x.displayName = "Tooltip.Popup";
export {
  x as n,
  _ as r,
  y as t
};

//# sourceMappingURL=tooltip2.js.map