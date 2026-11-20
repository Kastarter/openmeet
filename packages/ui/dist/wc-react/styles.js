import { t as c } from "./clamp.js";
import { jsx as i } from "react/jsx-runtime";
function b(e, r) {
  return Math.max(0, e - r);
}
function S(e, r) {
  if (r <= 0) return 0;
  const n = c(e, 0, r), s = n, a = r - n, l = s <= 1, o = a <= 1;
  return l && o ? s <= a ? 0 : r : l ? 0 : o ? r : n;
}
var t = "base-ui-disable-scrollbar", d = {
  className: t,
  getElement(e) {
    return /* @__PURE__ */ i("style", {
      nonce: e,
      href: t,
      precedence: "base-ui:low",
      children: `.${t}{scrollbar-width:none}.${t}::-webkit-scrollbar{display:none}`
    });
  }
};
export {
  b as n,
  S as r,
  d as t
};

//# sourceMappingURL=styles.js.map