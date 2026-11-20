import { t as a } from "./useIsoLayoutEffect.js";
import { t as e } from "./owner.js";
import { t as m } from "./useScrollLock.js";
import * as p from "react";
var h = 20;
function L(t, c, o, f) {
  const [l, r] = p.useState(!1);
  a(() => {
    if (!t || !c || o == null) {
      r(!1);
      return;
    }
    const s = e(o).documentElement.clientWidth, u = o.offsetWidth;
    r(s > 0 && u > 0 && u >= s - h);
  }, [
    t,
    c,
    o
  ]), m(t && (!c || l), f);
}
export {
  L as t
};

//# sourceMappingURL=useAnchoredPopupScrollLock.js.map