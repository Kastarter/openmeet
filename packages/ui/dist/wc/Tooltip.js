import { t as V } from "./vendor/react.js";
import { t as I } from "./dist.js";
import { n as r, r as $ } from "./utils.js";
import { a as B, i as S, n as q, o as E, r as L, s as O, t as D } from "./TooltipProvider.js";
var t = V(), F = I("data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 motion-reduce:animate-none z-50 w-fit max-w-xs origin-(--transform-origin) px-3 py-1.5 text-xs shadow-[var(--shadow-tooltip)]", {
  variants: {
    variant: {
      primary: "bg-foreground text-background",
      secondary: "bg-secondary text-secondary-foreground border border-border shadow-sm",
      info: "bg-info text-primary-foreground",
      success: "bg-success text-primary-foreground",
      warning: "bg-warning text-primary-foreground",
      destructive: "bg-destructive text-primary-foreground"
    },
    shape: {
      default: "rounded-md",
      rounded: "rounded-full"
    }
  },
  defaultVariants: {
    variant: "primary",
    shape: "default"
  }
}), G = I("size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] z-50 data-[side=bottom]:top-1 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5", {
  variants: { variant: {
    primary: "bg-foreground fill-foreground",
    secondary: "bg-secondary fill-secondary",
    info: "bg-info fill-info",
    success: "bg-success fill-success",
    warning: "bg-warning fill-warning",
    destructive: "bg-destructive fill-destructive"
  } },
  defaultVariants: { variant: "primary" }
});
function T({ delay: o = 0, ...e }) {
  return /* @__PURE__ */ (0, t.jsx)(D, {
    "data-slot": "tooltip-provider",
    delay: o,
    ...e
  });
}
function h(o) {
  return /* @__PURE__ */ (0, t.jsx)(O, {
    "data-slot": "tooltip",
    ...o
  });
}
function y(o) {
  return /* @__PURE__ */ (0, t.jsx)(E, {
    "data-slot": "tooltip-trigger",
    ...o
  });
}
function j({ className: o, side: e = "top", sideOffset: a = 4, align: i = "center", alignOffset: s = 0, variant: l = "primary", shape: d = "default", hideArrow: p = !1, children: n, ...c }) {
  return /* @__PURE__ */ (0, t.jsx)(B, { children: /* @__PURE__ */ (0, t.jsx)(S, {
    align: i,
    alignOffset: s,
    side: e,
    sideOffset: a,
    className: "isolate z-50",
    children: /* @__PURE__ */ (0, t.jsxs)(L, {
      "data-slot": "tooltip-popup",
      className: r(F({
        variant: l,
        shape: d
      }), o),
      ...c,
      children: [n, !p && /* @__PURE__ */ (0, t.jsx)(q, { className: G({ variant: l }) })]
    })
  }) });
}
function v({ children: o, className: e }) {
  return /* @__PURE__ */ (0, t.jsx)("span", {
    "data-slot": "tooltip-icon",
    className: r("shrink-0 [&>svg]:size-4", e),
    children: o
  });
}
v.displayName = "Tooltip.Icon";
function f({ src: o, alt: e, children: a, className: i }) {
  return a ? /* @__PURE__ */ (0, t.jsx)("span", {
    "data-slot": "tooltip-avatar",
    className: r("shrink-0", i),
    children: a
  }) : /* @__PURE__ */ (0, t.jsx)("img", {
    "data-slot": "tooltip-avatar",
    src: o,
    alt: e,
    className: r("size-4 shrink-0 rounded-full object-cover", i)
  });
}
f.displayName = "Tooltip.Avatar";
function g({ children: o, className: e }) {
  return /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "tooltip-content",
    className: r("flex flex-col gap-0.5", e),
    children: o
  });
}
g.displayName = "Tooltip.Content";
function x({ children: o, className: e }) {
  return /* @__PURE__ */ (0, t.jsx)("span", {
    "data-slot": "tooltip-title",
    className: r("text-xs font-semibold leading-4", e),
    children: o
  });
}
x.displayName = "Tooltip.Title";
function b({ children: o, className: e, variant: a = "primary" }) {
  return /* @__PURE__ */ (0, t.jsx)("span", {
    "data-slot": "tooltip-subtitle",
    className: r("text-xs font-medium leading-4", a === "secondary" ? "text-muted-foreground" : "text-inherit opacity-70", e),
    children: o
  });
}
b.displayName = "Tooltip.Subtitle";
function N({ children: o, className: e }) {
  return /* @__PURE__ */ (0, t.jsx)("span", {
    "data-slot": "tooltip-badge",
    className: r("shrink-0", e),
    children: o
  });
}
N.displayName = "Tooltip.Badge";
function w({ src: o, alt: e, layout: a = "vertical", className: i }) {
  return /* @__PURE__ */ (0, t.jsx)("img", {
    "data-slot": "tooltip-image",
    src: o,
    alt: e,
    className: r("rounded-md object-cover", a === "vertical" ? "w-full h-20" : "w-20 h-14 shrink-0", i)
  });
}
w.displayName = "Tooltip.Image";
function H({ children: o, content: e, variant: a, icon: i, avatar: s, subtitle: l, badge: d, image: p, imageLayout: n, hasRichContent: c, contentAlt: u }) {
  if (o) return o;
  const m = l && /* @__PURE__ */ (0, t.jsx)(b, {
    variant: a,
    children: l
  });
  return p ? /* @__PURE__ */ (0, t.jsxs)("div", {
    className: r("flex gap-1.5 delight-tooltip-stagger", n === "vertical" ? "flex-col" : "flex-row items-center"),
    children: [/* @__PURE__ */ (0, t.jsx)(w, {
      src: p,
      alt: u,
      layout: n,
      className: "delight-tooltip-image"
    }), /* @__PURE__ */ (0, t.jsxs)(g, { children: [/* @__PURE__ */ (0, t.jsx)(x, { children: e }), m] })]
  }) : c ? /* @__PURE__ */ (0, t.jsxs)("div", {
    className: "flex items-center gap-1.5 delight-tooltip-stagger",
    children: [
      s && (typeof s == "string" ? /* @__PURE__ */ (0, t.jsx)(f, {
        src: s,
        alt: u
      }) : /* @__PURE__ */ (0, t.jsx)(f, {
        alt: u,
        children: s
      })),
      i && /* @__PURE__ */ (0, t.jsx)(v, { children: i }),
      /* @__PURE__ */ (0, t.jsxs)(g, { children: [/* @__PURE__ */ (0, t.jsx)(x, { children: e }), m] }),
      d && /* @__PURE__ */ (0, t.jsx)(N, { children: d })
    ]
  }) : e;
}
var k = ({ trigger: o, content: e, variant: a = "primary", shape: i = "default", position: s = "top", align: l = "center", delayDuration: d, sideOffset: p = 6, icon: n, avatar: c, subtitle: u, badge: m, image: P, imageLayout: C, children: R }) => {
  const z = n || c || u || m || P, _ = C ?? "vertical", A = $(e);
  return /* @__PURE__ */ (0, t.jsx)(T, {
    delay: d,
    children: /* @__PURE__ */ (0, t.jsxs)(h, { children: [/* @__PURE__ */ (0, t.jsx)(y, { render: o }), /* @__PURE__ */ (0, t.jsx)(j, {
      side: s === "none" ? "top" : s,
      align: l,
      sideOffset: p,
      variant: a,
      shape: i,
      hideArrow: s === "none",
      className: r(z && "p-2"),
      children: /* @__PURE__ */ (0, t.jsx)(H, {
        content: e,
        variant: a,
        icon: n,
        avatar: c,
        subtitle: u,
        badge: m,
        image: P,
        imageLayout: _,
        hasRichContent: z,
        contentAlt: A,
        children: R
      })
    })] })
  });
};
k.displayName = "Tooltip";
T.displayName = "Tooltip.Provider";
h.displayName = "Tooltip.Root";
y.displayName = "Tooltip.Trigger";
j.displayName = "Tooltip.Popup";
var U = Object.assign(k, {
  Root: h,
  Provider: T,
  Trigger: y,
  Popup: j,
  Icon: v,
  Avatar: f,
  Content: g,
  Title: x,
  Subtitle: b,
  Badge: N,
  Image: w
});
export {
  U as t
};

//# sourceMappingURL=Tooltip.js.map