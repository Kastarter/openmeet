import { l } from "./floating-ui.utils.dom.js";
import { s as p } from "./constants.js";
function w(e) {
  const t = e.getBoundingClientRect(), i = l(e);
  if (p) return t;
  const o = i.getComputedStyle(e, "::before"), n = i.getComputedStyle(e, "::after");
  if (!(o.content !== "none" || n.content !== "none")) return t;
  const s = parseFloat(o.width) || 0, a = parseFloat(o.height) || 0, f = parseFloat(n.width) || 0, c = parseFloat(n.height) || 0, g = Math.max(t.width, s, f), d = Math.max(t.height, a, c), h = g - t.width, r = d - t.height;
  return {
    left: t.left - h / 2,
    right: t.right + h / 2,
    top: t.top - r / 2,
    bottom: t.bottom + r / 2
  };
}
export {
  w as t
};

//# sourceMappingURL=getPseudoElementBounds.js.map