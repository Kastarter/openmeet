import { t as g } from "./useRenderElement.js";
import { r as f, t } from "./popupStateMapping.js";
import { i as y } from "./useOpenChangeComplete.js";
import { d as v, o as O } from "./DialogTrigger.js";
import * as C from "react";
var r = (function(e) {
  return e[e.open = t.open] = "open", e[e.closed = t.closed] = "closed", e[e.startingStyle = t.startingStyle] = "startingStyle", e[e.endingStyle = t.endingStyle] = "endingStyle", e.nested = "data-nested", e.nestedDialogOpen = "data-nested-dialog-open", e;
})({}), E = {
  ...f,
  ...y,
  nested(e) {
    return e ? { [r.nested]: "" } : null;
  },
  nestedDialogOpen(e) {
    return e ? { [r.nestedDialogOpen]: "" } : null;
  }
}, $ = /* @__PURE__ */ C.forwardRef(function(s, a) {
  const { render: M, className: R, style: x, children: p, ...l } = s, u = O(), { store: n } = v(), o = n.useState("open"), i = n.useState("nested"), m = n.useState("transitionStatus"), S = n.useState("nestedOpenDialogCount"), d = n.useState("mounted"), c = n.useStateSetter("viewportElement");
  return g("div", s, {
    enabled: u || d,
    state: {
      open: o,
      nested: i,
      transitionStatus: m,
      nestedDialogOpen: S > 0
    },
    ref: [a, c],
    stateAttributesMapping: E,
    props: [{
      role: "presentation",
      hidden: !d,
      style: { pointerEvents: o ? void 0 : "none" },
      children: p
    }, l]
  });
});
export {
  $ as t
};

//# sourceMappingURL=DialogViewport.js.map