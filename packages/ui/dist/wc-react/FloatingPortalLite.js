import { A as s } from "./popupStateMapping.js";
import * as o from "react";
import { jsxs as m } from "react/jsx-runtime";
import * as c from "react-dom";
var P = /* @__PURE__ */ o.forwardRef(function(t, a) {
  const { children: l, container: n, className: d, render: p, style: u, ...i } = t, { portalNode: r, portalSubtree: e } = s({
    container: n,
    ref: a,
    componentProps: t,
    elementProps: i
  });
  return !e && !r ? null : /* @__PURE__ */ m(o.Fragment, { children: [e, r && /* @__PURE__ */ c.createPortal(l, r)] });
});
export {
  P as t
};

//# sourceMappingURL=FloatingPortalLite.js.map