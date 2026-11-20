import { t as k } from "./dist.js";
import { f } from "./_shared.js";
import { jsx as r, jsxs as d } from "react/jsx-runtime";
var v = k("flex flex-col items-center justify-center", {
  variants: { size: {
    sm: "gap-4",
    md: "gap-4",
    lg: "gap-4",
    xl: "gap-5"
  } },
  defaultVariants: { size: "sm" }
}), x = k("font-medium text-secondary-foreground text-center", {
  variants: { size: {
    sm: "text-sm leading-5",
    md: "text-sm leading-5",
    lg: "text-lg leading-7",
    xl: "text-lg leading-7"
  } },
  defaultVariants: { size: "sm" }
}), m = {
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
}, y = 0.25, I = 0.6, L = 8.1, p = 331.875 / 360;
function W({ size: s, color: t = "var(--primary)", trackColor: i = "var(--border)" }) {
  const n = m[s], e = n.dimension / 2, o = (n.dimension - n.strokeWidth) / 2, a = 2 * Math.PI * o, c = a * y;
  return /* @__PURE__ */ d("svg", {
    width: n.dimension,
    height: n.dimension,
    viewBox: `0 0 ${n.dimension} ${n.dimension}`,
    className: "animate-spin motion-reduce:animate-none",
    style: { animationDuration: "1s" },
    "aria-hidden": "true",
    children: [/* @__PURE__ */ r("circle", {
      cx: e,
      cy: e,
      r: o,
      fill: "none",
      stroke: i,
      strokeWidth: n.strokeWidth,
      strokeLinecap: "round"
    }), /* @__PURE__ */ r("circle", {
      cx: e,
      cy: e,
      r: o,
      fill: "none",
      stroke: t,
      strokeWidth: n.strokeWidth,
      strokeLinecap: "round",
      strokeDasharray: `${c} ${a - c}`,
      transform: `rotate(-90 ${e} ${e})`
    })]
  });
}
function $({ size: s, color: t = "var(--primary)", trackColor: i = "var(--background)" }) {
  const n = m[s], e = n.dimension / 2, o = (n.dimension - n.strokeWidth) / 2, a = 2 * Math.PI * o, c = a * I;
  return /* @__PURE__ */ d("svg", {
    width: n.dimension,
    height: n.dimension,
    viewBox: `0 0 ${n.dimension} ${n.dimension}`,
    className: "animate-spin motion-reduce:animate-none",
    style: { animationDuration: "0.8s" },
    "aria-hidden": "true",
    children: [/* @__PURE__ */ r("circle", {
      cx: e,
      cy: e,
      r: o,
      fill: "none",
      stroke: i,
      strokeWidth: n.strokeWidth,
      strokeLinecap: "round"
    }), /* @__PURE__ */ r("circle", {
      cx: e,
      cy: e,
      r: o,
      fill: "none",
      stroke: t,
      strokeWidth: n.strokeWidth,
      strokeLinecap: "round",
      strokeDasharray: `${c} ${a - c}`,
      transform: `rotate(-135 ${e} ${e})`
    })]
  });
}
function _({ size: s, color: t = "var(--primary)" }) {
  const i = m[s], n = i.dimension / 2, e = (i.dimension - i.strokeWidth) / 2, o = 2 * Math.PI * e, a = Math.round(o / L), c = i.strokeWidth / 2;
  return /* @__PURE__ */ r("svg", {
    width: i.dimension,
    height: i.dimension,
    viewBox: `0 0 ${i.dimension} ${i.dimension}`,
    className: "animate-spin motion-reduce:animate-none",
    style: { animationDuration: "1s" },
    "aria-hidden": "true",
    children: Array.from({ length: a }).map((h, u) => {
      const l = u / a, g = (l * 360 - 90) * Math.PI / 180;
      return /* @__PURE__ */ r("circle", {
        cx: n + e * Math.cos(g),
        cy: n + e * Math.sin(g),
        r: c,
        fill: t,
        opacity: l > p ? 0 : 1 - l / p
      }, u);
    })
  });
}
function N({ size: s, color: t = "var(--primary)" }) {
  const i = m[s], n = i.dimension * 0.35;
  return /* @__PURE__ */ d("svg", {
    width: i.dimension,
    height: i.dimension,
    viewBox: `0 0 ${i.dimension} ${i.dimension}`,
    "aria-hidden": "true",
    children: [/* @__PURE__ */ r("circle", {
      cx: i.dimension / 2,
      cy: i.dimension / 2,
      r: n,
      fill: t,
      opacity: 0.15
    }), /* @__PURE__ */ r("circle", {
      cx: i.dimension / 2,
      cy: i.dimension / 2,
      r: n * 0.6,
      fill: t,
      className: "delight-breathing"
    })]
  });
}
function S({ variant: s, size: t, color: i, trackColor: n }) {
  switch (s) {
    case "line-spinner":
      return /* @__PURE__ */ r($, {
        size: t,
        color: i,
        trackColor: n
      });
    case "dot-circle":
      return /* @__PURE__ */ r(_, {
        size: t,
        color: i
      });
    case "breathing":
      return /* @__PURE__ */ r(N, {
        size: t,
        color: i
      });
    default:
      return /* @__PURE__ */ r(W, {
        size: t,
        color: i,
        trackColor: n
      });
  }
}
function A({ variant: s = "line-simple", size: t = "sm", showText: i = !1, text: n = "Loading...", color: e, trackColor: o, className: a, ...c }) {
  const h = t || "sm";
  return /* @__PURE__ */ d("output", {
    "data-slot": "loading-indicator",
    className: f(v({ size: t }), "delight-spinner-entrance", a),
    "aria-live": "polite",
    "aria-busy": "true",
    ...c,
    children: [/* @__PURE__ */ r(S, {
      variant: s,
      size: h,
      color: e,
      trackColor: o
    }), i && /* @__PURE__ */ d("p", {
      className: f(x({ size: t }), "delight-loading-text"),
      children: [n, /* @__PURE__ */ r("span", {
        className: "sr-only",
        children: " in progress"
      })]
    })]
  });
}
A.displayName = "LoadingIndicator";
export {
  A as t
};

//# sourceMappingURL=LoadingIndicator.js.map