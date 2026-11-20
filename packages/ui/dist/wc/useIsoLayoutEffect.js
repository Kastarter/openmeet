import { a as n } from "./rolldown-runtime.js";
import { i as c } from "./vendor/react.js";
import { d as f } from "./useRenderElement.js";
var r = /* @__PURE__ */ n(c(), 1), o = { ...r }, a = o.useInsertionEffect, s = a && a !== o.useLayoutEffect ? a : (e) => e();
function v(e) {
  const t = f(u).current;
  return t.next = e, s(t.effect), t.trampoline;
}
function u() {
  const e = {
    next: void 0,
    callback: i,
    trampoline: (...t) => e.callback?.(...t),
    effect: () => {
      e.callback = e.next;
    }
  };
  return e;
}
function i() {
}
var l = () => {
}, E = typeof document < "u" ? r.useLayoutEffect : l;
export {
  v as n,
  o as r,
  E as t
};

//# sourceMappingURL=useIsoLayoutEffect.js.map