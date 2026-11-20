import { a as n } from "./rolldown-runtime.js";
import { i as s } from "./vendor/react.js";
import { n as c, t as a } from "./useIsoLayoutEffect.js";
var f = /* @__PURE__ */ n(s(), 1);
function p(r, o) {
  const t = f.useRef(r), e = c(o);
  a(() => {
    t.current !== r && e(t.current);
  }, [r, e]), a(() => {
    t.current = r;
  }, [r]);
}
export {
  p as t
};

//# sourceMappingURL=useValueChanged.js.map