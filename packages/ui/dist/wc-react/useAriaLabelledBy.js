import { t as d } from "./useIsoLayoutEffect.js";
import { t as c } from "./useBaseUiId.js";
import * as u from "react";
function y(t, e, n, r = !0, i) {
  const [a, o] = u.useState(), f = c(i ? `${i}-label` : void 0), l = t ?? e ?? a;
  return d(() => {
    const s = t || e || !r ? void 0 : m(n.current, f);
    a !== s && o(s);
  }), l;
}
function m(t, e) {
  const n = L(t);
  if (n)
    return !n.id && e && (n.id = e), n.id || void 0;
}
function L(t) {
  if (!t) return;
  const e = t.parentElement;
  if (e && e.tagName === "LABEL") return e;
  const n = t.id;
  if (n) {
    const i = t.nextElementSibling;
    if (i && i.htmlFor === n) return i;
  }
  const r = t.labels;
  return r && r[0];
}
export {
  y as t
};

//# sourceMappingURL=useAriaLabelledBy.js.map