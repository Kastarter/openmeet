import { f as Ie } from "./floating-ui.utils.dom.js";
import { n as O, t as j } from "./useIsoLayoutEffect.js";
import { c as he, d as me, i as Ve, t as W, u as Me } from "./useRenderElement.js";
import { f as $ } from "./_shared.js";
import { t as xe } from "./owner.js";
import { n as De } from "./useTimeout.js";
import { r as Se } from "./shadowDom.js";
import { t as z } from "./useBaseUiId.js";
import { a as Ne, i as Ee, t as Le } from "./useOpenChangeComplete.js";
import { l as se, n as Pe, o as we, r as _, s as ne, t as Q, u as X } from "./FormContext.js";
import { t as ve } from "./FieldItemContext.js";
import { t as Ae } from "./FieldControl.js";
import * as s from "react";
import { jsx as S, jsxs as Oe } from "react/jsx-runtime";
function ke(t, e) {
  const r = z(t);
  return j(() => (e(r), () => {
    e(void 0);
  }), [r, e]), r;
}
function Te(t = {}) {
  const { id: e, fallbackControlId: r, native: R = !1, setLabelId: v, focusControl: b } = t, { controlId: y, setLabelId: F } = _(), a = ke(e, O((o) => {
    F(o), v?.(o);
  })), n = y ?? r;
  function l(o) {
    if (b) {
      b(o, n);
      return;
    }
    if (!n) return;
    const c = xe(o.currentTarget).getElementById(n);
    Ie(c) && je(c);
  }
  function d(o) {
    Se(o.nativeEvent)?.closest("button,input,select,textarea") || (!o.defaultPrevented && o.detail > 1 && o.preventDefault(), !R && l(o));
  }
  return R ? {
    id: a,
    htmlFor: n ?? void 0,
    onMouseDown: d
  } : {
    id: a,
    onClick: d,
    onPointerDown(o) {
      o.preventDefault();
    }
  };
}
function je(t) {
  t.focus({ focusVisible: !0 });
}
var ge = /* @__PURE__ */ s.createContext(void 0);
function ae(t = !1) {
  const e = s.useContext(ge);
  if (!e && !t) throw new Error(he(86));
  return e;
}
var $e = function(e) {
  const r = z(), R = e.controlId === void 0 ? r : e.controlId, [v, b] = s.useState(R), [y, F] = s.useState(e.labelId), [a, n] = s.useState([]), l = me(() => /* @__PURE__ */ new Map()), { messageIds: d } = _(), o = O((f, M) => {
    const E = l.current;
    if (M === void 0) {
      E.delete(f);
      return;
    }
    E.set(f, M), b((g) => {
      if (E.size === 0) return;
      let i;
      for (const p of E.values()) {
        if (g !== void 0 && p === g) return g;
        i === void 0 && (i = p);
      }
      return i;
    });
  }), c = s.useCallback((f) => {
    const M = f["aria-describedby"] ? f["aria-describedby"].split(" ") : [];
    return M.push(...d, ...a), {
      ...f,
      "aria-describedby": Array.from(new Set(M)).join(" ") || void 0
    };
  }, [d, a]), C = s.useMemo(() => ({
    controlId: v,
    registerControlId: o,
    labelId: y,
    setLabelId: F,
    messageIds: a,
    setMessageIds: n,
    getDescriptionProps: c
  }), [
    v,
    o,
    y,
    F,
    a,
    n,
    c
  ]);
  return /* @__PURE__ */ S(Pe.Provider, {
    value: C,
    children: e.children
  });
};
function re(t, e) {
  return {
    ...t,
    state: {
      ...t.state,
      valid: !e && t.state.valid
    }
  };
}
var G = Object.keys(se);
function Be(t) {
  if (!t || t.valid || !t.valueMissing) return !1;
  let e = !1;
  for (const r of G)
    r !== "valid" && (r === "valueMissing" ? e = t[r] : t[r] && (e = !1));
  return e;
}
function Ke(t) {
  let e = null;
  for (const r of t)
    if (!r.disabled) {
      if (!r.validity.valid) return r;
      e ??= r;
    }
  return e;
}
function fe(t, e) {
  let r = !1;
  for (const R of e)
    R.setCustomValidity(""), r ||= R === t;
  r || t.setCustomValidity("");
}
function Ue(t) {
  const { formRef: e } = Q(), { setValidityData: r, validate: R, validityData: v, validationDebounceTime: b, invalid: y, markedDirtyRef: F, state: a, shouldValidateOnChange: n, getRegisteredFieldId: l } = t, { controlId: d, getDescriptionProps: o } = _(), c = De(), C = s.useRef(null), f = me(() => /* @__PURE__ */ new Set()).current, M = s.useRef(0), E = s.useCallback((u) => {
    if (u)
      return f.add(u), () => {
        f.delete(u);
      };
  }, [f]), g = O(async (u, w = !1) => {
    const h = Ke(f) ?? C.current;
    if (!h) return;
    M.current += 1;
    const H = M.current;
    function B(x, D = y) {
      const V = l() ?? d;
      if (V == null) return;
      const I = e.current.fields.get(V);
      if (!I) return;
      const K = re(x, D);
      e.current.fields.set(V, {
        ...I,
        validityData: K
      });
    }
    if (w) {
      if (a.valid !== !1) return;
      const x = h.validity;
      if (!x.valueMissing) {
        const V = {
          value: u,
          state: {
            ...se,
            valid: !0
          },
          error: "",
          errors: [],
          initialValue: v.initialValue
        };
        fe(h, f), B(V, !1), r(V);
        return;
      }
      const D = G.reduce((V, I) => (V[I] = x[I], V), {});
      if (!D.valid && !Be(D)) return;
    }
    function T(x) {
      const D = G.reduce((I, K) => (I[K] = x.validity[K], I), {});
      let V = !1;
      for (const I of G)
        if (I !== "valid") {
          if (I === "valueMissing" && D[I]) V = !0;
          else if (D[I]) return D;
        }
      return V && !F.current && (D.valid = !0, D.valueMissing = !1), D;
    }
    c.clear();
    let m = null, L = [];
    const P = T(h);
    let A;
    const k = n();
    if (h.validationMessage && !k)
      A = h.validationMessage, L = [h.validationMessage];
    else {
      const x = R(u, Array.from(e.current.fields.values()).reduce((D, V) => (V.name && (D[V.name] = V.getValue()), D), {}));
      if (typeof x == "object" && x !== null && "then" in x) {
        if (m = await x, H !== M.current) return;
      } else m = x;
      m !== null ? (P.valid = !1, P.customError = !0, Array.isArray(m) ? (L = m, h.setCustomValidity(m.join(`
`))) : m && (L = [m], h.setCustomValidity(m))) : k && (fe(h, f), P.customError = !1, h.validationMessage ? (A = h.validationMessage, L = [h.validationMessage]) : h.validity.valid && !P.valid && (P.valid = !0));
    }
    const N = {
      value: u,
      state: P,
      error: A ?? (Array.isArray(m) ? m[0] : m ?? ""),
      errors: L,
      initialValue: v.initialValue
    };
    B(N), r(N);
  }), i = O((u) => {
    c.clear();
    const w = n();
    w && u !== "" && b ? (M.current += 1, c.start(b, () => {
      g(u);
    })) : g(u, !w);
  }), p = s.useCallback((u, w = {}) => Me(o(w), a.valid === !1 && !a.disabled && !u ? { "aria-invalid": !0 } : Ve), [
    o,
    a.disabled,
    a.valid
  ]);
  return s.useMemo(() => ({
    getValidationProps: p,
    inputRef: C,
    registerInput: E,
    commit: g,
    change: i
  }), [
    p,
    E,
    g,
    i
  ]);
}
function We(t) {
  const { commit: e, invalid: r, markedDirtyRef: R, name: v, setRegisteredFieldName: b, setRegisteredFieldId: y, setValidityData: F, validityData: a } = t, { formRef: n } = Q(), l = s.useRef(null), d = s.useRef(null), o = s.useRef(null), c = O(() => {
    const i = d.current;
    if (i)
      return i.getValue ? i.getValue() : i.value;
  });
  function C(i) {
    return i.value === void 0 ? c() : i.value;
  }
  const f = O(() => {
    const i = d.current;
    if (R.current = !0, !i) {
      e(a.value);
      return;
    }
    e(C(i));
  });
  function M() {
    const i = d.current;
    !i || !i.id || n.current.fields.set(i.id, {
      getValue: c,
      name: v ?? i.name,
      controlRef: i.controlRef ?? o,
      validityData: re(a, r),
      validate: f
    });
  }
  function E(i = d.current?.id) {
    i && n.current.fields.delete(i);
  }
  function g() {
    const i = d.current;
    if (!i) return;
    const p = C(i);
    a.initialValue === null && p !== null && F((u) => ({
      ...u,
      initialValue: p
    }));
  }
  return j(() => {
    const i = d.current;
    !i || !i.id || (b(v ? void 0 : i.name), n.current.fields.set(i.id, {
      getValue: c,
      name: v ?? i.name,
      controlRef: i.controlRef ?? o,
      validityData: re(a, r),
      validate: f
    }));
  }, [
    n,
    c,
    r,
    v,
    b,
    f,
    a
  ]), j(() => {
    const i = n.current.fields;
    return () => {
      const p = d.current?.id;
      p && i.delete(p);
    };
  }, [n]), [f, O((i, p) => {
    if (!p) {
      l.current === i && (l.current = null, E(), d.current = null, b(void 0), y(void 0));
      return;
    }
    const u = d.current?.id;
    l.current = i, d.current = p, v || b(p.name), y(p.id), u && u !== p.id && E(u), g(), M();
  })];
}
var _e = /* @__PURE__ */ s.forwardRef(function(e, r) {
  const { errors: R, validationMode: v, submitAttemptedRef: b } = Q(), { render: y, className: F, validate: a, validationDebounceTime: n = 0, validationMode: l = v, name: d, disabled: o = !1, invalid: c, dirty: C, touched: f, actionsRef: M, style: E, ...g } = e, i = ae(!0)?.disabled, p = O(a || (() => null)), u = i || o, [w, h] = s.useState(!1), [H, B] = s.useState(!1), [T, m] = s.useState(!1), [L, P] = s.useState(!1), A = C ?? H, k = f ?? w, N = s.useRef(A), x = s.useRef(void 0), [D, V] = s.useState(), I = d ?? D;
  j(() => {
    C !== void 0 && (N.current = C);
  }, [C]);
  const K = s.useCallback(() => x.current, []), pe = s.useCallback((U) => {
    x.current = U;
  }, []), oe = O((U) => {
    C === void 0 && (U && (N.current = !0), B(U));
  }), le = O((U) => {
    f === void 0 && h(U);
  }), Z = O(() => l === "onChange" || l === "onSubmit" && b.current), ee = I && Object.hasOwn(R, I) ? R[I] : null, Re = !!(Array.isArray(ee) ? ee.length : ee), J = c === !0 || Re, [Y, te] = s.useState({
    state: se,
    error: "",
    errors: [],
    value: null,
    initialValue: null
  }), de = u ? null : !J && Y.state.valid, q = s.useMemo(() => ({
    disabled: u,
    touched: k,
    dirty: A,
    valid: de,
    filled: T,
    focused: L
  }), [
    u,
    k,
    A,
    de,
    T,
    L
  ]), ie = Ue({
    setValidityData: te,
    validate: p,
    validityData: Y,
    validationDebounceTime: n,
    invalid: J,
    markedDirtyRef: N,
    state: q,
    shouldValidateOnChange: Z,
    getRegisteredFieldId: K
  }), [ue, ce] = We({
    commit: ie.commit,
    invalid: J,
    markedDirtyRef: N,
    name: d,
    setRegisteredFieldName: V,
    setRegisteredFieldId: pe,
    setValidityData: te,
    validityData: Y
  });
  s.useImperativeHandle(M, () => ({ validate: ue }), [ue]);
  const Fe = s.useMemo(() => ({
    invalid: J,
    name: I,
    validityData: Y,
    setValidityData: te,
    disabled: u,
    touched: k,
    setTouched: le,
    dirty: A,
    setDirty: oe,
    filled: T,
    setFilled: m,
    focused: L,
    setFocused: P,
    validate: p,
    validationMode: l,
    validationDebounceTime: n,
    shouldValidateOnChange: Z,
    state: q,
    markedDirtyRef: N,
    registerFieldControl: ce,
    validation: ie
  }), [
    J,
    I,
    Y,
    u,
    k,
    le,
    A,
    oe,
    T,
    m,
    L,
    P,
    p,
    l,
    n,
    Z,
    q,
    ce,
    ie
  ]), Ce = W("div", e, {
    ref: r,
    state: q,
    props: g,
    stateAttributesMapping: X
  });
  return /* @__PURE__ */ S(we.Provider, {
    value: Fe,
    children: Ce
  });
}), He = /* @__PURE__ */ s.forwardRef(function(e, r) {
  return /* @__PURE__ */ S($e, { children: /* @__PURE__ */ S(_e, {
    ...e,
    ref: r
  }) });
}), Je = /* @__PURE__ */ s.forwardRef(function(e, r) {
  const { render: R, className: v, style: b, id: y, nativeLabel: F = !0, ...a } = e, n = ne(!1), l = ve(), { labelId: d } = _(), o = {
    ...n.state,
    disabled: n.disabled || l.disabled
  }, c = s.useRef(null), C = Te({
    id: d ?? y,
    native: F
  });
  return W("label", e, {
    ref: [r, c],
    state: o,
    props: [C, a],
    stateAttributesMapping: X
  });
}), Ye = {
  ...X,
  ...Ee
}, ze = /* @__PURE__ */ s.forwardRef(function(e, r) {
  const { render: R, id: v, className: b, match: y, style: F, ...a } = e, n = z(v), { validityData: l, state: d, name: o } = ne(!1), { setMessageIds: c } = _(), { errors: C } = Q(), f = o && Object.hasOwn(C, o) ? C[o] : null, M = !!(Array.isArray(f) ? f.length : f), E = typeof y == "string";
  let g = !1;
  y === !0 ? g = !0 : d.disabled ? g = !1 : E ? g = !!l.state[y] : g = M || l.state.valid === !1;
  const { mounted: i, transitionStatus: p, setMounted: u } = Ne(g);
  j(() => {
    if (!(!g || !n))
      return c((N) => N.concat(n)), () => {
        c((N) => N.filter((x) => x !== n));
      };
  }, [
    g,
    n,
    c
  ]);
  const w = s.useRef(null), [h, H] = s.useState(null), [B, T] = s.useState(null);
  let m = l.error;
  !E && M ? m = f : l.errors.length > 1 && (m = l.errors);
  let L = m ?? "";
  Array.isArray(m) && (L = m.length > 1 ? /* @__PURE__ */ S("ul", { children: m.map((N) => /* @__PURE__ */ S("li", { children: N }, N)) }) : m[0] ?? "");
  const P = Array.isArray(m) ? JSON.stringify(m) : m;
  g && P !== B && (T(P), H(L)), Le({
    open: g,
    ref: w,
    onComplete() {
      g || u(!1);
    }
  });
  const A = {
    ...d,
    transitionStatus: p
  }, k = W("div", e, {
    ref: [r, w],
    state: A,
    props: [{
      id: n,
      children: g ? L : h
    }, a],
    stateAttributesMapping: Ye,
    enabled: i
  });
  return i ? k : null;
}), qe = /* @__PURE__ */ s.forwardRef(function(e, r) {
  const { render: R, id: v, className: b, style: y, ...F } = e, a = z(v), n = ne(!1), l = ve(), { setMessageIds: d } = _(), o = {
    ...n.state,
    disabled: n.disabled || l.disabled
  };
  return j(() => {
    if (a)
      return d((c) => c.concat(a)), () => {
        d((c) => c.filter((C) => C !== a));
      };
  }, [a, d]), W("p", e, {
    ref: r,
    state: o,
    props: [{ id: a }, F],
    stateAttributesMapping: X
  });
});
var Ge = /* @__PURE__ */ s.forwardRef(function(e, r) {
  const { render: R, className: v, style: b, disabled: y = !1, ...F } = e, [a, n] = s.useState(void 0), l = ae(!0)?.disabled || y, d = W("fieldset", e, {
    ref: r,
    state: { disabled: l },
    props: [{
      "aria-labelledby": a,
      disabled: l
    }, F]
  }), o = s.useMemo(() => ({
    legendId: a,
    setLegendId: n,
    disabled: l
  }), [
    a,
    n,
    l
  ]);
  return /* @__PURE__ */ S(ge.Provider, {
    value: o,
    children: d
  });
}), Qe = /* @__PURE__ */ s.forwardRef(function(e, r) {
  const { render: R, className: v, style: b, id: y, ...F } = e, { disabled: a, setLegendId: n } = ae(), l = z(y);
  return j(() => (n(l), () => {
    n(void 0);
  }), [n, l]), W("div", e, {
    state: { disabled: a ?? !1 },
    ref: r,
    props: [{ id: l }, F]
  });
});
function Xe({ className: t, ...e }) {
  return /* @__PURE__ */ S(He, {
    "data-slot": "field-root",
    className: $("flex w-full flex-col gap-1.5", t),
    ...e
  });
}
function Ze({ className: t, ...e }) {
  return /* @__PURE__ */ S(Je, {
    "data-slot": "field-label",
    className: $("text-sm font-medium leading-5 text-secondary-foreground", "data-[disabled]:opacity-50", t),
    ...e
  });
}
function et({ className: t, ...e }) {
  return /* @__PURE__ */ S(Ae, {
    "data-slot": "field-control",
    className: $(t),
    ...e
  });
}
function tt({ className: t, ...e }) {
  return /* @__PURE__ */ S(qe, {
    "data-slot": "field-description",
    className: $("text-muted-foreground text-sm leading-5", t),
    ...e
  });
}
function it({ className: t, ...e }) {
  return /* @__PURE__ */ S(ze, {
    "data-slot": "field-error",
    className: $("text-destructive text-sm font-normal", t),
    ...e
  });
}
function be({ className: t, ...e }) {
  return /* @__PURE__ */ S(Ge, {
    "data-slot": "fieldset-root",
    className: $("flex flex-col gap-6 border-0 p-0 m-0", "has-[>[data-slot=checkbox-group]]:gap-3", "has-[>[data-slot=radio-group]]:gap-3", t),
    ...e
  });
}
function ye({ className: t, ...e }) {
  return /* @__PURE__ */ S(Qe, {
    "data-slot": "fieldset-legend",
    className: $("mb-3 text-base font-medium leading-6", t),
    ...e
  });
}
Xe.displayName = "FieldRoot";
Ze.displayName = "FieldLabel";
et.displayName = "FieldControl";
tt.displayName = "FieldDescription";
it.displayName = "FieldError";
be.displayName = "FieldsetRoot";
ye.displayName = "FieldsetLegend";
var rt = s.forwardRef(({ legend: t, description: e, children: r, className: R, disabled: v, ...b }, y) => {
  const F = s.useId(), a = e ? [b["aria-describedby"], F].filter(Boolean).join(" ") : b["aria-describedby"];
  return /* @__PURE__ */ Oe(be, {
    ref: y,
    "data-slot": "fieldset",
    className: R,
    disabled: v,
    ...b,
    "aria-describedby": a || void 0,
    children: [
      t && /* @__PURE__ */ S(ye, { children: t }),
      e && /* @__PURE__ */ S("p", {
        id: F,
        className: "text-muted-foreground -mt-2 mb-4 text-sm",
        children: e
      }),
      r
    ]
  });
});
rt.displayName = "Fieldset";
export {
  rt as t
};

//# sourceMappingURL=Fieldset.js.map