import { t as v } from "./useIsoLayoutEffect.js";
import { a as t, c as m, i as T } from "./useRenderElement.js";
import * as r from "react";
var c = /* @__PURE__ */ (function(e) {
  return e.disabled = "data-disabled", e.valid = "data-valid", e.invalid = "data-invalid", e.touched = "data-touched", e.dirty = "data-dirty", e.filled = "data-filled", e.focused = "data-focused", e;
})({}), E = {
  badInput: !1,
  customError: !1,
  patternMismatch: !1,
  rangeOverflow: !1,
  rangeUnderflow: !1,
  stepMismatch: !1,
  tooLong: !1,
  tooShort: !1,
  typeMismatch: !1,
  valid: null,
  valueMissing: !1
}, s = {
  valid: null,
  touched: !1,
  dirty: !1,
  filled: !1,
  focused: !1
}, g = {
  disabled: !1,
  ...s
}, _ = { valid(e) {
  return e === null ? null : e ? { [c.valid]: "" } : { [c.invalid]: "" };
} }, p = {
  invalid: void 0,
  name: void 0,
  validityData: {
    state: E,
    errors: [],
    error: "",
    value: "",
    initialValue: null
  },
  setValidityData: t,
  disabled: void 0,
  touched: s.touched,
  setTouched: t,
  dirty: s.dirty,
  setDirty: t,
  filled: s.filled,
  setFilled: t,
  focused: s.focused,
  setFocused: t,
  validate: () => null,
  validationMode: "onSubmit",
  validationDebounceTime: 0,
  shouldValidateOnChange: () => !1,
  state: g,
  markedDirtyRef: { current: !1 },
  registerFieldControl: t,
  validation: {
    getValidationProps: (e, a = T) => a,
    inputRef: { current: null },
    registerInput: t,
    commit: async () => {
    },
    change: t
  }
}, y = /* @__PURE__ */ r.createContext(p);
function I(e = !0) {
  const a = r.useContext(y);
  if (a.setValidityData === t && !e) throw new Error(m(28));
  return a;
}
function R(e, a, n, d, u = !0, f) {
  const { registerFieldControl: i } = I(), o = r.useRef(null);
  o.current || (o.current = /* @__PURE__ */ Symbol()), v(() => {
    const l = o.current;
    if (!(!l || !u))
      return i(l, {
        controlRef: e,
        getValue: d,
        id: a,
        name: f,
        value: n
      }), () => {
        i(l, void 0);
      };
  }, [
    e,
    u,
    d,
    a,
    f,
    i,
    n
  ]);
}
var h = /* @__PURE__ */ r.createContext({
  controlId: void 0,
  registerControlId: t,
  labelId: void 0,
  setLabelId: t,
  messageIds: [],
  setMessageIds: t,
  getDescriptionProps: (e) => e
});
function M() {
  return r.useContext(h);
}
var x = /* @__PURE__ */ r.createContext({
  formRef: { current: { fields: /* @__PURE__ */ new Map() } },
  errors: {},
  clearErrors: t,
  validationMode: "onSubmit",
  submitAttemptedRef: { current: !1 }
});
function b() {
  return r.useContext(x);
}
export {
  p as a,
  s as c,
  R as i,
  E as l,
  h as n,
  y as o,
  M as r,
  I as s,
  b as t,
  _ as u
};

//# sourceMappingURL=FormContext.js.map