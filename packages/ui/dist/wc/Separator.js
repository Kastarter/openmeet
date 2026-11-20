import { a as o } from "./rolldown-runtime.js";
import { i } from "./vendor/react.js";
import { t as n } from "./useRenderElement.js";
var s = /* @__PURE__ */ o(i(), 1), _ = /* @__PURE__ */ s.forwardRef(function(r, t) {
  const { className: p, render: f, orientation: e = "horizontal", style: l, ...a } = r;
  return n("div", r, {
    state: { orientation: e },
    ref: t,
    props: [{
      role: "separator",
      "aria-orientation": e
    }, a]
  });
});
export {
  _ as t
};

//# sourceMappingURL=Separator.js.map