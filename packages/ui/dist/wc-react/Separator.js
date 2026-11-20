import { t as o } from "./useRenderElement.js";
import * as n from "react";
var l = /* @__PURE__ */ n.forwardRef(function(r, t) {
  const { className: i, render: p, orientation: e = "horizontal", style: m, ...a } = r;
  return o("div", r, {
    state: { orientation: e },
    ref: t,
    props: [{
      role: "separator",
      "aria-orientation": e
    }, a]
  });
});
export {
  l as t
};

//# sourceMappingURL=Separator.js.map