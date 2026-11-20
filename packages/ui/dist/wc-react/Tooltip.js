import { t as C } from "./dist.js";
import { f as r, p as B } from "./_shared.js";
import { a as S, i as _, n as E, o as L, r as O, s as q, t as D } from "./TooltipProvider.js";
import { jsx as o, jsxs as m } from "react/jsx-runtime";
var F = C("data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 motion-reduce:animate-none z-50 w-fit max-w-xs origin-(--transform-origin) px-3 py-1.5 text-xs shadow-[var(--shadow-tooltip)]", {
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
}), G = C("size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] z-50 data-[side=bottom]:top-1 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5", {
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
function y({ delay: t = 0, ...e }) {
  return /* @__PURE__ */ o(D, {
    "data-slot": "tooltip-provider",
    delay: t,
    ...e
  });
}
function v(t) {
  return /* @__PURE__ */ o(q, {
    "data-slot": "tooltip",
    ...t
  });
}
function x(t) {
  return /* @__PURE__ */ o(L, {
    "data-slot": "tooltip-trigger",
    ...t
  });
}
function b({ className: t, side: e = "top", sideOffset: a = 4, align: i = "center", alignOffset: l = 0, variant: s = "primary", shape: d = "default", hideArrow: p = !1, children: n, ...c }) {
  return /* @__PURE__ */ o(S, { children: /* @__PURE__ */ o(_, {
    align: i,
    alignOffset: l,
    side: e,
    sideOffset: a,
    className: "isolate z-50",
    children: /* @__PURE__ */ m(O, {
      "data-slot": "tooltip-popup",
      className: r(F({
        variant: s,
        shape: d
      }), t),
      ...c,
      children: [n, !p && /* @__PURE__ */ o(E, { className: G({ variant: s }) })]
    })
  }) });
}
function N({ children: t, className: e }) {
  return /* @__PURE__ */ o("span", {
    "data-slot": "tooltip-icon",
    className: r("shrink-0 [&>svg]:size-4", e),
    children: t
  });
}
N.displayName = "Tooltip.Icon";
function g({ src: t, alt: e, children: a, className: i }) {
  return a ? /* @__PURE__ */ o("span", {
    "data-slot": "tooltip-avatar",
    className: r("shrink-0", i),
    children: a
  }) : /* @__PURE__ */ o("img", {
    "data-slot": "tooltip-avatar",
    src: t,
    alt: e,
    className: r("size-4 shrink-0 rounded-full object-cover", i)
  });
}
g.displayName = "Tooltip.Avatar";
function T({ children: t, className: e }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "tooltip-content",
    className: r("flex flex-col gap-0.5", e),
    children: t
  });
}
T.displayName = "Tooltip.Content";
function h({ children: t, className: e }) {
  return /* @__PURE__ */ o("span", {
    "data-slot": "tooltip-title",
    className: r("text-xs font-semibold leading-4", e),
    children: t
  });
}
h.displayName = "Tooltip.Title";
function w({ children: t, className: e, variant: a = "primary" }) {
  return /* @__PURE__ */ o("span", {
    "data-slot": "tooltip-subtitle",
    className: r("text-xs font-medium leading-4", a === "secondary" ? "text-muted-foreground" : "text-inherit opacity-70", e),
    children: t
  });
}
w.displayName = "Tooltip.Subtitle";
function P({ children: t, className: e }) {
  return /* @__PURE__ */ o("span", {
    "data-slot": "tooltip-badge",
    className: r("shrink-0", e),
    children: t
  });
}
P.displayName = "Tooltip.Badge";
function z({ src: t, alt: e, layout: a = "vertical", className: i }) {
  return /* @__PURE__ */ o("img", {
    "data-slot": "tooltip-image",
    src: t,
    alt: e,
    className: r("rounded-md object-cover", a === "vertical" ? "w-full h-20" : "w-20 h-14 shrink-0", i)
  });
}
z.displayName = "Tooltip.Image";
function H({ children: t, content: e, variant: a, icon: i, avatar: l, subtitle: s, badge: d, image: p, imageLayout: n, hasRichContent: c, contentAlt: u }) {
  if (t) return t;
  const f = s && /* @__PURE__ */ o(w, {
    variant: a,
    children: s
  });
  return p ? /* @__PURE__ */ m("div", {
    className: r("flex gap-1.5 delight-tooltip-stagger", n === "vertical" ? "flex-col" : "flex-row items-center"),
    children: [/* @__PURE__ */ o(z, {
      src: p,
      alt: u,
      layout: n,
      className: "delight-tooltip-image"
    }), /* @__PURE__ */ m(T, { children: [/* @__PURE__ */ o(h, { children: e }), f] })]
  }) : c ? /* @__PURE__ */ m("div", {
    className: "flex items-center gap-1.5 delight-tooltip-stagger",
    children: [
      l && (typeof l == "string" ? /* @__PURE__ */ o(g, {
        src: l,
        alt: u
      }) : /* @__PURE__ */ o(g, {
        alt: u,
        children: l
      })),
      i && /* @__PURE__ */ o(N, { children: i }),
      /* @__PURE__ */ m(T, { children: [/* @__PURE__ */ o(h, { children: e }), f] }),
      d && /* @__PURE__ */ o(P, { children: d })
    ]
  }) : e;
}
var R = ({ trigger: t, content: e, variant: a = "primary", shape: i = "default", position: l = "top", align: s = "center", delayDuration: d, sideOffset: p = 6, icon: n, avatar: c, subtitle: u, badge: f, image: I, imageLayout: j, children: A }) => {
  const k = n || c || u || f || I, V = j ?? "vertical", $ = B(e);
  return /* @__PURE__ */ o(y, {
    delay: d,
    children: /* @__PURE__ */ m(v, { children: [/* @__PURE__ */ o(x, { render: t }), /* @__PURE__ */ o(b, {
      side: l === "none" ? "top" : l,
      align: s,
      sideOffset: p,
      variant: a,
      shape: i,
      hideArrow: l === "none",
      className: r(k && "p-2"),
      children: /* @__PURE__ */ o(H, {
        content: e,
        variant: a,
        icon: n,
        avatar: c,
        subtitle: u,
        badge: f,
        image: I,
        imageLayout: V,
        hasRichContent: k,
        contentAlt: $,
        children: A
      })
    })] })
  });
};
R.displayName = "Tooltip";
y.displayName = "Tooltip.Provider";
v.displayName = "Tooltip.Root";
x.displayName = "Tooltip.Trigger";
b.displayName = "Tooltip.Popup";
var U = Object.assign(R, {
  Root: v,
  Provider: y,
  Trigger: x,
  Popup: b,
  Icon: N,
  Avatar: g,
  Content: T,
  Title: h,
  Subtitle: w,
  Badge: P,
  Image: z
});
export {
  U as t
};

//# sourceMappingURL=Tooltip.js.map