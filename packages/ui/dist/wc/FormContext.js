import { a as v } from "./rolldown-runtime.js";
import { i as m } from "./vendor/react.js";
import { t as T } from "./useIsoLayoutEffect.js";
import { a as t, c as E, i as p } from "./useRenderElement.js";
var r = /* @__PURE__ */ v(m(), 1), c = /* @__PURE__ */ (function(e) {
  return e.disabled = "data-disabled", e.valid = "data-valid", e.invalid = "data-invalid", e.touched = "data-touched", e.dirty = "data-dirty", e.filled = "data-filled", e.focused = "data-focused", e;
})({}), g = {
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
}, _ = {
  disabled: !1,
  ...s
}, D = { valid(e) {
  return e === null ? null : e ? { [c.valid]: "" } : { [c.invalid]: "" };
} }, y = {
  invalid: void 0,
  name: void 0,
  validityData: {
    state: g,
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
  state: _,
  markedDirtyRef: { current: !1 },
  registerFieldControl: t,
  validation: {
    getValidationProps: (e, a = p) => a,
    inputRef: { current: null },
    registerInput: t,
    commit: async () => {
    },
    change: t
  }
}, I = /* @__PURE__ */ r.createContext(y);
function h(e = !0) {
  const a = r.useContext(I);
  if (a.setValidityData === t && !e) throw new Error(E(28));
  return a;
}
function F(e, a, n, d, u = !0, f) {
  const { registerFieldControl: i } = h(), o = r.useRef(null);
  o.current || (o.current = /* @__PURE__ */ Symbol()), T(() => {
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
var x = /* @__PURE__ */ r.createContext({
  controlId: void 0,
  registerControlId: t,
  labelId: void 0,
  setLabelId: t,
  messageIds: [],
  setMessageIds: t,
  getDescriptionProps: (e) => e
});
function O() {
  return r.useContext(x);
}
var C = /* @__PURE__ */ r.createContext({
  formRef: { current: { fields: /* @__PURE__ */ new Map() } },
  errors: {},
  clearErrors: t,
  validationMode: "onSubmit",
  submitAttemptedRef: { current: !1 }
});
function S() {
  return r.useContext(C);
}
export {
  y as a,
  s as c,
  F as i,
  g as l,
  x as n,
  I as o,
  O as r,
  h as s,
  S as t,
  D as u
};

//# sourceMappingURL=FormContext.js.map