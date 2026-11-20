import { f as t } from "./_shared.js";
import { a as d, i as n, n as l, o as m, r as v, s as f, t as u } from "./PopoverDescription.js";
import { jsx as e } from "react/jsx-runtime";
function c({ ...o }) {
  return /* @__PURE__ */ e(f, {
    "data-slot": "popover",
    ...o
  });
}
function P({ ...o }) {
  return /* @__PURE__ */ e(m, {
    "data-slot": "popover-trigger",
    ...o
  });
}
function g({ className: o, align: r = "center", alignOffset: a = 0, side: i = "bottom", sideOffset: p = 4, ...s }) {
  return /* @__PURE__ */ e(d, { children: /* @__PURE__ */ e(n, {
    align: r,
    alignOffset: a,
    side: i,
    sideOffset: p,
    className: "isolate z-50",
    children: /* @__PURE__ */ e(v, {
      "data-slot": "popover-popup",
      className: t("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 flex flex-col gap-4 rounded-md p-4 text-sm shadow-md ring-1 duration-100 z-50 w-72 origin-(--transform-origin) outline-hidden", o),
      ...s
    })
  }) });
}
function N({ className: o, ...r }) {
  return /* @__PURE__ */ e("div", {
    "data-slot": "popover-header",
    className: t("flex flex-col gap-1 text-sm", o),
    ...r
  });
}
function x({ className: o, ...r }) {
  return /* @__PURE__ */ e(l, {
    "data-slot": "popover-title",
    className: t("font-medium", o),
    ...r
  });
}
function h({ className: o, ...r }) {
  return /* @__PURE__ */ e(u, {
    "data-slot": "popover-description",
    className: t("text-muted-foreground", o),
    ...r
  });
}
c.displayName = "Popover";
P.displayName = "Popover.Trigger";
g.displayName = "Popover.Popup";
N.displayName = "Popover.Header";
x.displayName = "Popover.Title";
h.displayName = "Popover.Description";
export {
  g as n,
  P as r,
  c as t
};

//# sourceMappingURL=popover.js.map