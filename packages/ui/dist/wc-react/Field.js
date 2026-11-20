import { f as n } from "./_shared.js";
import { t as j } from "./create-safe-context.js";
import * as u from "react";
import { jsx as o, jsxs as w } from "react/jsx-runtime";
function f(t) {
  switch (t) {
    case "success":
      return "text-success/80";
    case "destructive":
      return "text-destructive/80";
    default:
      return "text-muted-foreground/80";
  }
}
function I(t) {
  switch (t) {
    case "success":
      return "text-success";
    case "destructive":
      return "text-destructive";
    default:
      return "text-secondary-foreground";
  }
}
var [F, T] = j("Field");
function s() {
  return u.useContext(F);
}
function q() {
  const t = s();
  if (!t) return {};
  const e = [t.descriptionId, t.state === "destructive" ? t.errorId : null].filter(Boolean).join(" ") || void 0;
  return {
    id: t.id,
    "aria-invalid": t.state === "destructive" ? !0 : void 0,
    "aria-describedby": e,
    "aria-required": t.required ? !0 : void 0,
    disabled: t.disabled,
    required: t.required,
    state: t.state
  };
}
function m({ layout: t = "stacked", state: e = "default", disabled: i, required: r, className: l, children: a, ...c }) {
  const d = `field-${u.useId()}`, p = `${d}-description`, x = `${d}-error`, B = u.useMemo(() => ({
    id: d,
    descriptionId: p,
    errorId: x,
    state: e,
    disabled: i,
    required: r,
    layout: t
  }), [
    d,
    p,
    x,
    e,
    i,
    r,
    t
  ]);
  return /* @__PURE__ */ o(F.Provider, {
    value: B,
    children: /* @__PURE__ */ o("div", {
      "data-slot": "field",
      "data-layout": t,
      "data-state": e,
      "data-disabled": i || void 0,
      className: n("flex w-full transition-opacity motion-reduce:transition-none", t === "stacked" && "flex-col gap-1.5", t === "inline" && "flex-row items-start gap-2", i && "opacity-50", l),
      ...c,
      children: a
    })
  });
}
m.displayName = "Field";
function g({ className: t, children: e, ...i }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "field-top",
    className: n("flex items-center justify-between gap-2", t),
    ...i,
    children: e
  });
}
g.displayName = "FieldTop";
function v({ className: t, children: e, ...i }) {
  return /* @__PURE__ */ o("span", {
    "data-slot": "field-top-right",
    className: n("text-xs leading-5 transition-colors motion-reduce:transition-none", f(s()?.state), t),
    ...i,
    children: e
  });
}
v.displayName = "FieldTopRight";
function N({ className: t, required: e, labelIcon: i, children: r, ...l }) {
  const a = s(), c = e || a?.required;
  return /* @__PURE__ */ w("label", {
    "data-slot": "field-label",
    htmlFor: a?.id,
    className: n("text-sm font-medium leading-5 transition-colors motion-reduce:transition-none", I(a?.state), t),
    ...l,
    children: [
      r,
      c && /* @__PURE__ */ o("span", {
        className: "text-destructive ms-0.5",
        "aria-hidden": "true",
        children: "*"
      }),
      i && /* @__PURE__ */ o("span", {
        className: "text-muted-foreground ms-1 inline-flex align-middle",
        children: i
      })
    ]
  });
}
N.displayName = "FieldLabel";
function h({ children: t }) {
  return T(), t(q());
}
h.displayName = "FieldControl";
function b({ className: t, children: e, ...i }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "field-bottom",
    className: n("flex items-center justify-between gap-2", t),
    ...i,
    children: e
  });
}
b.displayName = "FieldBottom";
function y({ className: t, children: e, ...i }) {
  return /* @__PURE__ */ o("span", {
    "data-slot": "field-bottom-right",
    className: n("text-xs leading-5 transition-colors motion-reduce:transition-none", f(s()?.state), t),
    ...i,
    children: e
  });
}
y.displayName = "FieldBottomRight";
function C({ className: t, children: e, ...i }) {
  const r = s();
  return /* @__PURE__ */ o("p", {
    id: r?.descriptionId,
    "data-slot": "field-description",
    className: n("text-sm leading-5 transition-colors motion-reduce:transition-none", f(r?.state), t),
    ...i,
    children: e
  });
}
C.displayName = "FieldDescription";
function R({ className: t, children: e, ...i }) {
  const r = s();
  return e ? /* @__PURE__ */ o("span", {
    id: r?.errorId,
    "data-slot": "field-error",
    role: "alert",
    className: n("text-destructive text-sm font-normal", "animate-in fade-in-0 slide-in-from-top-1 duration-200 motion-reduce:animate-none", t),
    ...i,
    children: e
  }) : null;
}
R.displayName = "FieldError";
var E = Object.assign(m, {
  Root: m,
  Top: g,
  Label: N,
  TopRight: v,
  Control: h,
  Bottom: b,
  Description: C,
  BottomRight: y,
  Error: R
});
export {
  C as a,
  g as c,
  q as d,
  h as i,
  v as l,
  b as n,
  R as o,
  y as r,
  N as s,
  E as t,
  s as u
};

//# sourceMappingURL=Field.js.map