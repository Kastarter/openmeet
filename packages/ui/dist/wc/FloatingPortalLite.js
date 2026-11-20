import { a as o } from "./rolldown-runtime.js";
import { i as m, r as _, t as c } from "./vendor/react.js";
import { A as u } from "./popupStateMapping.js";
var a = /* @__PURE__ */ o(m(), 1), d = /* @__PURE__ */ o(_(), 1), f = c(), q = /* @__PURE__ */ a.forwardRef(function(t, i) {
  const { children: n, container: l, className: g, render: v, style: x, ...s } = t, { portalNode: r, portalSubtree: e } = u({
    container: l,
    ref: i,
    componentProps: t,
    elementProps: s
  });
  return !e && !r ? null : /* @__PURE__ */ (0, f.jsxs)(a.Fragment, { children: [e, r && /* @__PURE__ */ d.createPortal(n, r)] });
});
export {
  q as t
};

//# sourceMappingURL=FloatingPortalLite.js.map