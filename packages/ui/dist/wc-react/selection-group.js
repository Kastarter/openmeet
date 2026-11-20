import { t as b } from "./dist.js";
import { t as x } from "./minus.js";
import { f as i } from "./_shared.js";
import * as u from "react";
import { jsx as s } from "react/jsx-runtime";
function W(a = {}) {
  const { value: e, defaultValue: t, onValueChange: r } = a, [d, o] = u.useState(t), c = e !== void 0;
  return [c ? e : d, u.useCallback((n) => {
    c || o(n), r?.(n);
  }, [c, r])];
}
function _(a = {}) {
  const { value: e, defaultValue: t = [], onValueChange: r } = a, [d, o] = u.useState(t), c = e !== void 0, n = c ? e : d;
  return [n, u.useCallback((l, f) => {
    const g = f ? [...n, l] : n.filter((p) => p !== l);
    c || o(g), r?.(g);
  }, [
    c,
    n,
    r
  ])];
}
var v = {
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
}, A = b("flex", {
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
}), h = b("shrink-0 rounded-full border-2 transition-all flex items-center justify-center", {
  variants: { size: {
    sm: "size-4",
    md: "size-5",
    lg: "size-6"
  } },
  defaultVariants: { size: "sm" }
}), y = b("shrink-0 border transition-[border-color,background-color,color,box-shadow] duration-200 ease-out motion-reduce:transition-none flex items-center justify-center", {
  variants: { size: {
    sm: "size-4 rounded-[4px]",
    md: "size-5 rounded-[5px]",
    lg: "size-6 rounded-[6px]"
  } },
  defaultVariants: { size: "sm" }
}), k = {
  sm: "size-1.5",
  md: "size-2",
  lg: "size-2.5"
}, F = {
  sm: "text-sm",
  md: "text-sm",
  lg: "text-base"
}, m = {
  sm: "size-3",
  md: "size-3.5",
  lg: "size-4"
}, z = "M4 12l5 5L20 6";
function C({ className: a }) {
  return /* @__PURE__ */ s("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 3,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: i(a, "delight-check-draw"),
    children: /* @__PURE__ */ s("path", { d: z })
  });
}
var w = u.forwardRef(({ type: a, checked: e = !1, disabled: t = !1, size: r = "sm", color: d = "primary", className: o, indeterminate: c = !1 }, n) => {
  const l = v[d];
  return a === "checkbox" ? /* @__PURE__ */ s("span", {
    ref: n,
    "data-slot": "selection-indicator",
    "data-type": "checkbox",
    "data-checked": e,
    className: i(y({ size: r }), e ? i(l.indicatorChecked, l.border, l.text, "border", "delight-check-bounce") : "border-border bg-background", t && "opacity-50", o),
    "aria-hidden": "true",
    children: e && (c ? /* @__PURE__ */ s(x, {
      className: i(m[r], "animate-[scale-in_150ms_ease-out] motion-reduce:animate-none"),
      strokeWidth: 3
    }) : /* @__PURE__ */ s(C, { className: m[r] }))
  }) : /* @__PURE__ */ s("span", {
    ref: n,
    "data-slot": "selection-indicator",
    "data-type": "radio",
    "data-checked": e,
    className: i(h({ size: r }), "transition-[background-color,border-color] duration-150 motion-reduce:transition-none", e ? i(l.indicatorChecked, "border-transparent") : "border-border bg-background", t && "opacity-50", o),
    "aria-hidden": "true",
    children: /* @__PURE__ */ s("span", { className: i("bg-primary-foreground rounded-full transition-transform duration-150 ease-out motion-reduce:transition-none", k[r], e ? "scale-100" : "scale-0") })
  });
});
w.displayName = "SelectionIndicator";
var S = {
  sm: "size-8",
  md: "size-10",
  lg: "size-12"
}, V = {
  sm: "size-4",
  md: "size-5",
  lg: "size-6"
}, I = u.forwardRef(({ children: a, size: e = "sm", className: t }, r) => {
  const d = S[e], o = V[e];
  return /* @__PURE__ */ s("div", {
    ref: r,
    "data-slot": "featured-icon",
    className: i("shrink-0 rounded-md border border-border bg-card/60", "flex items-center justify-center", "dark:bg-foreground/60 dark:border-border", d, t),
    style: { boxShadow: "var(--shadow-inset-ring)" },
    children: /* @__PURE__ */ s("div", {
      className: i("text-secondary-foreground dark:text-text-quaternary", o),
      children: a
    })
  });
});
I.displayName = "FeaturedIcon";
var N = {
  gray: "bg-muted",
  orange: "bg-warning",
  red: "bg-destructive",
  darkRed: "bg-destructive-hover",
  brand: "bg-primary/10",
  success: "bg-success/10",
  warning: "bg-warning/10",
  error: "bg-destructive/10"
}, M = {
  sm: "size-[10px]",
  md: "size-3",
  lg: "size-3.5"
}, R = u.forwardRef(({ color: a, size: e = "sm", className: t }, r) => {
  if (!a) return null;
  const d = N[a], o = a.startsWith("#");
  return /* @__PURE__ */ s("span", {
    ref: r,
    "data-slot": "color-dot",
    className: i("shrink-0 rounded-full", M[e], !o && d, t),
    style: o ? { backgroundColor: a } : void 0,
    "aria-hidden": "true"
  });
});
R.displayName = "ColorDot";
export {
  v as a,
  _ as c,
  w as i,
  W as l,
  C as n,
  A as o,
  I as r,
  F as s,
  R as t
};

//# sourceMappingURL=selection-group.js.map