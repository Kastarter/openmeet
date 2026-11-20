import { f as a } from "./_shared.js";
import { t as x } from "./Separator.js";
import * as v from "react";
import { jsx as o, jsxs as w } from "react/jsx-runtime";
var u = "h-px min-w-px flex-1 bg-border transition-[background-color] duration-200 motion-safe:animate-[separator-line-grow_0.4s_ease-out_both]", y = {
  text: "text-secondary-foreground text-sm font-medium leading-5",
  heading: "text-foreground text-lg font-semibold leading-7"
}, N = v.forwardRef(({ className: l, orientation: r = "horizontal", appearance: t = "single", label: p, labelVariant: d = "text", children: e, style: i, ...m }, c) => {
  const s = p?.trim(), f = e != null && e !== !1, n = !f && !!s, h = r === "horizontal" && (f || n), g = n ? {
    role: "separator",
    "aria-orientation": r,
    "aria-label": s
  } : {};
  if (h) {
    const b = n ? /* @__PURE__ */ o("span", {
      "aria-hidden": "true",
      className: a("shrink-0 whitespace-nowrap text-center transition-colors duration-200 motion-safe:animate-[separator-label-fade_0.3s_ease-out_0.1s_both]", y[d]),
      children: s
    }) : e;
    return /* @__PURE__ */ w("div", {
      ref: c,
      ...g,
      "data-slot": "separator",
      "data-orientation": r,
      "data-appearance": t,
      "data-label-variant": n ? d : void 0,
      className: a("w-full shrink-0 transition-[background-color,border-color] duration-200", t === "single" && "flex items-center justify-center gap-2", t === "dual" && "flex items-center justify-center border-y border-border py-3", t === "filled" && "flex items-center justify-center rounded-md bg-muted py-2", l),
      style: typeof i == "function" ? void 0 : i,
      ...m,
      children: [
        t === "single" && /* @__PURE__ */ o("span", {
          "data-slot": "separator-line",
          "aria-hidden": "true",
          className: a(u, "motion-safe:origin-right")
        }),
        /* @__PURE__ */ o("div", {
          "data-slot": "separator-content",
          className: "shrink-0",
          children: b
        }),
        t === "single" && /* @__PURE__ */ o("span", {
          "data-slot": "separator-line",
          "aria-hidden": "true",
          className: a(u, "motion-safe:origin-left")
        })
      ]
    });
  }
  return /* @__PURE__ */ o(x, {
    ref: c,
    "data-slot": "separator",
    orientation: r,
    style: i,
    className: a("bg-border shrink-0 transition-[background-color] duration-200 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-4 data-[orientation=vertical]:w-px", l),
    ...m
  });
});
N.displayName = "Separator";
export {
  N as t
};

//# sourceMappingURL=separator2.js.map