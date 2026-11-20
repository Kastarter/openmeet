import { f as x } from "./_shared.js";
import { t as T } from "./FieldTooltip.js";
import { n as w, t as y } from "./field-props.js";
import { a as C, c as q, i as B, l as P, n as S, o as j, r as z, s as E, t as I } from "./Field.js";
import { n as $ } from "./Input2.js";
import { n as D } from "./textarea.js";
import * as g from "react";
import { jsx as e, jsxs as p } from "react/jsx-runtime";
var L = $, f = g.forwardRef(({ state: t = "default", startIcon: n, endIcon: r, hasOutline: u, className: o, ...d }, m) => {
  const s = !!n, a = !!r, l = s || a, i = x(D, L[t], u && "border-border ring-1 ring-border focus-visible:ring-2 focus-visible:ring-ring", s && "ps-10", a && "pe-10");
  return l ? /* @__PURE__ */ p("div", {
    "data-slot": "textarea-wrapper",
    className: x("group/textarea relative", o),
    children: [
      s && /* @__PURE__ */ e("span", {
        "aria-hidden": "true",
        className: "absolute start-3 top-2.5 text-text-quaternary pointer-events-none transition-colors duration-200 ease-out motion-reduce:transition-none [&>svg]:size-5 group-focus-within/textarea:text-muted-foreground",
        children: n
      }),
      /* @__PURE__ */ e("textarea", {
        ref: m,
        "data-slot": "textarea",
        "data-state": t,
        "aria-invalid": t === "destructive" || void 0,
        className: i,
        ...d
      }),
      a && /* @__PURE__ */ e("span", {
        "aria-hidden": "true",
        className: "absolute end-3 top-2.5 text-text-quaternary pointer-events-none transition-colors duration-200 ease-out motion-reduce:transition-none [&>svg]:size-5 group-focus-within/textarea:text-muted-foreground",
        children: r
      })
    ]
  }) : /* @__PURE__ */ e("textarea", {
    ref: m,
    "data-slot": "textarea",
    "data-state": t,
    "aria-invalid": t === "destructive" || void 0,
    className: x(i, o),
    ...d
  });
});
f.displayName = "TextareaControl";
var O = g.forwardRef((t, n) => {
  const [r, u] = w(t);
  if (!y(r)) return /* @__PURE__ */ e(f, {
    ref: n,
    ...u,
    required: r.required
  });
  const { label: o, required: d, labelIcon: m, tooltip: s, topRight: a, description: l, bottomRight: i, error: c, fieldClassName: b } = r, h = u, v = c ? "destructive" : h.state, F = o || a, N = l || i || c;
  return /* @__PURE__ */ p(I, {
    state: v,
    disabled: h.disabled,
    className: b,
    children: [
      F && /* @__PURE__ */ p(q, { children: [o && /* @__PURE__ */ p(E, {
        required: d,
        labelIcon: m,
        children: [o, s && /* @__PURE__ */ e(T, { content: s })]
      }), a && /* @__PURE__ */ e(P, { children: a })] }),
      /* @__PURE__ */ e(B, { children: (R) => /* @__PURE__ */ e(f, {
        ref: n,
        ...h,
        ...R,
        required: d,
        state: v
      }) }),
      N && /* @__PURE__ */ p(S, { children: [
        c && /* @__PURE__ */ e(j, { children: c }),
        !c && l && /* @__PURE__ */ e(C, { children: l }),
        i && /* @__PURE__ */ e(z, {
          className: "ms-auto",
          children: i
        })
      ] })
    ]
  });
});
O.displayName = "Textarea";
export {
  O as t
};

//# sourceMappingURL=Textarea2.js.map