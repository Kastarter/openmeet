import { f as a } from "./_shared.js";
import { t as h } from "./use-controllable-state.js";
import { a as N, i as x, n as y, o as T, r as b, s as C, t as $ } from "./PopoverDescription.js";
import { jsx as t, jsxs as z } from "react/jsx-runtime";
function l({ ...o }) {
  return /* @__PURE__ */ t(C, {
    "data-slot": "popover",
    ...o
  });
}
function m({ ...o }) {
  return /* @__PURE__ */ t(T, {
    "data-slot": "popover-trigger",
    ...o
  });
}
function u({ className: o, align: e = "center", alignOffset: r = 0, side: i = "bottom", sideOffset: n = 4, anchor: p, collisionAvoidance: s, positionMethod: d, ...P }) {
  return /* @__PURE__ */ t(N, { children: /* @__PURE__ */ t(x, {
    align: e,
    alignOffset: r,
    side: i,
    sideOffset: n,
    anchor: p,
    collisionAvoidance: s,
    positionMethod: d,
    className: "isolate z-50",
    children: /* @__PURE__ */ t(b, {
      "data-slot": "popover-popup",
      className: a("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 motion-reduce:animate-none ring-foreground/10 flex flex-col gap-4 rounded-md p-4 text-sm shadow-lg ring-1 duration-150 z-50 w-72 origin-(--transform-origin) outline-hidden", o),
      ...P
    })
  }) });
}
function g({ className: o, ...e }) {
  return /* @__PURE__ */ t("div", {
    "data-slot": "popover-header",
    className: a("flex flex-col gap-1 text-sm", o),
    ...e
  });
}
function v({ className: o, ...e }) {
  return /* @__PURE__ */ t(y, {
    "data-slot": "popover-title",
    className: a("font-medium delight-stagger motion-reduce:!animate-none", o),
    ...e,
    style: { "--delight-delay": "50ms" }
  });
}
function c({ className: o, ...e }) {
  return /* @__PURE__ */ t($, {
    "data-slot": "popover-description",
    className: a("text-muted-foreground delight-stagger motion-reduce:!animate-none", o),
    ...e,
    style: { "--delight-delay": "100ms" }
  });
}
function f({ trigger: o, open: e, defaultOpen: r = !1, onOpenChange: i, children: n, ...p }) {
  const [s, d] = h({
    value: e,
    defaultValue: r,
    onChange: i
  });
  return /* @__PURE__ */ z(l, {
    open: s,
    onOpenChange: d,
    ...p,
    children: [/* @__PURE__ */ t(m, { render: o }), n]
  });
}
f.displayName = "Popover";
l.displayName = "Popover.Root";
m.displayName = "Popover.Trigger";
u.displayName = "Popover.Popup";
g.displayName = "Popover.Header";
v.displayName = "Popover.Title";
c.displayName = "Popover.Description";
var O = Object.assign(f, {
  Root: l,
  Trigger: m,
  Popup: u,
  Header: g,
  Title: v,
  Description: c
});
export {
  l as a,
  u as i,
  c as n,
  v as o,
  g as r,
  m as s,
  O as t
};

//# sourceMappingURL=Popover2.js.map