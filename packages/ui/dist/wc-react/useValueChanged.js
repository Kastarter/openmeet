import { n as o, t as n } from "./useIsoLayoutEffect.js";
import * as s from "react";
function f(t, a) {
  const e = s.useRef(t), r = o(a);
  n(() => {
    e.current !== t && r(e.current);
  }, [t, r]), n(() => {
    e.current = t;
  }, [t]);
}
export {
  f as t
};

//# sourceMappingURL=useValueChanged.js.map