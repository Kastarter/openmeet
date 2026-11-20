import { a as b } from "./rolldown-runtime.js";
import { i as _, t as v } from "./vendor/react.js";
import { n as r } from "./utils.js";
import { t as j } from "./Separator.js";
var w = /* @__PURE__ */ b(_(), 1), a = v(), f = "h-px min-w-px flex-1 bg-border transition-[background-color] duration-200 motion-safe:animate-[separator-line-grow_0.4s_ease-out_both]", y = {
  text: "text-secondary-foreground text-sm font-medium leading-5",
  heading: "text-foreground text-lg font-semibold leading-7"
}, N = w.forwardRef(({ className: l, orientation: o = "horizontal", appearance: t = "single", label: p, labelVariant: d = "text", children: e, style: i, ...m }, c) => {
  const s = p?.trim(), u = e != null && e !== !1, n = !u && !!s, x = o === "horizontal" && (u || n), h = n ? {
    role: "separator",
    "aria-orientation": o,
    "aria-label": s
  } : {};
  if (x) {
    const g = n ? /* @__PURE__ */ (0, a.jsx)("span", {
      "aria-hidden": "true",
      className: r("shrink-0 whitespace-nowrap text-center transition-colors duration-200 motion-safe:animate-[separator-label-fade_0.3s_ease-out_0.1s_both]", y[d]),
      children: s
    }) : e;
    return /* @__PURE__ */ (0, a.jsxs)("div", {
      ref: c,
      ...h,
      "data-slot": "separator",
      "data-orientation": o,
      "data-appearance": t,
      "data-label-variant": n ? d : void 0,
      className: r("w-full shrink-0 transition-[background-color,border-color] duration-200", t === "single" && "flex items-center justify-center gap-2", t === "dual" && "flex items-center justify-center border-y border-border py-3", t === "filled" && "flex items-center justify-center rounded-md bg-muted py-2", l),
      style: typeof i == "function" ? void 0 : i,
      ...m,
      children: [
        t === "single" && /* @__PURE__ */ (0, a.jsx)("span", {
          "data-slot": "separator-line",
          "aria-hidden": "true",
          className: r(f, "motion-safe:origin-right")
        }),
        /* @__PURE__ */ (0, a.jsx)("div", {
          "data-slot": "separator-content",
          className: "shrink-0",
          children: g
        }),
        t === "single" && /* @__PURE__ */ (0, a.jsx)("span", {
          "data-slot": "separator-line",
          "aria-hidden": "true",
          className: r(f, "motion-safe:origin-left")
        })
      ]
    });
  }
  return /* @__PURE__ */ (0, a.jsx)(j, {
    ref: c,
    "data-slot": "separator",
    orientation: o,
    style: i,
    className: r("bg-border shrink-0 transition-[background-color] duration-200 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-4 data-[orientation=vertical]:w-px", l),
    ...m
  });
});
N.displayName = "Separator";
export {
  N as t
};

//# sourceMappingURL=separator2.js.map