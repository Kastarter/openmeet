import { n as B, t as g } from "./useIsoLayoutEffect.js";
import { t as S } from "./useRenderElement.js";
import { t as U } from "./useControlled.js";
import { t as A } from "./owner.js";
import { t as K } from "./shadowDom.js";
import { t as $, v as j } from "./createBaseUIEventDetails.js";
import { i as q, r as z, s as G, t as H, u as J } from "./FormContext.js";
import { t as O } from "./useLabelableId.js";
import * as C from "react";
var ne = /* @__PURE__ */ C.forwardRef(function(u, R) {
  const { render: W, className: X, id: F, name: d, value: a, disabled: E = !1, onValueChange: y, defaultValue: f, autoFocus: s = !1, style: Y, ...V } = u, { state: P, name: h, disabled: D, setTouched: c, setDirty: T, validityData: x, setFocused: o, setFilled: r, validationMode: I, validation: t } = G(), { clearErrors: w } = H(), l = D || E, m = h ?? d, N = {
    ...P,
    disabled: l
  }, { labelId: L } = z(), p = O({ id: F });
  g(() => {
    const e = a != null;
    t.inputRef.current?.value || e && a !== "" ? r(!0) : e && a === "" && r(!1);
  }, [
    t.inputRef,
    r,
    a
  ]);
  const i = C.useRef(null);
  g(() => {
    s && i.current === K(A(i.current)) && o(!0);
  }, [s, o]);
  const [M] = U({
    controlled: a,
    default: f,
    name: "FieldControl",
    state: "value"
  }), v = a !== void 0, b = v ? M : void 0, k = B(() => t.inputRef.current?.value);
  return q(t.inputRef, p, b, k, !l, d), S("input", u, {
    ref: [R, i],
    state: N,
    props: [
      {
        id: p,
        disabled: l,
        name: m,
        ref: t.inputRef,
        "aria-labelledby": L,
        autoFocus: s,
        ...v ? { value: b } : { defaultValue: f },
        onChange(e) {
          const n = e.currentTarget.value;
          y?.(n, $(j, e.nativeEvent)), T(n !== x.initialValue), r(n !== ""), e.nativeEvent.defaultPrevented || (w(m), t.change(n));
        },
        onFocus() {
          o(!0);
        },
        onBlur(e) {
          c(!0), o(!1), I === "onBlur" && t.commit(e.currentTarget.value);
        },
        onKeyDown(e) {
          e.currentTarget.tagName === "INPUT" && e.key === "Enter" && (c(!0), t.commit(e.currentTarget.value));
        }
      },
      V,
      (e) => t.getValidationProps(l, e)
    ],
    stateAttributesMapping: J
  });
});
export {
  ne as t
};

//# sourceMappingURL=FieldControl.js.map