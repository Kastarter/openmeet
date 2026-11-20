import { a as c } from "./rolldown-runtime.js";
import { i as f } from "./vendor/react.js";
import { r as i } from "./useIsoLayoutEffect.js";
var u = /* @__PURE__ */ c(f(), 1), o = 0;
function m(t, a = "mui") {
  const [e, s] = u.useState(t), n = t || e;
  return u.useEffect(() => {
    e == null && (o += 1, s(`${a}-${o}`));
  }, [e, a]), n;
}
var r = i.useId;
function I(t, a) {
  if (r !== void 0) {
    const e = r();
    return t ?? (a ? `${a}-${e}` : e);
  }
  return m(t, a);
}
function _(t) {
  return I(t, "base-ui");
}
export {
  I as n,
  _ as t
};

//# sourceMappingURL=useBaseUiId.js.map