import { d as p } from "./floating-ui.utils.dom.js";
import { n as R, t as E } from "./useIsoLayoutEffect.js";
import { a as I, d as x } from "./useRenderElement.js";
import { t as C } from "./useBaseUiId.js";
import { r as g } from "./FormContext.js";
import * as c from "react";
function O(b = {}) {
  const { id: e, implicit: l = !1, controlRef: f } = b, { controlId: i, registerControlId: r } = g(), s = C(e), a = l ? i : void 0, n = x(() => /* @__PURE__ */ Symbol("labelable-control")), u = c.useRef(!1), d = c.useRef(e != null), o = R(() => {
    !u.current || r === I || (u.current = !1, r(n.current, void 0));
  });
  return E(() => {
    if (r === I) return;
    let t;
    if (l) {
      const m = f?.current;
      p(m) && m.closest("label") != null ? t = e ?? null : t = a ?? s;
    } else if (e != null)
      d.current = !0, t = e;
    else if (d.current) t = s;
    else {
      o();
      return;
    }
    if (t === void 0) {
      o();
      return;
    }
    u.current = !0, r(n.current, t);
  }, [
    e,
    f,
    a,
    r,
    l,
    s,
    n,
    o
  ]), c.useEffect(() => o, [o]), i ?? s;
}
export {
  O as t
};

//# sourceMappingURL=useLabelableId.js.map