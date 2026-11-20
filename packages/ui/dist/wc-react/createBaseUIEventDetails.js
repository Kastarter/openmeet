import { i as n } from "./useRenderElement.js";
var c = "none", l = "trigger-press", g = "trigger-hover", p = "trigger-focus", u = "outside-press", d = "item-press", m = "close-press", w = "track-press", P = "input-change", b = "input-clear", f = "input-press", E = "focus-out", C = "escape-key", h = "list-navigation", k = "keyboard", y = "pointer", O = "drag", T = "cancel-open", x = "sibling-open", z = "disabled", A = "missing", D = "initial", _ = "imperative-action", B = "window-resize";
function F(e, a, s, r) {
  let i = !1, t = !1;
  const o = r ?? n;
  return {
    reason: e,
    event: a ?? new Event("base-ui"),
    cancel() {
      i = !0;
    },
    allowPropagation() {
      t = !0;
    },
    get isCanceled() {
      return i;
    },
    get isPropagationAllowed() {
      return t;
    },
    trigger: s,
    ...o
  };
}
function G(e, a, s) {
  const r = s ?? n;
  return {
    reason: e,
    event: a ?? new Event("base-ui"),
    ...r
  };
}
export {
  p as C,
  B as E,
  w as S,
  l as T,
  A as _,
  z as a,
  y as b,
  E as c,
  P as d,
  b as f,
  h as g,
  k as h,
  m as i,
  _ as l,
  d as m,
  G as n,
  O as o,
  f as p,
  T as r,
  C as s,
  F as t,
  D as u,
  c as v,
  g as w,
  x,
  u as y
};

//# sourceMappingURL=createBaseUIEventDetails.js.map