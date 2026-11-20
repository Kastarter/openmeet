import { a as b } from "./rolldown-runtime.js";
import { i as R } from "./vendor/react.js";
import { d as E } from "./floating-ui.utils.dom.js";
import { n as v, t as x } from "./useIsoLayoutEffect.js";
import { a as p, d as C } from "./useRenderElement.js";
import { t as S } from "./useBaseUiId.js";
import { r as _ } from "./FormContext.js";
var i = /* @__PURE__ */ b(R(), 1);
function B(I = {}) {
  const { id: e, implicit: l = !1, controlRef: a } = I, { controlId: c, registerControlId: r } = _(), s = S(e), f = l ? c : void 0, n = C(() => /* @__PURE__ */ Symbol("labelable-control")), u = i.useRef(!1), m = i.useRef(e != null), o = v(() => {
    !u.current || r === p || (u.current = !1, r(n.current, void 0));
  });
  return x(() => {
    if (r === p) return;
    let t;
    if (l) {
      const d = a?.current;
      E(d) && d.closest("label") != null ? t = e ?? null : t = f ?? s;
    } else if (e != null)
      m.current = !0, t = e;
    else if (m.current) t = s;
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
    a,
    f,
    r,
    l,
    s,
    n,
    o
  ]), i.useEffect(() => o, [o]), c ?? s;
}
export {
  B as t
};

//# sourceMappingURL=useLabelableId.js.map