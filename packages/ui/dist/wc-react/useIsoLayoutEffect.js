import { d as f } from "./useRenderElement.js";
import * as n from "react";
var c = { ...n }, a = c.useInsertionEffect, o = a && a !== c.useLayoutEffect ? a : (e) => e();
function i(e) {
  const t = f(r).current;
  return t.next = e, o(t.effect), t.trampoline;
}
function r() {
  const e = {
    next: void 0,
    callback: s,
    trampoline: (...t) => e.callback?.(...t),
    effect: () => {
      e.callback = e.next;
    }
  };
  return e;
}
function s() {
}
var u = () => {
}, b = typeof document < "u" ? n.useLayoutEffect : u;
export {
  i as n,
  c as r,
  b as t
};

//# sourceMappingURL=useIsoLayoutEffect.js.map