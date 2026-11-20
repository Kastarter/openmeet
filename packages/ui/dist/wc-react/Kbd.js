import { t as p } from "./dist.js";
import { f } from "./_shared.js";
import * as m from "react";
import { jsx as t, jsxs as h } from "react/jsx-runtime";
var c = p("pointer-events-none inline-flex items-center justify-center select-none font-sans font-medium", {
  variants: {
    variant: {
      default: "bg-muted text-muted-foreground border border-border rounded-sm shadow-[var(--shadow-kbd-default)]",
      ghost: "bg-transparent text-muted-foreground",
      outline: "bg-transparent border border-border text-muted-foreground rounded-sm shadow-[var(--shadow-kbd-outline)]",
      solid: "bg-card/60 border border-border text-muted-foreground rounded shadow-[var(--shadow-kbd-default)]",
      tooltip: "bg-background/20 text-background dark:bg-background/10 rounded-sm",
      footer: "bg-background border border-border text-text-quaternary rounded-md shadow-[var(--shadow-kbd-footer)]"
    },
    size: {
      xs: "h-4 min-w-4 px-0.5 text-[10px]",
      sm: "h-5 min-w-5 px-1 text-xs",
      md: "h-6 min-w-6 px-1.5 text-sm",
      lg: "h-7 min-w-7 px-2 text-sm"
    }
  },
  defaultVariants: {
    variant: "default",
    size: "sm"
  }
}), x = p("inline-flex items-center", {
  variants: { gap: {
    none: "gap-0",
    xs: "gap-0.5",
    sm: "gap-1",
    md: "gap-1.5",
    lg: "gap-2"
  } },
  defaultVariants: { gap: "sm" }
}), l = m.forwardRef(({ className: r, variant: e, size: n, icon: a, iconAfter: o, children: s, ...i }, d) => /* @__PURE__ */ h("kbd", {
  ref: d,
  "data-slot": "kbd",
  className: f(c({
    variant: e,
    size: n
  }), r),
  ...i,
  children: [
    a && /* @__PURE__ */ t("span", {
      "aria-hidden": "true",
      className: "shrink-0 [&_svg:not([class*='size-'])]:size-3",
      children: a
    }),
    s,
    o && /* @__PURE__ */ t("span", {
      "aria-hidden": "true",
      className: "shrink-0 [&_svg:not([class*='size-'])]:size-3",
      children: o
    })
  ]
}));
l.displayName = "Kbd";
var b = m.forwardRef(({ className: r, gap: e, ...n }, a) => /* @__PURE__ */ t("span", {
  ref: a,
  "data-slot": "kbd-group",
  className: f(x({ gap: e }), r),
  ...n
}));
b.displayName = "KbdGroup";
function g(r, e) {
  return `${e}:${typeof r == "string" ? r : "node"}`;
}
var v = m.forwardRef(({ keys: r, separator: e, className: n, variant: a, size: o, ...s }, i) => e ? /* @__PURE__ */ t(b, {
  ref: i,
  gap: "xs",
  className: n,
  children: r.map((d, u) => /* @__PURE__ */ h(m.Fragment, { children: [/* @__PURE__ */ t(l, {
    variant: a,
    size: o,
    ...s,
    children: d
  }), u < r.length - 1 && /* @__PURE__ */ t("span", {
    className: "text-muted-foreground text-xs",
    children: e
  })] }, g(d, u)))
}) : /* @__PURE__ */ t(b, {
  ref: i,
  gap: "xs",
  className: n,
  children: r.map((d, u) => /* @__PURE__ */ t(l, {
    variant: a,
    size: o,
    ...s,
    children: d
  }, g(d, u)))
}));
v.displayName = "Shortcut";
export {
  l as t
};

//# sourceMappingURL=Kbd.js.map