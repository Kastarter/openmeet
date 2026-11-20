import { a as p } from "./rolldown-runtime.js";
import { i as v, t as h } from "./vendor/react.js";
import { t as b } from "./dist.js";
import { t as y } from "./minus.js";
import { n as s } from "./utils.js";
var u = /* @__PURE__ */ p(v(), 1), i = h();
function E(a = {}) {
  const { value: r, defaultValue: o, onValueChange: e } = a, [d, t] = u.useState(o), c = r !== void 0;
  return [c ? r : d, u.useCallback((n) => {
    c || t(n), e?.(n);
  }, [c, e])];
}
function F(a = {}) {
  const { value: r, defaultValue: o = [], onValueChange: e } = a, [d, t] = u.useState(o), c = r !== void 0, n = c ? r : d;
  return [n, u.useCallback((l, f) => {
    const m = f ? [...n, l] : n.filter((x) => x !== l);
    c || t(m), e?.(m);
  }, [
    c,
    n,
    e
  ])];
}
var k = {
  primary: {
    indicator: "border-primary",
    indicatorChecked: "bg-primary",
    border: "border-primary",
    bg: "bg-primary",
    text: "text-primary-foreground"
  },
  secondary: {
    indicator: "border-secondary",
    indicatorChecked: "bg-secondary",
    border: "border-secondary",
    bg: "bg-secondary",
    text: "text-secondary-foreground"
  },
  success: {
    indicator: "border-success",
    indicatorChecked: "bg-success",
    border: "border-success",
    bg: "bg-success",
    text: "text-primary-foreground"
  },
  warning: {
    indicator: "border-warning",
    indicatorChecked: "bg-warning",
    border: "border-warning",
    bg: "bg-warning",
    text: "text-primary-foreground"
  },
  info: {
    indicator: "border-info",
    indicatorChecked: "bg-info",
    border: "border-info",
    bg: "bg-info",
    text: "text-primary-foreground"
  },
  destructive: {
    indicator: "border-destructive",
    indicatorChecked: "bg-destructive",
    border: "border-destructive",
    bg: "bg-destructive",
    text: "text-primary-foreground"
  }
}, K = b("flex", {
  variants: {
    orientation: {
      horizontal: "flex-row flex-wrap",
      vertical: "flex-col"
    },
    gap: {
      sm: "gap-2",
      md: "gap-3",
      lg: "gap-4"
    }
  },
  defaultVariants: {
    orientation: "horizontal",
    gap: "md"
  }
}), z = b("shrink-0 rounded-full border-2 transition-all flex items-center justify-center", {
  variants: { size: {
    sm: "size-4",
    md: "size-5",
    lg: "size-6"
  } },
  defaultVariants: { size: "sm" }
}), C = b("shrink-0 border transition-[border-color,background-color,color,box-shadow] duration-200 ease-out motion-reduce:transition-none flex items-center justify-center", {
  variants: { size: {
    sm: "size-4 rounded-[4px]",
    md: "size-5 rounded-[5px]",
    lg: "size-6 rounded-[6px]"
  } },
  defaultVariants: { size: "sm" }
}), w = {
  sm: "size-1.5",
  md: "size-2",
  lg: "size-2.5"
}, B = {
  sm: "text-sm",
  md: "text-sm",
  lg: "text-base"
}, g = {
  sm: "size-3",
  md: "size-3.5",
  lg: "size-4"
}, S = "M4 12l5 5L20 6";
function j({ className: a }) {
  return /* @__PURE__ */ (0, i.jsx)("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 3,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: s(a, "delight-check-draw"),
    children: /* @__PURE__ */ (0, i.jsx)("path", { d: S })
  });
}
var V = u.forwardRef(({ type: a, checked: r = !1, disabled: o = !1, size: e = "sm", color: d = "primary", className: t, indeterminate: c = !1 }, n) => {
  const l = k[d];
  return a === "checkbox" ? /* @__PURE__ */ (0, i.jsx)("span", {
    ref: n,
    "data-slot": "selection-indicator",
    "data-type": "checkbox",
    "data-checked": r,
    className: s(C({ size: e }), r ? s(l.indicatorChecked, l.border, l.text, "border", "delight-check-bounce") : "border-border bg-background", o && "opacity-50", t),
    "aria-hidden": "true",
    children: r && (c ? /* @__PURE__ */ (0, i.jsx)(y, {
      className: s(g[e], "animate-[scale-in_150ms_ease-out] motion-reduce:animate-none"),
      strokeWidth: 3
    }) : /* @__PURE__ */ (0, i.jsx)(j, { className: g[e] }))
  }) : /* @__PURE__ */ (0, i.jsx)("span", {
    ref: n,
    "data-slot": "selection-indicator",
    "data-type": "radio",
    "data-checked": r,
    className: s(z({ size: e }), "transition-[background-color,border-color] duration-150 motion-reduce:transition-none", r ? s(l.indicatorChecked, "border-transparent") : "border-border bg-background", o && "opacity-50", t),
    "aria-hidden": "true",
    children: /* @__PURE__ */ (0, i.jsx)("span", { className: s("bg-primary-foreground rounded-full transition-transform duration-150 ease-out motion-reduce:transition-none", w[e], r ? "scale-100" : "scale-0") })
  });
});
V.displayName = "SelectionIndicator";
var I = {
  sm: "size-8",
  md: "size-10",
  lg: "size-12"
}, N = {
  sm: "size-4",
  md: "size-5",
  lg: "size-6"
}, _ = u.forwardRef(({ children: a, size: r = "sm", className: o }, e) => {
  const d = I[r], t = N[r];
  return /* @__PURE__ */ (0, i.jsx)("div", {
    ref: e,
    "data-slot": "featured-icon",
    className: s("shrink-0 rounded-md border border-border bg-card/60", "flex items-center justify-center", "dark:bg-foreground/60 dark:border-border", d, o),
    style: { boxShadow: "var(--shadow-inset-ring)" },
    children: /* @__PURE__ */ (0, i.jsx)("div", {
      className: s("text-secondary-foreground dark:text-text-quaternary", t),
      children: a
    })
  });
});
_.displayName = "FeaturedIcon";
var M = {
  gray: "bg-muted",
  orange: "bg-warning",
  red: "bg-destructive",
  darkRed: "bg-destructive-hover",
  brand: "bg-primary/10",
  success: "bg-success/10",
  warning: "bg-warning/10",
  error: "bg-destructive/10"
}, R = {
  sm: "size-[10px]",
  md: "size-3",
  lg: "size-3.5"
}, D = u.forwardRef(({ color: a, size: r = "sm", className: o }, e) => {
  if (!a) return null;
  const d = M[a], t = a.startsWith("#");
  return /* @__PURE__ */ (0, i.jsx)("span", {
    ref: e,
    "data-slot": "color-dot",
    className: s("shrink-0 rounded-full", R[r], !t && d, o),
    style: t ? { backgroundColor: a } : void 0,
    "aria-hidden": "true"
  });
});
D.displayName = "ColorDot";
export {
  k as a,
  F as c,
  V as i,
  E as l,
  j as n,
  K as o,
  _ as r,
  B as s,
  D as t
};

//# sourceMappingURL=selection-group.js.map