import { t as R } from "./dist.js";
import { t as A } from "./Avatar.js";
import { c as G, t as z } from "./useRenderElement.js";
import { f as k } from "./_shared.js";
import { t as X } from "./visuallyHidden.js";
import { t as Z } from "./useValueAsRef.js";
import { r as q, t as J } from "./valueToPercent.js";
import * as f from "react";
import { forwardRef as K } from "react";
import { jsx as r, jsxs as y } from "react/jsx-runtime";
var O = /* @__PURE__ */ f.createContext(void 0);
function V() {
  const e = f.useContext(O);
  if (e === void 0) throw new Error(G(51));
  return e;
}
var I = /* @__PURE__ */ (function(e) {
  return e.complete = "data-complete", e.indeterminate = "data-indeterminate", e.progressing = "data-progressing", e;
})({}), $ = { status(e) {
  return e === "progressing" ? { [I.progressing]: "" } : e === "complete" ? { [I.complete]: "" } : e === "indeterminate" ? { [I.indeterminate]: "" } : null;
} };
function Q(e, t) {
  return t == null ? "indeterminate progress" : e || `${t}%`;
}
var Y = /* @__PURE__ */ f.forwardRef(function(t, a) {
  const { format: d, getAriaValueText: l = Q, locale: n, max: s = 100, min: o = 0, value: i, render: c, className: g, children: p, style: _, ...M } = t, [x, v] = f.useState(), u = Z(d);
  let m = "indeterminate";
  Number.isFinite(i) && (m = i === s ? "complete" : "progressing");
  const w = q(i, n, u.current), b = f.useMemo(() => ({ status: m }), [m]), N = {
    "aria-labelledby": x,
    "aria-valuemax": s,
    "aria-valuemin": o,
    "aria-valuenow": i ?? void 0,
    "aria-valuetext": l(w, i),
    role: "progressbar",
    children: /* @__PURE__ */ y(f.Fragment, { children: [p, /* @__PURE__ */ r("span", {
      role: "presentation",
      style: X,
      children: "x"
    })] })
  }, T = f.useMemo(() => ({
    formattedValue: w,
    max: s,
    min: o,
    setLabelId: v,
    state: b,
    status: m,
    value: i
  }), [
    w,
    s,
    o,
    v,
    b,
    m,
    i
  ]), h = z("div", t, {
    state: b,
    ref: a,
    props: [N, M],
    stateAttributesMapping: $
  });
  return /* @__PURE__ */ r(O.Provider, {
    value: T,
    children: h
  });
}), ee = /* @__PURE__ */ f.forwardRef(function(t, a) {
  const { render: d, className: l, style: n, ...s } = t, { state: o } = V();
  return z("div", t, {
    state: o,
    ref: a,
    props: s,
    stateAttributesMapping: $
  });
}), re = /* @__PURE__ */ f.forwardRef(function(t, a) {
  const { render: d, className: l, style: n, ...s } = t, { max: o, min: i, value: c, state: g } = V(), p = Number.isFinite(c) && c !== null ? J(c, i, o) : null;
  return z("div", t, {
    state: g,
    ref: a,
    props: [{ style: p == null ? {} : {
      insetInlineStart: 0,
      height: "inherit",
      width: `${p}%`
    } }, s],
    stateAttributesMapping: $
  });
}), te = [
  25,
  50,
  75
], ae = 500, ne = R("", {
  variants: { size: {
    sm: "h-1.5",
    md: "h-2",
    lg: "h-3"
  } },
  defaultVariants: { size: "md" }
}), se = R("rounded-l-full transition-all duration-300 ease-out motion-reduce:transition-none", {
  variants: { variant: {
    default: "bg-primary",
    success: "bg-success",
    warning: "bg-warning",
    destructive: "bg-destructive",
    info: "bg-info",
    gradient: "bg-gradient-to-r from-primary/60 to-primary"
  } },
  defaultVariants: { variant: "default" }
}), ie = R("rounded-full h-4 w-1 transition-[background-color,transform] duration-200 ease-out motion-reduce:transition-none", {
  variants: {
    variant: {
      default: "",
      success: "",
      warning: "",
      destructive: "",
      info: "",
      gradient: ""
    },
    filled: {
      true: "",
      false: "bg-primary/20"
    }
  },
  compoundVariants: [
    {
      variant: "default",
      filled: !0,
      className: "bg-primary"
    },
    {
      variant: "success",
      filled: !0,
      className: "bg-success"
    },
    {
      variant: "warning",
      filled: !0,
      className: "bg-warning"
    },
    {
      variant: "destructive",
      filled: !0,
      className: "bg-destructive"
    },
    {
      variant: "info",
      filled: !0,
      className: "bg-info"
    },
    {
      variant: "gradient",
      filled: !0,
      className: "bg-primary"
    }
  ],
  defaultVariants: {
    variant: "default",
    filled: !1
  }
}), oe = 25, le = {
  sm: {
    dimension: 80,
    strokeWidth: 6,
    fontSize: "text-sm"
  },
  md: {
    dimension: 100,
    strokeWidth: 8,
    fontSize: "text-base"
  },
  lg: {
    dimension: 120,
    strokeWidth: 10,
    fontSize: "text-lg"
  }
}, ce = {
  default: "text-muted-foreground",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
  info: "text-info",
  gradient: "text-muted-foreground"
}, de = {
  default: "var(--primary)",
  success: "var(--success)",
  warning: "var(--warning)",
  destructive: "var(--destructive)",
  info: "var(--info)",
  gradient: "var(--primary)"
};
function L(e) {
  return Number.isFinite(e) ? Math.min(100, Math.max(0, e)) : 0;
}
function me(e) {
  return Number.isFinite(e) ? Math.max(1, Math.floor(e)) : oe;
}
function ue(e, t) {
  return typeof e == "number" && Number.isFinite(e) && e > 0 ? e : t;
}
function fe({ className: e, size: t, ...a }) {
  return /* @__PURE__ */ r(ee, {
    className: k("bg-primary/20 rounded-full relative flex w-full items-center overflow-hidden", ne({ size: t }), e),
    "data-slot": "progress-track",
    ...a
  });
}
function ge({ className: e, variant: t, value: a, ...d }) {
  const l = a ?? 0, [n, s] = f.useState(() => ({
    value: l,
    active: !1,
    token: 0
  }));
  if (n.value !== l) {
    const o = te.some((i) => n.value < i && l >= i && l < 100);
    s({
      value: l,
      active: o,
      token: o ? n.token + 1 : n.token
    });
  }
  return f.useEffect(() => {
    if (!n.active) return;
    const o = n.token, i = setTimeout(() => {
      s((c) => c.token === o ? {
        ...c,
        active: !1
      } : c);
    }, ae);
    return () => clearTimeout(i);
  }, [n.active, n.token]), /* @__PURE__ */ r(re, {
    "data-slot": "progress-indicator",
    className: k(se({ variant: t }), a === 100 && "rounded-full animate-[progress-complete_600ms_ease-out_1] motion-reduce:animate-none", n.active && "animate-[delight-pulse-once_500ms_ease-out_1] motion-reduce:animate-none", e),
    style: a === 100 ? { boxShadow: "0 0 8px 2px color-mix(in srgb, currentColor 30%, transparent)" } : void 0,
    ...d
  });
}
function pe({ value: e, formattedValue: t }) {
  return /* @__PURE__ */ r("div", {
    "data-slot": "progress-floating-tooltip",
    className: "absolute top-full -translate-x-1/2 z-10 mt-1 animate-[delight-fade-in-up_200ms_ease-out] motion-reduce:animate-none",
    style: { left: `${Math.max(0, Math.min(100, e))}%` },
    children: /* @__PURE__ */ y("div", {
      className: "flex flex-col items-center",
      children: [/* @__PURE__ */ r("div", { className: "w-0 h-0 border-l-[5px] border-r-[5px] border-b-[6px] border-l-transparent border-r-transparent border-b-foreground" }), /* @__PURE__ */ r("div", {
        className: "bg-foreground text-background px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap",
        children: t
      })]
    })
  });
}
function ve({ value: e, avatarSrc: t, avatarFallback: a }) {
  return /* @__PURE__ */ r("div", {
    "data-slot": "progress-avatar-tooltip",
    className: "absolute bottom-full -translate-x-1/2 z-10 mb-1 animate-[delight-fade-in-up_200ms_ease-out] motion-reduce:animate-none",
    style: { left: `${Math.max(0, Math.min(100, e))}%` },
    children: /* @__PURE__ */ y("div", {
      className: "flex flex-col items-center",
      children: [/* @__PURE__ */ r(A, {
        src: t,
        fallback: a,
        ring: "primary",
        className: "size-9 shadow-md"
      }), /* @__PURE__ */ r("div", { className: "w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-primary -mt-px" })]
    })
  });
}
function he({ value: e, variant: t, size: a, label: d, subLabel: l, showValue: n, labelPosition: s, formattedValue: o, icon: i, avatarSrc: c, avatarFallback: g, className: p, ref: _, ...M }) {
  const x = d || n && s === "inline", v = s === "tooltip", u = c && !d;
  return /* @__PURE__ */ y(Y, {
    ref: _,
    value: e,
    "aria-label": d || `Progress: ${o}`,
    "data-slot": "progress",
    className: k("flex flex-col gap-2 w-full", p),
    ...M,
    children: [
      x && /* @__PURE__ */ y("div", {
        className: "flex items-center justify-between gap-2",
        children: [/* @__PURE__ */ y("div", {
          className: "flex items-center gap-2 flex-1 min-w-0",
          children: [c && d && /* @__PURE__ */ r(A, {
            src: c,
            fallback: g,
            className: "size-6 shrink-0"
          }), d && /* @__PURE__ */ r("span", {
            className: "text-sm font-medium text-foreground truncate",
            children: d
          })]
        }), n && s === "inline" && /* @__PURE__ */ r("span", {
          className: "text-sm font-medium text-foreground shrink-0",
          children: o
        })]
      }),
      /* @__PURE__ */ y("div", {
        className: "flex items-center gap-2",
        children: [i && /* @__PURE__ */ r("div", {
          className: "shrink-0 flex items-center justify-center size-6 rounded-xl border border-dashed border-muted-foreground p-1",
          children: i
        }), /* @__PURE__ */ y("div", {
          className: k("relative flex-1", (v || u) && "overflow-visible"),
          children: [
            v && /* @__PURE__ */ r(pe, {
              value: e,
              formattedValue: o
            }),
            u && /* @__PURE__ */ r(ve, {
              value: e,
              avatarSrc: c,
              avatarFallback: g
            }),
            /* @__PURE__ */ r(fe, {
              size: a,
              children: /* @__PURE__ */ r(ge, {
                variant: t,
                value: e
              })
            })
          ]
        })]
      }),
      l && /* @__PURE__ */ r("span", {
        className: k("text-sm", ce[t]),
        children: l
      })
    ]
  });
}
function xe({ value: e, variant: t, label: a, showValue: d, formattedValue: l, segments: n, className: s, ref: o, ...i }) {
  const c = Math.round(e / 100 * n), g = f.useRef(c), p = f.useId(), _ = c >= g.current ? 1 : -1;
  return f.useEffect(() => {
    g.current = c;
  }), /* @__PURE__ */ y("div", {
    ref: o,
    "data-slot": "progress",
    className: k("flex flex-col gap-2 w-full", s),
    ...i,
    children: [(a || d) && /* @__PURE__ */ y("div", {
      className: "flex items-center justify-between gap-2",
      children: [a && /* @__PURE__ */ r("span", {
        id: p,
        className: "text-sm font-medium text-foreground",
        children: a
      }), d && /* @__PURE__ */ r("span", {
        className: "text-sm font-medium text-foreground",
        children: l
      })]
    }), /* @__PURE__ */ r("div", {
      className: "flex gap-1",
      role: "progressbar",
      "aria-valuenow": e,
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-valuetext": l,
      ...a ? { "aria-labelledby": p } : { "aria-label": `Progress: ${l}` },
      children: Array.from({ length: n }).map((M, x) => {
        const v = x < c, u = _ >= 0 ? x : n - 1 - x;
        return /* @__PURE__ */ r("div", {
          className: ie({
            variant: t,
            filled: v
          }),
          style: { transitionDelay: `${u * 20}ms` }
        }, x);
      })
    })]
  });
}
function be({ value: e, variant: t, size: a, shape: d, label: l, showValue: n, formattedValue: s, avatarSrc: o, avatarFallback: i, strokeWidth: c, color: g, trackColor: p, className: _, ref: M, ...x }) {
  const v = le[a], u = ue(c, v.strokeWidth), m = v.dimension, w = (m - u * 2 - u) / 2, b = m / 2, N = 2 * Math.PI * w, T = L(e), h = d === "half", S = h ? 0.5 : 1, D = N * (1 - T / 100 * S), F = N * (1 - S), j = h ? 180 : -90, H = h ? m / 2 + u : m, C = h ? m / 2 + u : m, W = g || de[t], B = p || "color-mix(in srgb, var(--primary) 20%, transparent)", U = a === "sm" ? "size-10" : a === "md" ? "size-12" : "size-16", P = h ? m / 2 : b, E = `rotate(${j} ${b} ${P})`;
  return /* @__PURE__ */ y("div", {
    ref: M,
    "data-slot": "progress",
    className: k("relative flex items-center justify-center", _),
    style: {
      width: m,
      height: C
    },
    role: "progressbar",
    "aria-valuenow": T,
    "aria-valuemin": 0,
    "aria-valuemax": 100,
    "aria-valuetext": s,
    "aria-label": l || `Progress: ${s}`,
    ...x,
    children: [/* @__PURE__ */ y("svg", {
      width: m,
      height: C,
      viewBox: `0 0 ${m} ${H}`,
      className: "overflow-visible",
      children: [/* @__PURE__ */ r("circle", {
        cx: b,
        cy: P,
        r: w,
        fill: "none",
        stroke: B,
        strokeWidth: u,
        strokeLinecap: "round",
        strokeDasharray: N,
        strokeDashoffset: F,
        transform: E
      }), /* @__PURE__ */ r("circle", {
        cx: b,
        cy: P,
        r: w,
        fill: "none",
        stroke: W,
        strokeWidth: u,
        strokeLinecap: "round",
        strokeDasharray: N,
        strokeDashoffset: D,
        transform: E,
        className: k("transition-[stroke-dashoffset,filter] duration-500 ease-out motion-reduce:transition-none", T === 100 && "drop-shadow-[0_0_6px_var(--primary)] motion-reduce:drop-shadow-none")
      })]
    }), /* @__PURE__ */ r("div", {
      className: k("absolute flex flex-col items-center justify-center", h && "translate-y-[20%]"),
      children: o ? /* @__PURE__ */ r(A, {
        src: o,
        fallback: i,
        className: U
      }) : n && /* @__PURE__ */ r("span", {
        className: k("font-medium text-foreground tracking-tight", v.fontSize, T === 100 && "animate-[scale-in_300ms_ease-out] motion-reduce:animate-none"),
        children: s
      })
    })]
  });
}
var Ne = K(({ type: e, value: t = 0, circular: a, segments: d, variant: l = "default", size: n = "md", label: s, subLabel: o, showValue: i = !1, labelPosition: c = "inline", valueFormat: g, icon: p, avatarSrc: _, avatarFallback: M, strokeWidth: x, color: v, trackColor: u, className: m, ...w }, b) => {
  const N = L(t), T = me(d), h = e || (a ? "circular" : d !== void 0 ? "segmented" : "linear"), S = g ? g(N) : `${Math.round(N)}%`;
  return h === "circular" || h === "half" ? /* @__PURE__ */ r(be, {
    ref: b,
    value: N,
    variant: l,
    size: n,
    shape: h === "half" ? "half" : "circle",
    label: s,
    showValue: i,
    formattedValue: S,
    avatarSrc: _,
    avatarFallback: M,
    strokeWidth: x,
    color: v,
    trackColor: u,
    className: m,
    ...w
  }) : h === "segmented" ? /* @__PURE__ */ r(xe, {
    ref: b,
    value: N,
    variant: l,
    label: s,
    showValue: i,
    formattedValue: S,
    segments: T,
    className: m,
    ...w
  }) : /* @__PURE__ */ r(he, {
    ref: b,
    value: N,
    variant: l,
    size: n,
    label: s,
    subLabel: o,
    showValue: i,
    labelPosition: c,
    formattedValue: S,
    icon: p,
    avatarSrc: _,
    avatarFallback: M,
    className: m,
    ...w
  });
});
Ne.displayName = "Progress";
export {
  Ne as t
};

//# sourceMappingURL=Progress.js.map