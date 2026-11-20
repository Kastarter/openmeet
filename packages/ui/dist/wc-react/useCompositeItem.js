import { s as d } from "./useRenderElement.js";
import { r as f } from "./useButton.js";
import { n as h } from "./useCompositeListItem.js";
import * as g from "react";
function x(i = {}) {
  const { highlightItemOnHover: n, highlightedIndex: r, onHighlightedIndexChange: m } = f(), { ref: u, index: t } = h(i), o = r === t, s = g.useRef(null), a = d(u, s);
  return {
    compositeProps: {
      tabIndex: o ? 0 : -1,
      onFocus() {
        m(t);
      },
      onMouseMove() {
        const e = s.current;
        if (!n || !e) return;
        const c = e.hasAttribute("disabled") || e.ariaDisabled === "true";
        !o && !c && e.focus();
      }
    },
    compositeRef: a,
    index: t
  };
}
export {
  x as t
};

//# sourceMappingURL=useCompositeItem.js.map