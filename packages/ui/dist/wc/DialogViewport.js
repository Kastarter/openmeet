import { a as f } from "./rolldown-runtime.js";
import { i as g } from "./vendor/react.js";
import { t as v } from "./useRenderElement.js";
import { r as y, t } from "./popupStateMapping.js";
import { i as O } from "./useOpenChangeComplete.js";
import { d as C, o as E } from "./DialogTrigger.js";
var M = /* @__PURE__ */ f(g(), 1), d = (function(e) {
  return e[e.open = t.open] = "open", e[e.closed = t.closed] = "closed", e[e.startingStyle = t.startingStyle] = "startingStyle", e[e.endingStyle = t.endingStyle] = "endingStyle", e.nested = "data-nested", e.nestedDialogOpen = "data-nested-dialog-open", e;
})({}), _ = {
  ...y,
  ...O,
  nested(e) {
    return e ? { [d.nested]: "" } : null;
  },
  nestedDialogOpen(e) {
    return e ? { [d.nestedDialogOpen]: "" } : null;
  }
}, B = /* @__PURE__ */ M.forwardRef(function(o, a) {
  const { render: x, className: R, style: h, children: p, ...l } = o, i = E(), { store: n } = C(), s = n.useState("open"), m = n.useState("nested"), u = n.useState("transitionStatus"), S = n.useState("nestedOpenDialogCount"), r = n.useState("mounted"), c = n.useStateSetter("viewportElement");
  return v("div", o, {
    enabled: i || r,
    state: {
      open: s,
      nested: m,
      transitionStatus: u,
      nestedDialogOpen: S > 0
    },
    ref: [a, c],
    stateAttributesMapping: _,
    props: [{
      role: "presentation",
      hidden: !r,
      style: { pointerEvents: s ? void 0 : "none" },
      children: p
    }, l]
  });
});
export {
  B as t
};

//# sourceMappingURL=DialogViewport.js.map