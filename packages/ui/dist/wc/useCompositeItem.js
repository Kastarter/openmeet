import { a as f } from "./rolldown-runtime.js";
import { i as d } from "./vendor/react.js";
import { s as p } from "./useRenderElement.js";
import { r as h } from "./useButton.js";
import { n as g } from "./useCompositeListItem.js";
var l = /* @__PURE__ */ f(d(), 1);
function M(i = {}) {
  const { highlightItemOnHover: r, highlightedIndex: n, onHighlightedIndexChange: m } = h(), { ref: a, index: t } = g(i), o = n === t, s = l.useRef(null), u = p(a, s);
  return {
    compositeProps: {
      tabIndex: o ? 0 : -1,
      onFocus() {
        m(t);
      },
      onMouseMove() {
        const e = s.current;
        if (!r || !e) return;
        const c = e.hasAttribute("disabled") || e.ariaDisabled === "true";
        !o && !c && e.focus();
      }
    },
    compositeRef: u,
    index: t
  };
}
export {
  M as t
};

//# sourceMappingURL=useCompositeItem.js.map