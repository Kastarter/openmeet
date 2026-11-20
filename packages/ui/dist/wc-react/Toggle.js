import { c as I, t as V } from "./useRenderElement.js";
import { t as j } from "./useButton.js";
import { t as k } from "./useControlled.js";
import { t as N, v as O } from "./createBaseUIEventDetails.js";
import { t as S } from "./useBaseUiId.js";
import { t as U } from "./CompositeItem.js";
import * as a from "react";
import { jsx as W } from "react/jsx-runtime";
var $ = /* @__PURE__ */ a.createContext(void 0);
function q(l = !0) {
  const t = a.useContext($);
  if (t === void 0 && !l) throw new Error(I(7));
  return t;
}
var Y = /* @__PURE__ */ a.forwardRef(function(t, c) {
  const { className: m, defaultPressed: p = !1, disabled: g = !1, form: z, onPressedChange: v, pressed: C, render: P, type: A, value: b, nativeButton: x = !0, style: E, ...T } = t, s = S(b || void 0), e = q(), h = e?.value ?? [], B = e ? void 0 : p, o = (g || e?.disabled) ?? !1, [n, R] = k({
    controlled: e ? s !== void 0 && h.indexOf(s) > -1 : C,
    default: B,
    name: "Toggle",
    state: "pressed"
  }), { getButtonProps: w, buttonRef: G } = j({
    disabled: o,
    native: x
  }), i = {
    disabled: o,
    pressed: n
  }, u = [G, c], f = [
    {
      "aria-pressed": n,
      onClick(D) {
        const d = !n, r = N(O, D.nativeEvent);
        v?.(d, r), !r.isCanceled && (s && e?.setGroupValue?.(s, d, r), !r.isCanceled && R(d));
      }
    },
    T,
    w
  ], M = V("button", t, {
    enabled: !e,
    state: i,
    ref: u,
    props: f
  }), y = a.useMemo(() => ({
    disabled: o,
    focusableWhenDisabled: !1
  }), [o]);
  return e ? /* @__PURE__ */ W(U, {
    tag: "button",
    render: P,
    className: m,
    style: E,
    metadata: y,
    state: i,
    refs: u,
    props: f
  }) : M;
});
export {
  $ as n,
  Y as t
};

//# sourceMappingURL=Toggle.js.map