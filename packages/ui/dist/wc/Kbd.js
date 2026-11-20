import { a as c } from "./rolldown-runtime.js";
import { i as h, t as f } from "./vendor/react.js";
import { t as g } from "./dist.js";
import { n as p } from "./utils.js";
var m = /* @__PURE__ */ c(h(), 1), e = f(), v = g("pointer-events-none inline-flex items-center justify-center select-none font-sans font-medium", {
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
}), w = g("inline-flex items-center", {
  variants: { gap: {
    none: "gap-0",
    xs: "gap-0.5",
    sm: "gap-1",
    md: "gap-1.5",
    lg: "gap-2"
  } },
  defaultVariants: { gap: "sm" }
}), x = m.forwardRef(({ className: r, variant: t, size: s, icon: a, iconAfter: n, children: o, ...i }, d) => /* @__PURE__ */ (0, e.jsxs)("kbd", {
  ref: d,
  "data-slot": "kbd",
  className: p(v({
    variant: t,
    size: s
  }), r),
  ...i,
  children: [
    a && /* @__PURE__ */ (0, e.jsx)("span", {
      "aria-hidden": "true",
      className: "shrink-0 [&_svg:not([class*='size-'])]:size-3",
      children: a
    }),
    o,
    n && /* @__PURE__ */ (0, e.jsx)("span", {
      "aria-hidden": "true",
      className: "shrink-0 [&_svg:not([class*='size-'])]:size-3",
      children: n
    })
  ]
}));
x.displayName = "Kbd";
var l = m.forwardRef(({ className: r, gap: t, ...s }, a) => /* @__PURE__ */ (0, e.jsx)("span", {
  ref: a,
  "data-slot": "kbd-group",
  className: p(w({ gap: t }), r),
  ...s
}));
l.displayName = "KbdGroup";
function b(r, t) {
  return `${t}:${typeof r == "string" ? r : "node"}`;
}
var j = m.forwardRef(({ keys: r, separator: t, className: s, variant: a, size: n, ...o }, i) => t ? /* @__PURE__ */ (0, e.jsx)(l, {
  ref: i,
  gap: "xs",
  className: s,
  children: r.map((d, u) => /* @__PURE__ */ (0, e.jsxs)(m.Fragment, { children: [/* @__PURE__ */ (0, e.jsx)(x, {
    variant: a,
    size: n,
    ...o,
    children: d
  }), u < r.length - 1 && /* @__PURE__ */ (0, e.jsx)("span", {
    className: "text-muted-foreground text-xs",
    children: t
  })] }, b(d, u)))
}) : /* @__PURE__ */ (0, e.jsx)(l, {
  ref: i,
  gap: "xs",
  className: s,
  children: r.map((d, u) => /* @__PURE__ */ (0, e.jsx)(x, {
    variant: a,
    size: n,
    ...o,
    children: d
  }, b(d, u)))
}));
j.displayName = "Shortcut";
export {
  x as t
};

//# sourceMappingURL=Kbd.js.map