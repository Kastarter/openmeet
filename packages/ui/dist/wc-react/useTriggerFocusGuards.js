import { B as b, H as m, U as g, W as p } from "./popupStateMapping.js";
import { n as T } from "./shadowDom.js";
import { c as s, t as o } from "./createBaseUIEventDetails.js";
import * as E from "react";
import * as c from "react-dom";
function R(r, u) {
  const a = E.useRef(null);
  function f(t) {
    c.flushSync(() => {
      r.setOpen(!1, o(s, t.nativeEvent, t.currentTarget));
    }), g(a.current)?.focus();
  }
  function l(t) {
    const n = r.select("positionerElement");
    if (n && p(t, n)) r.context.beforeContentFocusGuardRef.current?.focus();
    else {
      c.flushSync(() => {
        r.setOpen(!1, o(s, t.nativeEvent, t.currentTarget));
      });
      let e = m(r.context.triggerFocusTargetRef.current || u.current);
      for (; e !== null && T(n, e); ) {
        const i = e;
        if (e = b(e), e === i) break;
      }
      e?.focus();
    }
  }
  return {
    preFocusGuardRef: a,
    handlePreFocusGuardFocus: f,
    handleFocusTargetFocus: l
  };
}
export {
  R as t
};

//# sourceMappingURL=useTriggerFocusGuards.js.map