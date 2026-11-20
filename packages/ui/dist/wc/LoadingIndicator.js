import { t as f } from "./vendor/react.js";
import { t as p } from "./dist.js";
import { n as g } from "./utils.js";
var t = f(), v = p("flex flex-col items-center justify-center", {
  variants: { size: {
    sm: "gap-4",
    md: "gap-4",
    lg: "gap-4",
    xl: "gap-5"
  } },
  defaultVariants: { size: "sm" }
}), k = p("font-medium text-secondary-foreground text-center", {
  variants: { size: {
    sm: "text-sm leading-5",
    md: "text-sm leading-5",
    lg: "text-lg leading-7",
    xl: "text-lg leading-7"
  } },
  defaultVariants: { size: "sm" }
}), d = {
  sm: {
    dimension: 32,
    strokeWidth: 4
  },
  md: {
    dimension: 48,
    strokeWidth: 6
  },
  lg: {
    dimension: 56,
    strokeWidth: 6
  },
  xl: {
    dimension: 64,
    strokeWidth: 8
  }
}, y = 0.25, j = 0.6, I = 8.1, x = 331.875 / 360;
function _({ size: s, color: r = "var(--primary)", trackColor: i = "var(--border)" }) {
  const n = d[s], e = n.dimension / 2, a = (n.dimension - n.strokeWidth) / 2, o = 2 * Math.PI * a, c = o * y;
  return /* @__PURE__ */ (0, t.jsxs)("svg", {
    width: n.dimension,
    height: n.dimension,
    viewBox: `0 0 ${n.dimension} ${n.dimension}`,
    className: "animate-spin motion-reduce:animate-none",
    style: { animationDuration: "1s" },
    "aria-hidden": "true",
    children: [/* @__PURE__ */ (0, t.jsx)("circle", {
      cx: e,
      cy: e,
      r: a,
      fill: "none",
      stroke: i,
      strokeWidth: n.strokeWidth,
      strokeLinecap: "round"
    }), /* @__PURE__ */ (0, t.jsx)("circle", {
      cx: e,
      cy: e,
      r: a,
      fill: "none",
      stroke: r,
      strokeWidth: n.strokeWidth,
      strokeLinecap: "round",
      strokeDasharray: `${c} ${o - c}`,
      transform: `rotate(-90 ${e} ${e})`
    })]
  });
}
function L({ size: s, color: r = "var(--primary)", trackColor: i = "var(--background)" }) {
  const n = d[s], e = n.dimension / 2, a = (n.dimension - n.strokeWidth) / 2, o = 2 * Math.PI * a, c = o * j;
  return /* @__PURE__ */ (0, t.jsxs)("svg", {
    width: n.dimension,
    height: n.dimension,
    viewBox: `0 0 ${n.dimension} ${n.dimension}`,
    className: "animate-spin motion-reduce:animate-none",
    style: { animationDuration: "0.8s" },
    "aria-hidden": "true",
    children: [/* @__PURE__ */ (0, t.jsx)("circle", {
      cx: e,
      cy: e,
      r: a,
      fill: "none",
      stroke: i,
      strokeWidth: n.strokeWidth,
      strokeLinecap: "round"
    }), /* @__PURE__ */ (0, t.jsx)("circle", {
      cx: e,
      cy: e,
      r: a,
      fill: "none",
      stroke: r,
      strokeWidth: n.strokeWidth,
      strokeLinecap: "round",
      strokeDasharray: `${c} ${o - c}`,
      transform: `rotate(-135 ${e} ${e})`
    })]
  });
}
function W({ size: s, color: r = "var(--primary)" }) {
  const i = d[s], n = i.dimension / 2, e = (i.dimension - i.strokeWidth) / 2, a = 2 * Math.PI * e, o = Math.round(a / I), c = i.strokeWidth / 2;
  return /* @__PURE__ */ (0, t.jsx)("svg", {
    width: i.dimension,
    height: i.dimension,
    viewBox: `0 0 ${i.dimension} ${i.dimension}`,
    className: "animate-spin motion-reduce:animate-none",
    style: { animationDuration: "1s" },
    "aria-hidden": "true",
    children: Array.from({ length: o }).map((l, h) => {
      const m = h / o, u = (m * 360 - 90) * Math.PI / 180;
      return /* @__PURE__ */ (0, t.jsx)("circle", {
        cx: n + e * Math.cos(u),
        cy: n + e * Math.sin(u),
        r: c,
        fill: r,
        opacity: m > x ? 0 : 1 - m / x
      }, h);
    })
  });
}
function $({ size: s, color: r = "var(--primary)" }) {
  const i = d[s], n = i.dimension * 0.35;
  return /* @__PURE__ */ (0, t.jsxs)("svg", {
    width: i.dimension,
    height: i.dimension,
    viewBox: `0 0 ${i.dimension} ${i.dimension}`,
    "aria-hidden": "true",
    children: [/* @__PURE__ */ (0, t.jsx)("circle", {
      cx: i.dimension / 2,
      cy: i.dimension / 2,
      r: n,
      fill: r,
      opacity: 0.15
    }), /* @__PURE__ */ (0, t.jsx)("circle", {
      cx: i.dimension / 2,
      cy: i.dimension / 2,
      r: n * 0.6,
      fill: r,
      className: "delight-breathing"
    })]
  });
}
function N({ variant: s, size: r, color: i, trackColor: n }) {
  switch (s) {
    case "line-spinner":
      return /* @__PURE__ */ (0, t.jsx)(L, {
        size: r,
        color: i,
        trackColor: n
      });
    case "dot-circle":
      return /* @__PURE__ */ (0, t.jsx)(W, {
        size: r,
        color: i
      });
    case "breathing":
      return /* @__PURE__ */ (0, t.jsx)($, {
        size: r,
        color: i
      });
    default:
      return /* @__PURE__ */ (0, t.jsx)(_, {
        size: r,
        color: i,
        trackColor: n
      });
  }
}
function S({ variant: s = "line-simple", size: r = "sm", showText: i = !1, text: n = "Loading...", color: e, trackColor: a, className: o, ...c }) {
  const l = r || "sm";
  return /* @__PURE__ */ (0, t.jsxs)("output", {
    "data-slot": "loading-indicator",
    className: g(v({ size: r }), "delight-spinner-entrance", o),
    "aria-live": "polite",
    "aria-busy": "true",
    ...c,
    children: [/* @__PURE__ */ (0, t.jsx)(N, {
      variant: s,
      size: l,
      color: e,
      trackColor: a
    }), i && /* @__PURE__ */ (0, t.jsxs)("p", {
      className: g(k({ size: r }), "delight-loading-text"),
      children: [n, /* @__PURE__ */ (0, t.jsx)("span", {
        className: "sr-only",
        children: " in progress"
      })]
    })]
  });
}
S.displayName = "LoadingIndicator";
export {
  S as t
};

//# sourceMappingURL=LoadingIndicator.js.map