import { a as u } from "./rolldown-runtime.js";
import { i as b, r as p } from "./vendor/react.js";
import { B as g, H as T, U as d, W as E } from "./popupStateMapping.js";
import { n as F } from "./shadowDom.js";
import { c as o, t as s } from "./createBaseUIEventDetails.js";
var _ = /* @__PURE__ */ u(b(), 1), c = /* @__PURE__ */ u(p(), 1);
function R(r, i) {
  const n = _.useRef(null);
  function f(t) {
    c.flushSync(() => {
      r.setOpen(!1, s(o, t.nativeEvent, t.currentTarget));
    }), d(n.current)?.focus();
  }
  function l(t) {
    const a = r.select("positionerElement");
    if (a && E(t, a)) r.context.beforeContentFocusGuardRef.current?.focus();
    else {
      c.flushSync(() => {
        r.setOpen(!1, s(o, t.nativeEvent, t.currentTarget));
      });
      let e = T(r.context.triggerFocusTargetRef.current || i.current);
      for (; e !== null && F(a, e); ) {
        const m = e;
        if (e = g(e), e === m) break;
      }
      e?.focus();
    }
  }
  return {
    preFocusGuardRef: n,
    handlePreFocusGuardFocus: f,
    handleFocusTargetFocus: l
  };
}
export {
  R as t
};

//# sourceMappingURL=useTriggerFocusGuards.js.map