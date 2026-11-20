import { r } from "./useIsoLayoutEffect.js";
import * as u from "react";
var s = 0;
function f(t, a = "mui") {
  const [e, o] = u.useState(t), c = t || e;
  return u.useEffect(() => {
    e == null && (s += 1, o(`${a}-${s}`));
  }, [e, a]), c;
}
var n = r.useId;
function I(t, a) {
  if (n !== void 0) {
    const e = n();
    return t ?? (a ? `${a}-${e}` : e);
  }
  return f(t, a);
}
function l(t) {
  return I(t, "base-ui");
}
export {
  I as n,
  l as t
};

//# sourceMappingURL=useBaseUiId.js.map