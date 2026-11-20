import { a as q } from "./rolldown-runtime.js";
import { i as y, t as D } from "./vendor/react.js";
import { c as I, t as S } from "./useRenderElement.js";
import { t as V } from "./useButton.js";
import { t as k } from "./useControlled.js";
import { t as N, v as O } from "./createBaseUIEventDetails.js";
import { t as U } from "./useBaseUiId.js";
import { t as W } from "./CompositeItem.js";
var a = /* @__PURE__ */ q(y(), 1), z = /* @__PURE__ */ a.createContext(void 0);
function A(d = !0) {
  const t = a.useContext(z);
  if (t === void 0 && !d) throw new Error(I(7));
  return t;
}
var F = D(), te = /* @__PURE__ */ a.forwardRef(function(t, m) {
  const { className: c, defaultPressed: p = !1, disabled: v = !1, form: H, onPressedChange: g, pressed: x, render: C, type: J, value: P, nativeButton: b = !0, style: _, ...E } = t, s = U(P || void 0), e = A(), T = e?.value ?? [], h = e ? void 0 : p, o = (v || e?.disabled) ?? !1, [n, B] = k({
    controlled: e ? s !== void 0 && T.indexOf(s) > -1 : x,
    default: h,
    name: "Toggle",
    state: "pressed"
  }), { getButtonProps: M, buttonRef: j } = V({
    disabled: o,
    native: b
  }), u = {
    disabled: o,
    pressed: n
  }, l = [j, m], f = [
    {
      "aria-pressed": n,
      onClick(R) {
        const i = !n, r = N(O, R.nativeEvent);
        g?.(i, r), !r.isCanceled && (s && e?.setGroupValue?.(s, i, r), !r.isCanceled && B(i));
      }
    },
    E,
    M
  ], w = S("button", t, {
    enabled: !e,
    state: u,
    ref: l,
    props: f
  }), G = a.useMemo(() => ({
    disabled: o,
    focusableWhenDisabled: !1
  }), [o]);
  return e ? /* @__PURE__ */ (0, F.jsx)(W, {
    tag: "button",
    render: C,
    className: c,
    style: _,
    metadata: G,
    state: u,
    refs: l,
    props: f
  }) : w;
});
export {
  z as n,
  te as t
};

//# sourceMappingURL=Toggle.js.map