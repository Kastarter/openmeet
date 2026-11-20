import { a as U } from "./rolldown-runtime.js";
import { i as q, t as G } from "./vendor/react.js";
import { t as P } from "./dist.js";
import { t as I } from "./Avatar.js";
import { c as X, t as A } from "./useRenderElement.js";
import { n as y } from "./utils.js";
import { t as Z } from "./visuallyHidden.js";
import { t as J } from "./useValueAsRef.js";
import { r as K, t as Q } from "./valueToPercent.js";
var f = /* @__PURE__ */ U(q(), 1), C = /* @__PURE__ */ f.createContext(void 0);
function E() {
  const e = f.useContext(C);
  if (e === void 0) throw new Error(X(51));
  return e;
}
var T = /* @__PURE__ */ (function(e) {
  return e.complete = "data-complete", e.indeterminate = "data-indeterminate", e.progressing = "data-progressing", e;
})({}), R = { status(e) {
  return e === "progressing" ? { [T.progressing]: "" } : e === "complete" ? { [T.complete]: "" } : e === "indeterminate" ? { [T.indeterminate]: "" } : null;
} }, r = G();
function Y(e, t) {
  return t == null ? "indeterminate progress" : e || `${t}%`;
}
var ee = /* @__PURE__ */ f.forwardRef(function(t, s) {
  const { format: d, getAriaValueText: l = Y, locale: a, max: n = 100, min: o = 0, value: i, render: c, className: g, children: x, style: w, ...k } = t, [h, p] = f.useState(), u = J(d);
  let m = "indeterminate";
  Number.isFinite(i) && (m = i === n ? "complete" : "progressing");
  const j = K(i, a, u.current), b = f.useMemo(() => ({ status: m }), [m]), N = {
    "aria-labelledby": h,
    "aria-valuemax": n,
    "aria-valuemin": o,
    "aria-valuenow": i ?? void 0,
    "aria-valuetext": l(j, i),
    role: "progressbar",
    children: /* @__PURE__ */ (0, r.jsxs)(f.Fragment, { children: [x, /* @__PURE__ */ (0, r.jsx)("span", {
      role: "presentation",
      style: Z,
      children: "x"
    })] })
  }, _ = f.useMemo(() => ({
    formattedValue: j,
    max: n,
    min: o,
    setLabelId: p,
    state: b,
    status: m,
    value: i
  }), [
    j,
    n,
    o,
    p,
    b,
    m,
    i
  ]), v = A("div", t, {
    state: b,
    ref: s,
    props: [N, k],
    stateAttributesMapping: R
  });
  return /* @__PURE__ */ (0, r.jsx)(C.Provider, {
    value: _,
    children: v
  });
}), re = /* @__PURE__ */ f.forwardRef(function(t, s) {
  const { render: d, className: l, style: a, ...n } = t, { state: o } = E();
  return A("div", t, {
    state: o,
    ref: s,
    props: n,
    stateAttributesMapping: R
  });
}), te = /* @__PURE__ */ f.forwardRef(function(t, s) {
  const { render: d, className: l, style: a, ...n } = t, { max: o, min: i, value: c, state: g } = E(), x = Number.isFinite(c) && c !== null ? Q(c, i, o) : null;
  return A("div", t, {
    state: g,
    ref: s,
    props: [{ style: x == null ? {} : {
      insetInlineStart: 0,
      height: "inherit",
      width: `${x}%`
    } }, n],
    stateAttributesMapping: R
  });
}), se = [
  25,
  50,
  75
], ae = 500, ne = P("", {
  variants: { size: {
    sm: "h-1.5",
    md: "h-2",
    lg: "h-3"
  } },
  defaultVariants: { size: "md" }
}), ie = P("rounded-l-full transition-all duration-300 ease-out motion-reduce:transition-none", {
  variants: { variant: {
    default: "bg-primary",
    success: "bg-success",
    warning: "bg-warning",
    destructive: "bg-destructive",
    info: "bg-info",
    gradient: "bg-gradient-to-r from-primary/60 to-primary"
  } },
  defaultVariants: { variant: "default" }
}), oe = P("rounded-full h-4 w-1 transition-[background-color,transform] duration-200 ease-out motion-reduce:transition-none", {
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
}), le = 25, ce = {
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
}, de = {
  default: "text-muted-foreground",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
  info: "text-info",
  gradient: "text-muted-foreground"
}, me = {
  default: "var(--primary)",
  success: "var(--success)",
  warning: "var(--warning)",
  destructive: "var(--destructive)",
  info: "var(--info)",
  gradient: "var(--primary)"
};
function O(e) {
  return Number.isFinite(e) ? Math.min(100, Math.max(0, e)) : 0;
}
function ue(e) {
  return Number.isFinite(e) ? Math.max(1, Math.floor(e)) : le;
}
function fe(e, t) {
  return typeof e == "number" && Number.isFinite(e) && e > 0 ? e : t;
}
function ge({ className: e, size: t, ...s }) {
  return /* @__PURE__ */ (0, r.jsx)(re, {
    className: y("bg-primary/20 rounded-full relative flex w-full items-center overflow-hidden", ne({ size: t }), e),
    "data-slot": "progress-track",
    ...s
  });
}
function xe({ className: e, variant: t, value: s, ...d }) {
  const l = s ?? 0, [a, n] = f.useState(() => ({
    value: l,
    active: !1,
    token: 0
  }));
  if (a.value !== l) {
    const o = se.some((i) => a.value < i && l >= i && l < 100);
    n({
      value: l,
      active: o,
      token: o ? a.token + 1 : a.token
    });
  }
  return f.useEffect(() => {
    if (!a.active) return;
    const o = a.token, i = setTimeout(() => {
      n((c) => c.token === o ? {
        ...c,
        active: !1
      } : c);
    }, ae);
    return () => clearTimeout(i);
  }, [a.active, a.token]), /* @__PURE__ */ (0, r.jsx)(te, {
    "data-slot": "progress-indicator",
    className: y(ie({ variant: t }), s === 100 && "rounded-full animate-[progress-complete_600ms_ease-out_1] motion-reduce:animate-none", a.active && "animate-[delight-pulse-once_500ms_ease-out_1] motion-reduce:animate-none", e),
    style: s === 100 ? { boxShadow: "0 0 8px 2px color-mix(in srgb, currentColor 30%, transparent)" } : void 0,
    ...d
  });
}
function pe({ value: e, formattedValue: t }) {
  return /* @__PURE__ */ (0, r.jsx)("div", {
    "data-slot": "progress-floating-tooltip",
    className: "absolute top-full -translate-x-1/2 z-10 mt-1 animate-[delight-fade-in-up_200ms_ease-out] motion-reduce:animate-none",
    style: { left: `${Math.max(0, Math.min(100, e))}%` },
    children: /* @__PURE__ */ (0, r.jsxs)("div", {
      className: "flex flex-col items-center",
      children: [/* @__PURE__ */ (0, r.jsx)("div", { className: "w-0 h-0 border-l-[5px] border-r-[5px] border-b-[6px] border-l-transparent border-r-transparent border-b-foreground" }), /* @__PURE__ */ (0, r.jsx)("div", {
        className: "bg-foreground text-background px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap",
        children: t
      })]
    })
  });
}
function ve({ value: e, avatarSrc: t, avatarFallback: s }) {
  return /* @__PURE__ */ (0, r.jsx)("div", {
    "data-slot": "progress-avatar-tooltip",
    className: "absolute bottom-full -translate-x-1/2 z-10 mb-1 animate-[delight-fade-in-up_200ms_ease-out] motion-reduce:animate-none",
    style: { left: `${Math.max(0, Math.min(100, e))}%` },
    children: /* @__PURE__ */ (0, r.jsxs)("div", {
      className: "flex flex-col items-center",
      children: [/* @__PURE__ */ (0, r.jsx)(I, {
        src: t,
        fallback: s,
        ring: "primary",
        className: "size-9 shadow-md"
      }), /* @__PURE__ */ (0, r.jsx)("div", { className: "w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-primary -mt-px" })]
    })
  });
}
function he({ value: e, variant: t, size: s, label: d, subLabel: l, showValue: a, labelPosition: n, formattedValue: o, icon: i, avatarSrc: c, avatarFallback: g, className: x, ref: w, ...k }) {
  const h = d || a && n === "inline", p = n === "tooltip", u = c && !d;
  return /* @__PURE__ */ (0, r.jsxs)(ee, {
    ref: w,
    value: e,
    "aria-label": d || `Progress: ${o}`,
    "data-slot": "progress",
    className: y("flex flex-col gap-2 w-full", x),
    ...k,
    children: [
      h && /* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex items-center justify-between gap-2",
        children: [/* @__PURE__ */ (0, r.jsxs)("div", {
          className: "flex items-center gap-2 flex-1 min-w-0",
          children: [c && d && /* @__PURE__ */ (0, r.jsx)(I, {
            src: c,
            fallback: g,
            className: "size-6 shrink-0"
          }), d && /* @__PURE__ */ (0, r.jsx)("span", {
            className: "text-sm font-medium text-foreground truncate",
            children: d
          })]
        }), a && n === "inline" && /* @__PURE__ */ (0, r.jsx)("span", {
          className: "text-sm font-medium text-foreground shrink-0",
          children: o
        })]
      }),
      /* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex items-center gap-2",
        children: [i && /* @__PURE__ */ (0, r.jsx)("div", {
          className: "shrink-0 flex items-center justify-center size-6 rounded-xl border border-dashed border-muted-foreground p-1",
          children: i
        }), /* @__PURE__ */ (0, r.jsxs)("div", {
          className: y("relative flex-1", (p || u) && "overflow-visible"),
          children: [
            p && /* @__PURE__ */ (0, r.jsx)(pe, {
              value: e,
              formattedValue: o
            }),
            u && /* @__PURE__ */ (0, r.jsx)(ve, {
              value: e,
              avatarSrc: c,
              avatarFallback: g
            }),
            /* @__PURE__ */ (0, r.jsx)(ge, {
              size: s,
              children: /* @__PURE__ */ (0, r.jsx)(xe, {
                variant: t,
                value: e
              })
            })
          ]
        })]
      }),
      l && /* @__PURE__ */ (0, r.jsx)("span", {
        className: y("text-sm", de[t]),
        children: l
      })
    ]
  });
}
function be({ value: e, variant: t, label: s, showValue: d, formattedValue: l, segments: a, className: n, ref: o, ...i }) {
  const c = Math.round(e / 100 * a), g = f.useRef(c), x = f.useId(), w = c >= g.current ? 1 : -1;
  return f.useEffect(() => {
    g.current = c;
  }), /* @__PURE__ */ (0, r.jsxs)("div", {
    ref: o,
    "data-slot": "progress",
    className: y("flex flex-col gap-2 w-full", n),
    ...i,
    children: [(s || d) && /* @__PURE__ */ (0, r.jsxs)("div", {
      className: "flex items-center justify-between gap-2",
      children: [s && /* @__PURE__ */ (0, r.jsx)("span", {
        id: x,
        className: "text-sm font-medium text-foreground",
        children: s
      }), d && /* @__PURE__ */ (0, r.jsx)("span", {
        className: "text-sm font-medium text-foreground",
        children: l
      })]
    }), /* @__PURE__ */ (0, r.jsx)("div", {
      className: "flex gap-1",
      role: "progressbar",
      "aria-valuenow": e,
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-valuetext": l,
      ...s ? { "aria-labelledby": x } : { "aria-label": `Progress: ${l}` },
      children: Array.from({ length: a }).map((k, h) => {
        const p = h < c, u = w >= 0 ? h : a - 1 - h;
        return /* @__PURE__ */ (0, r.jsx)("div", {
          className: oe({
            variant: t,
            filled: p
          }),
          style: { transitionDelay: `${u * 20}ms` }
        }, h);
      })
    })]
  });
}
function Ne({ value: e, variant: t, size: s, shape: d, label: l, showValue: a, formattedValue: n, avatarSrc: o, avatarFallback: i, strokeWidth: c, color: g, trackColor: x, className: w, ref: k, ...h }) {
  const p = ce[s], u = fe(c, p.strokeWidth), m = p.dimension, j = (m - u * 2 - u) / 2, b = m / 2, N = 2 * Math.PI * j, _ = O(e), v = d === "half", M = v ? 0.5 : 1, V = N * (1 - _ / 100 * M), L = N * (1 - M), D = v ? 180 : -90, F = v ? m / 2 + u : m, z = v ? m / 2 + u : m, H = g || me[t], W = x || "color-mix(in srgb, var(--primary) 20%, transparent)", B = s === "sm" ? "size-10" : s === "md" ? "size-12" : "size-16", S = v ? m / 2 : b, $ = `rotate(${D} ${b} ${S})`;
  return /* @__PURE__ */ (0, r.jsxs)("div", {
    ref: k,
    "data-slot": "progress",
    className: y("relative flex items-center justify-center", w),
    style: {
      width: m,
      height: z
    },
    role: "progressbar",
    "aria-valuenow": _,
    "aria-valuemin": 0,
    "aria-valuemax": 100,
    "aria-valuetext": n,
    "aria-label": l || `Progress: ${n}`,
    ...h,
    children: [/* @__PURE__ */ (0, r.jsxs)("svg", {
      width: m,
      height: z,
      viewBox: `0 0 ${m} ${F}`,
      className: "overflow-visible",
      children: [/* @__PURE__ */ (0, r.jsx)("circle", {
        cx: b,
        cy: S,
        r: j,
        fill: "none",
        stroke: W,
        strokeWidth: u,
        strokeLinecap: "round",
        strokeDasharray: N,
        strokeDashoffset: L,
        transform: $
      }), /* @__PURE__ */ (0, r.jsx)("circle", {
        cx: b,
        cy: S,
        r: j,
        fill: "none",
        stroke: H,
        strokeWidth: u,
        strokeLinecap: "round",
        strokeDasharray: N,
        strokeDashoffset: V,
        transform: $,
        className: y("transition-[stroke-dashoffset,filter] duration-500 ease-out motion-reduce:transition-none", _ === 100 && "drop-shadow-[0_0_6px_var(--primary)] motion-reduce:drop-shadow-none")
      })]
    }), /* @__PURE__ */ (0, r.jsx)("div", {
      className: y("absolute flex flex-col items-center justify-center", v && "translate-y-[20%]"),
      children: o ? /* @__PURE__ */ (0, r.jsx)(I, {
        src: o,
        fallback: i,
        className: B
      }) : a && /* @__PURE__ */ (0, r.jsx)("span", {
        className: y("font-medium text-foreground tracking-tight", p.fontSize, _ === 100 && "animate-[scale-in_300ms_ease-out] motion-reduce:animate-none"),
        children: n
      })
    })]
  });
}
var je = (0, f.forwardRef)(({ type: e, value: t = 0, circular: s, segments: d, variant: l = "default", size: a = "md", label: n, subLabel: o, showValue: i = !1, labelPosition: c = "inline", valueFormat: g, icon: x, avatarSrc: w, avatarFallback: k, strokeWidth: h, color: p, trackColor: u, className: m, ...j }, b) => {
  const N = O(t), _ = ue(d), v = e || (s ? "circular" : d !== void 0 ? "segmented" : "linear"), M = g ? g(N) : `${Math.round(N)}%`;
  return v === "circular" || v === "half" ? /* @__PURE__ */ (0, r.jsx)(Ne, {
    ref: b,
    value: N,
    variant: l,
    size: a,
    shape: v === "half" ? "half" : "circle",
    label: n,
    showValue: i,
    formattedValue: M,
    avatarSrc: w,
    avatarFallback: k,
    strokeWidth: h,
    color: p,
    trackColor: u,
    className: m,
    ...j
  }) : v === "segmented" ? /* @__PURE__ */ (0, r.jsx)(be, {
    ref: b,
    value: N,
    variant: l,
    label: n,
    showValue: i,
    formattedValue: M,
    segments: _,
    className: m,
    ...j
  }) : /* @__PURE__ */ (0, r.jsx)(he, {
    ref: b,
    value: N,
    variant: l,
    size: a,
    label: n,
    subLabel: o,
    showValue: i,
    labelPosition: c,
    formattedValue: M,
    icon: x,
    avatarSrc: w,
    avatarFallback: k,
    className: m,
    ...j
  });
});
je.displayName = "Progress";
export {
  je as t
};

//# sourceMappingURL=Progress.js.map