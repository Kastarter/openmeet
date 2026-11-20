import { a as e } from "./rolldown-runtime.js";
import { i as l } from "./vendor/react.js";
import { t as m } from "./useIsoLayoutEffect.js";
import { t as i } from "./owner.js";
import { t as p } from "./useScrollLock.js";
var S = /* @__PURE__ */ e(l(), 1), h = 20;
function k(t, r, o, a) {
  const [f, c] = S.useState(!1);
  m(() => {
    if (!t || !r || o == null) {
      c(!1);
      return;
    }
    const s = i(o).documentElement.clientWidth, u = o.offsetWidth;
    c(s > 0 && u > 0 && u >= s - h);
  }, [
    t,
    r,
    o
  ]), p(t && (!r || f), a);
}
export {
  k as t
};

//# sourceMappingURL=useAnchoredPopupScrollLock.js.map