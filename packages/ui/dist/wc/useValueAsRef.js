import { t as r } from "./useIsoLayoutEffect.js";
import { d as n } from "./useRenderElement.js";
function o(e) {
  const t = n(f, e).current;
  return t.next = e, r(t.effect), t;
}
function f(e) {
  const t = {
    current: e,
    next: e,
    effect: () => {
      t.current = t.next;
    }
  };
  return t;
}
export {
  o as t
};

//# sourceMappingURL=useValueAsRef.js.map