import { a as G } from "./rolldown-runtime.js";
import { i as L, t as M } from "./vendor/react.js";
import { n as $, t as H } from "./spinner.js";
import { n as l } from "./utils.js";
import { t as J } from "./FieldTooltip.js";
import { n as K, t as Q } from "./field-props.js";
import { a as U, c as V, i as W, l as X, n as Y, o as Z, r as A, s as ee, t as se } from "./Field.js";
import { t as S } from "./Input.js";
var w = /* @__PURE__ */ G(L(), 1), e = M(), q = {
  xs: "h-[26px] px-3 py-0.5 text-sm",
  sm: "h-8 px-3 py-1 text-sm",
  md: "h-9 px-3 py-1 text-base md:text-sm",
  lg: "h-10 px-3 py-1 text-base"
}, te = {
  rounded: "rounded-xl",
  round: "rounded-full"
}, re = {
  default: "",
  success: "border-success ring-success/20 ring-[3px]",
  destructive: "border-destructive ring-destructive/20 ring-[3px]"
}, P = {
  xs: "[&>svg]:size-4 [&_svg:not([class*='size-'])]:size-4",
  sm: "[&>svg]:size-4 [&_svg:not([class*='size-'])]:size-4",
  md: "[&>svg]:size-5 [&_svg:not([class*='size-'])]:size-5",
  lg: "[&>svg]:size-5 [&_svg:not([class*='size-'])]:size-5"
}, T = "absolute top-1/2 inline-flex -translate-y-1/2 items-center justify-center leading-none text-text-quaternary pointer-events-none [&>button]:inline-flex [&>button]:items-center [&>button]:justify-center [&>button]:leading-none [&>svg]:block [&_svg]:shrink-0", z = w.forwardRef(({ className: p, type: d, state: s = "default", shape: v = "rounded", startIcon: c, endIcon: x, startAddon: u, endAddon: i, hasOutline: b, size: t = "md", disabled: r, appearance: n = "default", animated: j, loading: o, onFocus: a, onBlur: m, ...f }, h) => {
  const g = n === "ai", [k, C] = w.useState(!1), B = g ? j ?? o : !1, E = g ? (_) => {
    C(!0), a?.(_);
  } : a, D = g ? (_) => {
    C(!1), m?.(_);
  } : m;
  if (g) return /* @__PURE__ */ (0, e.jsx)($, {
    animated: B,
    focused: k,
    disabled: r,
    className: l("motion-reduce:animate-none", p),
    children: /* @__PURE__ */ (0, e.jsxs)("div", {
      "data-slot": "input",
      className: "relative flex items-center w-full",
      children: [/* @__PURE__ */ (0, e.jsx)("input", {
        ref: h,
        type: d,
        disabled: r,
        onFocus: E,
        onBlur: D,
        className: l("w-full bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50", q[t], o && "pe-10"),
        ...f
      }), o && /* @__PURE__ */ (0, e.jsx)("span", {
        className: "absolute end-3 top-1/2 -translate-y-1/2 text-text-quaternary",
        "aria-hidden": "true",
        children: /* @__PURE__ */ (0, e.jsx)(H, { className: "motion-reduce:animate-none" })
      })]
    })
  });
  const y = u || i, N = !!c, F = !!x, O = N || F || y, I = s === "destructive", R = l("bg-custom-background-input-30 border-input focus-visible:border-ring focus-visible:ring-ring/50 border shadow-xs transition-[color,box-shadow] duration-200 ease-smooth motion-reduce:transition-none file:h-7 file:text-sm file:font-medium focus-visible:ring-[3px] file:text-foreground placeholder:text-muted-foreground w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-muted read-only:bg-muted read-only:border-border read-only:cursor-default", q[t], te[v], re[s], b && "border-border ring-1 ring-border focus-visible:ring-2 focus-visible:ring-ring", N && "ps-11", F && "pe-11", y && u && "rounded-s-none", y && i && "rounded-e-none");
  return O ? /* @__PURE__ */ (0, e.jsxs)("div", {
    "data-slot": "input",
    "data-state": s,
    className: l("relative flex", p),
    children: [
      u && /* @__PURE__ */ (0, e.jsx)("span", {
        className: "inline-flex items-center rounded-s-xl border border-e-0 border-border bg-muted px-3 text-base text-muted-foreground",
        children: u
      }),
      /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "relative flex-1",
        children: [
          N && /* @__PURE__ */ (0, e.jsx)("span", {
            "data-slot": "input-start-icon",
            className: l(T, "start-3.5", P[t]),
            children: c
          }),
          /* @__PURE__ */ (0, e.jsx)(S, {
            ref: h,
            type: d,
            "data-slot": "input-element",
            "data-state": s,
            "aria-invalid": I || void 0,
            disabled: r,
            onFocus: a,
            onBlur: m,
            className: R,
            ...f
          }),
          F && /* @__PURE__ */ (0, e.jsx)("span", {
            "data-slot": "input-end-icon",
            className: l(T, "end-3.5", P[t]),
            children: x
          })
        ]
      }),
      i && /* @__PURE__ */ (0, e.jsx)("span", {
        className: "inline-flex items-center rounded-e-xl border border-s-0 border-border bg-muted px-3 text-base text-muted-foreground",
        children: i
      })
    ]
  }) : /* @__PURE__ */ (0, e.jsx)(S, {
    ref: h,
    type: d,
    "data-slot": "input",
    "data-state": s,
    "aria-invalid": I || void 0,
    disabled: r,
    onFocus: a,
    onBlur: m,
    className: l(R, p),
    ...f
  });
});
z.displayName = "InputControl";
var ie = w.forwardRef((p, d) => {
  const [s, v] = K(p);
  if (!Q(s)) return /* @__PURE__ */ (0, e.jsx)(z, {
    ref: d,
    ...v,
    required: s.required
  });
  const { label: c, required: x, labelIcon: u, tooltip: i, topRight: b, description: t, bottomRight: r, error: n, fieldClassName: j } = s, o = v, a = n ? "destructive" : o.state, m = c || b, f = t || r || n;
  return /* @__PURE__ */ (0, e.jsxs)(se, {
    state: a,
    disabled: o.disabled,
    className: j,
    children: [
      m && /* @__PURE__ */ (0, e.jsxs)(V, { children: [c && /* @__PURE__ */ (0, e.jsxs)(ee, {
        required: x,
        labelIcon: u,
        children: [c, i && /* @__PURE__ */ (0, e.jsx)(J, { content: i })]
      }), b && /* @__PURE__ */ (0, e.jsx)(X, { children: b })] }),
      /* @__PURE__ */ (0, e.jsx)(W, { children: (h) => /* @__PURE__ */ (0, e.jsx)(z, {
        ref: d,
        ...o,
        ...h,
        required: x,
        state: a
      }) }),
      f && /* @__PURE__ */ (0, e.jsxs)(Y, { children: [
        n && /* @__PURE__ */ (0, e.jsx)(Z, { children: n }),
        !n && t && /* @__PURE__ */ (0, e.jsx)(U, { children: t }),
        r && /* @__PURE__ */ (0, e.jsx)(A, {
          className: "ms-auto",
          children: r
        })
      ] })
    ]
  });
});
ie.displayName = "Input";
export {
  re as n,
  ie as t
};

//# sourceMappingURL=Input2.js.map