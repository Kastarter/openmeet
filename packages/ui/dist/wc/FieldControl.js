import { a as S } from "./rolldown-runtime.js";
import { i as k } from "./vendor/react.js";
import { n as B, t as g } from "./useIsoLayoutEffect.js";
import { t as U } from "./useRenderElement.js";
import { t as q } from "./useControlled.js";
import { t as A } from "./owner.js";
import { t as K } from "./shadowDom.js";
import { t as j, v as z } from "./createBaseUIEventDetails.js";
import { i as G, r as H, s as J, t as O, u as Q } from "./FormContext.js";
import { t as W } from "./useLabelableId.js";
var C = /* @__PURE__ */ S(k(), 1), de = /* @__PURE__ */ C.forwardRef(function(u, F) {
  const { render: Y, className: Z, id: R, name: d, value: a, disabled: E = !1, onValueChange: y, defaultValue: f, autoFocus: i = !1, style: $, ...V } = u, { state: P, name: h, disabled: D, setTouched: c, setDirty: T, validityData: x, setFocused: r, setFilled: o, validationMode: I, validation: t } = J(), { clearErrors: w } = O(), l = D || E, m = h ?? d, M = {
    ...P,
    disabled: l
  }, { labelId: N } = H(), p = W({ id: R });
  g(() => {
    const e = a != null;
    t.inputRef.current?.value || e && a !== "" ? o(!0) : e && a === "" && o(!1);
  }, [
    t.inputRef,
    o,
    a
  ]);
  const s = C.useRef(null);
  g(() => {
    i && s.current === K(A(s.current)) && r(!0);
  }, [i, r]);
  const [_] = q({
    controlled: a,
    default: f,
    name: "FieldControl",
    state: "value"
  }), v = a !== void 0, b = v ? _ : void 0, L = B(() => t.inputRef.current?.value);
  return G(t.inputRef, p, b, L, !l, d), U("input", u, {
    ref: [F, s],
    state: M,
    props: [
      {
        id: p,
        disabled: l,
        name: m,
        ref: t.inputRef,
        "aria-labelledby": N,
        autoFocus: i,
        ...v ? { value: b } : { defaultValue: f },
        onChange(e) {
          const n = e.currentTarget.value;
          y?.(n, j(z, e.nativeEvent)), T(n !== x.initialValue), o(n !== ""), e.nativeEvent.defaultPrevented || (w(m), t.change(n));
        },
        onFocus() {
          r(!0);
        },
        onBlur(e) {
          c(!0), r(!1), I === "onBlur" && t.commit(e.currentTarget.value);
        },
        onKeyDown(e) {
          e.currentTarget.tagName === "INPUT" && e.key === "Enter" && (c(!0), t.commit(e.currentTarget.value));
        }
      },
      V,
      (e) => t.getValidationProps(l, e)
    ],
    stateAttributesMapping: Q
  });
});
export {
  de as t
};

//# sourceMappingURL=FieldControl.js.map