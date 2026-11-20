import { t as x } from "./vendor/react.js";
import { n as a } from "./utils.js";
import { t as h } from "./use-controllable-state.js";
import { a as j, i as N, n as y, o as T, r as b, s as C, t as $ } from "./PopoverDescription.js";
var e = x();
function l({ ...o }) {
  return /* @__PURE__ */ (0, e.jsx)(C, {
    "data-slot": "popover",
    ...o
  });
}
function m({ ...o }) {
  return /* @__PURE__ */ (0, e.jsx)(T, {
    "data-slot": "popover-trigger",
    ...o
  });
}
function u({ className: o, align: t = "center", alignOffset: r = 0, side: i = "bottom", sideOffset: n = 4, anchor: s, collisionAvoidance: p, positionMethod: d, ...P }) {
  return /* @__PURE__ */ (0, e.jsx)(j, { children: /* @__PURE__ */ (0, e.jsx)(N, {
    align: t,
    alignOffset: r,
    side: i,
    sideOffset: n,
    anchor: s,
    collisionAvoidance: p,
    positionMethod: d,
    className: "isolate z-50",
    children: /* @__PURE__ */ (0, e.jsx)(b, {
      "data-slot": "popover-popup",
      className: a("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 motion-reduce:animate-none ring-foreground/10 flex flex-col gap-4 rounded-md p-4 text-sm shadow-lg ring-1 duration-150 z-50 w-72 origin-(--transform-origin) outline-hidden", o),
      ...P
    })
  }) });
}
function g({ className: o, ...t }) {
  return /* @__PURE__ */ (0, e.jsx)("div", {
    "data-slot": "popover-header",
    className: a("flex flex-col gap-1 text-sm", o),
    ...t
  });
}
function v({ className: o, ...t }) {
  return /* @__PURE__ */ (0, e.jsx)(y, {
    "data-slot": "popover-title",
    className: a("font-medium delight-stagger motion-reduce:!animate-none", o),
    ...t,
    style: { "--delight-delay": "50ms" }
  });
}
function c({ className: o, ...t }) {
  return /* @__PURE__ */ (0, e.jsx)($, {
    "data-slot": "popover-description",
    className: a("text-muted-foreground delight-stagger motion-reduce:!animate-none", o),
    ...t,
    style: { "--delight-delay": "100ms" }
  });
}
function f({ trigger: o, open: t, defaultOpen: r = !1, onOpenChange: i, children: n, ...s }) {
  const [p, d] = h({
    value: t,
    defaultValue: r,
    onChange: i
  });
  return /* @__PURE__ */ (0, e.jsxs)(l, {
    open: p,
    onOpenChange: d,
    ...s,
    children: [/* @__PURE__ */ (0, e.jsx)(m, { render: o }), n]
  });
}
f.displayName = "Popover";
l.displayName = "Popover.Root";
m.displayName = "Popover.Trigger";
u.displayName = "Popover.Popup";
g.displayName = "Popover.Header";
v.displayName = "Popover.Title";
c.displayName = "Popover.Description";
var H = Object.assign(f, {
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
  H as t
};

//# sourceMappingURL=Popover2.js.map