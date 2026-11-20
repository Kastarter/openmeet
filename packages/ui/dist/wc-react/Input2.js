import { n as G, t as L } from "./spinner.js";
import { f as l } from "./_shared.js";
import { t as H } from "./FieldTooltip.js";
import { n as J, t as K } from "./field-props.js";
import { a as M, c as Q, i as U, l as V, n as W, o as X, r as Y, s as Z, t as A } from "./Field.js";
import { t as _ } from "./Input.js";
import * as R from "react";
import { jsx as e, jsxs as d } from "react/jsx-runtime";
var P = {
  xs: "h-[26px] px-3 py-0.5 text-sm",
  sm: "h-8 px-3 py-1 text-sm",
  md: "h-9 px-3 py-1 text-base md:text-sm",
  lg: "h-10 px-3 py-1 text-base"
}, ee = {
  rounded: "rounded-xl",
  round: "rounded-full"
}, te = {
  default: "",
  success: "border-success ring-success/20 ring-[3px]",
  destructive: "border-destructive ring-destructive/20 ring-[3px]"
}, T = {
  xs: "[&>svg]:size-4 [&_svg:not([class*='size-'])]:size-4",
  sm: "[&>svg]:size-4 [&_svg:not([class*='size-'])]:size-4",
  md: "[&>svg]:size-5 [&_svg:not([class*='size-'])]:size-5",
  lg: "[&>svg]:size-5 [&_svg:not([class*='size-'])]:size-5"
}, k = "absolute top-1/2 inline-flex -translate-y-1/2 items-center justify-center leading-none text-text-quaternary pointer-events-none [&>button]:inline-flex [&>button]:items-center [&>button]:justify-center [&>button]:leading-none [&>svg]:block [&_svg]:shrink-0", I = R.forwardRef(({ className: f, type: c, state: t = "default", shape: v = "rounded", startIcon: u, endIcon: b, startAddon: m, endAddon: n, hasOutline: x, size: s = "md", disabled: r, appearance: i = "default", animated: N, loading: o, onFocus: a, onBlur: p, ...h }, g) => {
  const y = i === "ai", [B, S] = R.useState(!1), D = y ? N ?? o : !1, E = y ? (C) => {
    S(!0), a?.(C);
  } : a, O = y ? (C) => {
    S(!1), p?.(C);
  } : p;
  if (y) return /* @__PURE__ */ e(G, {
    animated: D,
    focused: B,
    disabled: r,
    className: l("motion-reduce:animate-none", f),
    children: /* @__PURE__ */ d("div", {
      "data-slot": "input",
      className: "relative flex items-center w-full",
      children: [/* @__PURE__ */ e("input", {
        ref: g,
        type: c,
        disabled: r,
        onFocus: E,
        onBlur: O,
        className: l("w-full bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50", P[s], o && "pe-10"),
        ...h
      }), o && /* @__PURE__ */ e("span", {
        className: "absolute end-3 top-1/2 -translate-y-1/2 text-text-quaternary",
        "aria-hidden": "true",
        children: /* @__PURE__ */ e(L, { className: "motion-reduce:animate-none" })
      })]
    })
  });
  const F = m || n, w = !!u, z = !!b, $ = w || z || F, j = t === "destructive", q = l("bg-custom-background-input-30 border-input focus-visible:border-ring focus-visible:ring-ring/50 border shadow-xs transition-[color,box-shadow] duration-200 ease-smooth motion-reduce:transition-none file:h-7 file:text-sm file:font-medium focus-visible:ring-[3px] file:text-foreground placeholder:text-muted-foreground w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-muted read-only:bg-muted read-only:border-border read-only:cursor-default", P[s], ee[v], te[t], x && "border-border ring-1 ring-border focus-visible:ring-2 focus-visible:ring-ring", w && "ps-11", z && "pe-11", F && m && "rounded-s-none", F && n && "rounded-e-none");
  return $ ? /* @__PURE__ */ d("div", {
    "data-slot": "input",
    "data-state": t,
    className: l("relative flex", f),
    children: [
      m && /* @__PURE__ */ e("span", {
        className: "inline-flex items-center rounded-s-xl border border-e-0 border-border bg-muted px-3 text-base text-muted-foreground",
        children: m
      }),
      /* @__PURE__ */ d("div", {
        className: "relative flex-1",
        children: [
          w && /* @__PURE__ */ e("span", {
            "data-slot": "input-start-icon",
            className: l(k, "start-3.5", T[s]),
            children: u
          }),
          /* @__PURE__ */ e(_, {
            ref: g,
            type: c,
            "data-slot": "input-element",
            "data-state": t,
            "aria-invalid": j || void 0,
            disabled: r,
            onFocus: a,
            onBlur: p,
            className: q,
            ...h
          }),
          z && /* @__PURE__ */ e("span", {
            "data-slot": "input-end-icon",
            className: l(k, "end-3.5", T[s]),
            children: b
          })
        ]
      }),
      n && /* @__PURE__ */ e("span", {
        className: "inline-flex items-center rounded-e-xl border border-s-0 border-border bg-muted px-3 text-base text-muted-foreground",
        children: n
      })
    ]
  }) : /* @__PURE__ */ e(_, {
    ref: g,
    type: c,
    "data-slot": "input",
    "data-state": t,
    "aria-invalid": j || void 0,
    disabled: r,
    onFocus: a,
    onBlur: p,
    className: l(q, f),
    ...h
  });
});
I.displayName = "InputControl";
var se = R.forwardRef((f, c) => {
  const [t, v] = J(f);
  if (!K(t)) return /* @__PURE__ */ e(I, {
    ref: c,
    ...v,
    required: t.required
  });
  const { label: u, required: b, labelIcon: m, tooltip: n, topRight: x, description: s, bottomRight: r, error: i, fieldClassName: N } = t, o = v, a = i ? "destructive" : o.state, p = u || x, h = s || r || i;
  return /* @__PURE__ */ d(A, {
    state: a,
    disabled: o.disabled,
    className: N,
    children: [
      p && /* @__PURE__ */ d(Q, { children: [u && /* @__PURE__ */ d(Z, {
        required: b,
        labelIcon: m,
        children: [u, n && /* @__PURE__ */ e(H, { content: n })]
      }), x && /* @__PURE__ */ e(V, { children: x })] }),
      /* @__PURE__ */ e(U, { children: (g) => /* @__PURE__ */ e(I, {
        ref: c,
        ...o,
        ...g,
        required: b,
        state: a
      }) }),
      h && /* @__PURE__ */ d(W, { children: [
        i && /* @__PURE__ */ e(X, { children: i }),
        !i && s && /* @__PURE__ */ e(M, { children: s }),
        r && /* @__PURE__ */ e(Y, {
          className: "ms-auto",
          children: r
        })
      ] })
    ]
  });
});
se.displayName = "Input";
export {
  te as n,
  se as t
};

//# sourceMappingURL=Input2.js.map