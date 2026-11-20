import { a as xe } from "./rolldown-runtime.js";
import { i as Ie, t as he } from "./vendor/react.js";
import { f as Ve } from "./floating-ui.utils.dom.js";
import { n as A, t as T } from "./useIsoLayoutEffect.js";
import { c as Me, d as me, i as De, t as U, u as Se } from "./useRenderElement.js";
import { n as _ } from "./utils.js";
import { t as Ne } from "./owner.js";
import { n as je } from "./useTimeout.js";
import { r as Ee } from "./shadowDom.js";
import { t as Y } from "./useBaseUiId.js";
import { a as Le, i as Pe, t as we } from "./useOpenChangeComplete.js";
import { l as se, n as Ae, o as Oe, r as W, s as ae, t as Q, u as X } from "./FormContext.js";
import { t as ve } from "./FieldItemContext.js";
import { t as ke } from "./FieldControl.js";
var s = /* @__PURE__ */ xe(Ie(), 1), D = he();
function Te(t, e) {
  const i = Y(t);
  return T(() => (e(i), () => {
    e(void 0);
  }), [i, e]), i;
}
function _e(t = {}) {
  const { id: e, fallbackControlId: i, native: R = !1, setLabelId: v, focusControl: b } = t, { controlId: y, setLabelId: F } = W(), n = Te(e, A((o) => {
    F(o), v?.(o);
  })), a = y ?? i;
  function l(o) {
    if (b) {
      b(o, a);
      return;
    }
    if (!a) return;
    const c = Ne(o.currentTarget).getElementById(a);
    Ve(c) && $e(c);
  }
  function d(o) {
    Ee(o.nativeEvent)?.closest("button,input,select,textarea") || (!o.defaultPrevented && o.detail > 1 && o.preventDefault(), !R && l(o));
  }
  return R ? {
    id: n,
    htmlFor: a ?? void 0,
    onMouseDown: d
  } : {
    id: n,
    onClick: d,
    onPointerDown(o) {
      o.preventDefault();
    }
  };
}
function $e(t) {
  t.focus({ focusVisible: !0 });
}
var ge = /* @__PURE__ */ s.createContext(void 0);
function ne(t = !1) {
  const e = s.useContext(ge);
  if (!e && !t) throw new Error(Me(86));
  return e;
}
var Be = function(e) {
  const i = Y(), R = e.controlId === void 0 ? i : e.controlId, [v, b] = s.useState(R), [y, F] = s.useState(e.labelId), [n, a] = s.useState([]), l = me(() => /* @__PURE__ */ new Map()), { messageIds: d } = W(), o = A((f, V) => {
    const j = l.current;
    if (V === void 0) {
      j.delete(f);
      return;
    }
    j.set(f, V), b((g) => {
      if (j.size === 0) return;
      let r;
      for (const p of j.values()) {
        if (g !== void 0 && p === g) return g;
        r === void 0 && (r = p);
      }
      return r;
    });
  }), c = s.useCallback((f) => {
    const V = f["aria-describedby"] ? f["aria-describedby"].split(" ") : [];
    return V.push(...d, ...n), {
      ...f,
      "aria-describedby": Array.from(new Set(V)).join(" ") || void 0
    };
  }, [d, n]), C = s.useMemo(() => ({
    controlId: v,
    registerControlId: o,
    labelId: y,
    setLabelId: F,
    messageIds: n,
    setMessageIds: a,
    getDescriptionProps: c
  }), [
    v,
    o,
    y,
    F,
    n,
    a,
    c
  ]);
  return /* @__PURE__ */ (0, D.jsx)(Ae.Provider, {
    value: C,
    children: e.children
  });
};
function ie(t, e) {
  return {
    ...t,
    state: {
      ...t.state,
      valid: !e && t.state.valid
    }
  };
}
var G = Object.keys(se);
function Ke(t) {
  if (!t || t.valid || !t.valueMissing) return !1;
  let e = !1;
  for (const i of G)
    i !== "valid" && (i === "valueMissing" ? e = t[i] : t[i] && (e = !1));
  return e;
}
function Ue(t) {
  let e = null;
  for (const i of t)
    if (!i.disabled) {
      if (!i.validity.valid) return i;
      e ??= i;
    }
  return e;
}
function fe(t, e) {
  let i = !1;
  for (const R of e)
    R.setCustomValidity(""), i ||= R === t;
  i || t.setCustomValidity("");
}
function We(t) {
  const { formRef: e } = Q(), { setValidityData: i, validate: R, validityData: v, validationDebounceTime: b, invalid: y, markedDirtyRef: F, state: n, shouldValidateOnChange: a, getRegisteredFieldId: l } = t, { controlId: d, getDescriptionProps: o } = W(), c = je(), C = s.useRef(null), f = me(() => /* @__PURE__ */ new Set()).current, V = s.useRef(0), j = s.useCallback((u) => {
    if (u)
      return f.add(u), () => {
        f.delete(u);
      };
  }, [f]), g = A(async (u, P = !1) => {
    const I = Ue(f) ?? C.current;
    if (!I) return;
    V.current += 1;
    const q = V.current;
    function $(M, S = y) {
      const h = l() ?? d;
      if (h == null) return;
      const x = e.current.fields.get(h);
      if (!x) return;
      const B = ie(M, S);
      e.current.fields.set(h, {
        ...x,
        validityData: B
      });
    }
    if (P) {
      if (n.valid !== !1) return;
      const M = I.validity;
      if (!M.valueMissing) {
        const h = {
          value: u,
          state: {
            ...se,
            valid: !0
          },
          error: "",
          errors: [],
          initialValue: v.initialValue
        };
        fe(I, f), $(h, !1), i(h);
        return;
      }
      const S = G.reduce((h, x) => (h[x] = M[x], h), {});
      if (!S.valid && !Ke(S)) return;
    }
    function k(M) {
      const S = G.reduce((x, B) => (x[B] = M.validity[B], x), {});
      let h = !1;
      for (const x of G)
        if (x !== "valid") {
          if (x === "valueMissing" && S[x]) h = !0;
          else if (S[x]) return S;
        }
      return h && !F.current && (S.valid = !0, S.valueMissing = !1), S;
    }
    c.clear();
    let m = null, E = [];
    const L = k(I);
    let w;
    const O = a();
    if (I.validationMessage && !O)
      w = I.validationMessage, E = [I.validationMessage];
    else {
      const M = R(u, Array.from(e.current.fields.values()).reduce((S, h) => (h.name && (S[h.name] = h.getValue()), S), {}));
      if (typeof M == "object" && M !== null && "then" in M) {
        if (m = await M, q !== V.current) return;
      } else m = M;
      m !== null ? (L.valid = !1, L.customError = !0, Array.isArray(m) ? (E = m, I.setCustomValidity(m.join(`
`))) : m && (E = [m], I.setCustomValidity(m))) : O && (fe(I, f), L.customError = !1, I.validationMessage ? (w = I.validationMessage, E = [I.validationMessage]) : I.validity.valid && !L.valid && (L.valid = !0));
    }
    const N = {
      value: u,
      state: L,
      error: w ?? (Array.isArray(m) ? m[0] : m ?? ""),
      errors: E,
      initialValue: v.initialValue
    };
    $(N), i(N);
  }), r = A((u) => {
    c.clear();
    const P = a();
    P && u !== "" && b ? (V.current += 1, c.start(b, () => {
      g(u);
    })) : g(u, !P);
  }), p = s.useCallback((u, P = {}) => Se(o(P), n.valid === !1 && !n.disabled && !u ? { "aria-invalid": !0 } : De), [
    o,
    n.disabled,
    n.valid
  ]);
  return s.useMemo(() => ({
    getValidationProps: p,
    inputRef: C,
    registerInput: j,
    commit: g,
    change: r
  }), [
    p,
    j,
    g,
    r
  ]);
}
function qe(t) {
  const { commit: e, invalid: i, markedDirtyRef: R, name: v, setRegisteredFieldName: b, setRegisteredFieldId: y, setValidityData: F, validityData: n } = t, { formRef: a } = Q(), l = s.useRef(null), d = s.useRef(null), o = s.useRef(null), c = A(() => {
    const r = d.current;
    if (r)
      return r.getValue ? r.getValue() : r.value;
  });
  function C(r) {
    return r.value === void 0 ? c() : r.value;
  }
  const f = A(() => {
    const r = d.current;
    if (R.current = !0, !r) {
      e(n.value);
      return;
    }
    e(C(r));
  });
  function V() {
    const r = d.current;
    !r || !r.id || a.current.fields.set(r.id, {
      getValue: c,
      name: v ?? r.name,
      controlRef: r.controlRef ?? o,
      validityData: ie(n, i),
      validate: f
    });
  }
  function j(r = d.current?.id) {
    r && a.current.fields.delete(r);
  }
  function g() {
    const r = d.current;
    if (!r) return;
    const p = C(r);
    n.initialValue === null && p !== null && F((u) => ({
      ...u,
      initialValue: p
    }));
  }
  return T(() => {
    const r = d.current;
    !r || !r.id || (b(v ? void 0 : r.name), a.current.fields.set(r.id, {
      getValue: c,
      name: v ?? r.name,
      controlRef: r.controlRef ?? o,
      validityData: ie(n, i),
      validate: f
    }));
  }, [
    a,
    c,
    i,
    v,
    b,
    f,
    n
  ]), T(() => {
    const r = a.current.fields;
    return () => {
      const p = d.current?.id;
      p && r.delete(p);
    };
  }, [a]), [f, A((r, p) => {
    if (!p) {
      l.current === r && (l.current = null, j(), d.current = null, b(void 0), y(void 0));
      return;
    }
    const u = d.current?.id;
    l.current = r, d.current = p, v || b(p.name), y(p.id), u && u !== p.id && j(u), g(), V();
  })];
}
var He = /* @__PURE__ */ s.forwardRef(function(e, i) {
  const { errors: R, validationMode: v, submitAttemptedRef: b } = Q(), { render: y, className: F, validate: n, validationDebounceTime: a = 0, validationMode: l = v, name: d, disabled: o = !1, invalid: c, dirty: C, touched: f, actionsRef: V, style: j, ...g } = e, r = ne(!0)?.disabled, p = A(n || (() => null)), u = r || o, [P, I] = s.useState(!1), [q, $] = s.useState(!1), [k, m] = s.useState(!1), [E, L] = s.useState(!1), w = C ?? q, O = f ?? P, N = s.useRef(w), M = s.useRef(void 0), [S, h] = s.useState(), x = d ?? S;
  T(() => {
    C !== void 0 && (N.current = C);
  }, [C]);
  const B = s.useCallback(() => M.current, []), pe = s.useCallback((K) => {
    M.current = K;
  }, []), oe = A((K) => {
    C === void 0 && (K && (N.current = !0), $(K));
  }), le = A((K) => {
    f === void 0 && I(K);
  }), Z = A(() => l === "onChange" || l === "onSubmit" && b.current), ee = x && Object.hasOwn(R, x) ? R[x] : null, Re = !!(Array.isArray(ee) ? ee.length : ee), H = c === !0 || Re, [J, te] = s.useState({
    state: se,
    error: "",
    errors: [],
    value: null,
    initialValue: null
  }), de = u ? null : !H && J.state.valid, z = s.useMemo(() => ({
    disabled: u,
    touched: O,
    dirty: w,
    valid: de,
    filled: k,
    focused: E
  }), [
    u,
    O,
    w,
    de,
    k,
    E
  ]), re = We({
    setValidityData: te,
    validate: p,
    validityData: J,
    validationDebounceTime: a,
    invalid: H,
    markedDirtyRef: N,
    state: z,
    shouldValidateOnChange: Z,
    getRegisteredFieldId: B
  }), [ue, ce] = qe({
    commit: re.commit,
    invalid: H,
    markedDirtyRef: N,
    name: d,
    setRegisteredFieldName: h,
    setRegisteredFieldId: pe,
    setValidityData: te,
    validityData: J
  });
  s.useImperativeHandle(V, () => ({ validate: ue }), [ue]);
  const Fe = s.useMemo(() => ({
    invalid: H,
    name: x,
    validityData: J,
    setValidityData: te,
    disabled: u,
    touched: O,
    setTouched: le,
    dirty: w,
    setDirty: oe,
    filled: k,
    setFilled: m,
    focused: E,
    setFocused: L,
    validate: p,
    validationMode: l,
    validationDebounceTime: a,
    shouldValidateOnChange: Z,
    state: z,
    markedDirtyRef: N,
    registerFieldControl: ce,
    validation: re
  }), [
    H,
    x,
    J,
    u,
    O,
    le,
    w,
    oe,
    k,
    m,
    E,
    L,
    p,
    l,
    a,
    Z,
    z,
    ce,
    re
  ]), Ce = U("div", e, {
    ref: i,
    state: z,
    props: g,
    stateAttributesMapping: X
  });
  return /* @__PURE__ */ (0, D.jsx)(Oe.Provider, {
    value: Fe,
    children: Ce
  });
}), Je = /* @__PURE__ */ s.forwardRef(function(e, i) {
  return /* @__PURE__ */ (0, D.jsx)(Be, { children: /* @__PURE__ */ (0, D.jsx)(He, {
    ...e,
    ref: i
  }) });
}), Ye = /* @__PURE__ */ s.forwardRef(function(e, i) {
  const { render: R, className: v, style: b, id: y, nativeLabel: F = !0, ...n } = e, a = ae(!1), l = ve(), { labelId: d } = W(), o = {
    ...a.state,
    disabled: a.disabled || l.disabled
  }, c = s.useRef(null), C = _e({
    id: d ?? y,
    native: F
  });
  return U("label", e, {
    ref: [i, c],
    state: o,
    props: [C, n],
    stateAttributesMapping: X
  });
}), ze = {
  ...X,
  ...Pe
}, Ge = /* @__PURE__ */ s.forwardRef(function(e, i) {
  const { render: R, id: v, className: b, match: y, style: F, ...n } = e, a = Y(v), { validityData: l, state: d, name: o } = ae(!1), { setMessageIds: c } = W(), { errors: C } = Q(), f = o && Object.hasOwn(C, o) ? C[o] : null, V = !!(Array.isArray(f) ? f.length : f), j = typeof y == "string";
  let g = !1;
  y === !0 ? g = !0 : d.disabled ? g = !1 : j ? g = !!l.state[y] : g = V || l.state.valid === !1;
  const { mounted: r, transitionStatus: p, setMounted: u } = Le(g);
  T(() => {
    if (!(!g || !a))
      return c((N) => N.concat(a)), () => {
        c((N) => N.filter((M) => M !== a));
      };
  }, [
    g,
    a,
    c
  ]);
  const P = s.useRef(null), [I, q] = s.useState(null), [$, k] = s.useState(null);
  let m = l.error;
  !j && V ? m = f : l.errors.length > 1 && (m = l.errors);
  let E = m ?? "";
  Array.isArray(m) && (E = m.length > 1 ? /* @__PURE__ */ (0, D.jsx)("ul", { children: m.map((N) => /* @__PURE__ */ (0, D.jsx)("li", { children: N }, N)) }) : m[0] ?? "");
  const L = Array.isArray(m) ? JSON.stringify(m) : m;
  g && L !== $ && (k(L), q(E)), we({
    open: g,
    ref: P,
    onComplete() {
      g || u(!1);
    }
  });
  const w = {
    ...d,
    transitionStatus: p
  }, O = U("div", e, {
    ref: [i, P],
    state: w,
    props: [{
      id: a,
      children: g ? E : I
    }, n],
    stateAttributesMapping: ze,
    enabled: r
  });
  return r ? O : null;
}), Qe = /* @__PURE__ */ s.forwardRef(function(e, i) {
  const { render: R, id: v, className: b, style: y, ...F } = e, n = Y(v), a = ae(!1), l = ve(), { setMessageIds: d } = W(), o = {
    ...a.state,
    disabled: a.disabled || l.disabled
  };
  return T(() => {
    if (n)
      return d((c) => c.concat(n)), () => {
        d((c) => c.filter((C) => C !== n));
      };
  }, [n, d]), U("p", e, {
    ref: i,
    state: o,
    props: [{ id: n }, F],
    stateAttributesMapping: X
  });
});
var Xe = /* @__PURE__ */ s.forwardRef(function(e, i) {
  const { render: R, className: v, style: b, disabled: y = !1, ...F } = e, [n, a] = s.useState(void 0), l = ne(!0)?.disabled || y, d = U("fieldset", e, {
    ref: i,
    state: { disabled: l },
    props: [{
      "aria-labelledby": n,
      disabled: l
    }, F]
  }), o = s.useMemo(() => ({
    legendId: n,
    setLegendId: a,
    disabled: l
  }), [
    n,
    a,
    l
  ]);
  return /* @__PURE__ */ (0, D.jsx)(ge.Provider, {
    value: o,
    children: d
  });
}), Ze = /* @__PURE__ */ s.forwardRef(function(e, i) {
  const { render: R, className: v, style: b, id: y, ...F } = e, { disabled: n, setLegendId: a } = ne(), l = Y(y);
  return T(() => (a(l), () => {
    a(void 0);
  }), [a, l]), U("div", e, {
    state: { disabled: n ?? !1 },
    ref: i,
    props: [{ id: l }, F]
  });
});
function et({ className: t, ...e }) {
  return /* @__PURE__ */ (0, D.jsx)(Je, {
    "data-slot": "field-root",
    className: _("flex w-full flex-col gap-1.5", t),
    ...e
  });
}
function tt({ className: t, ...e }) {
  return /* @__PURE__ */ (0, D.jsx)(Ye, {
    "data-slot": "field-label",
    className: _("text-sm font-medium leading-5 text-secondary-foreground", "data-[disabled]:opacity-50", t),
    ...e
  });
}
function rt({ className: t, ...e }) {
  return /* @__PURE__ */ (0, D.jsx)(ke, {
    "data-slot": "field-control",
    className: _(t),
    ...e
  });
}
function it({ className: t, ...e }) {
  return /* @__PURE__ */ (0, D.jsx)(Qe, {
    "data-slot": "field-description",
    className: _("text-muted-foreground text-sm leading-5", t),
    ...e
  });
}
function st({ className: t, ...e }) {
  return /* @__PURE__ */ (0, D.jsx)(Ge, {
    "data-slot": "field-error",
    className: _("text-destructive text-sm font-normal", t),
    ...e
  });
}
function be({ className: t, ...e }) {
  return /* @__PURE__ */ (0, D.jsx)(Xe, {
    "data-slot": "fieldset-root",
    className: _("flex flex-col gap-6 border-0 p-0 m-0", "has-[>[data-slot=checkbox-group]]:gap-3", "has-[>[data-slot=radio-group]]:gap-3", t),
    ...e
  });
}
function ye({ className: t, ...e }) {
  return /* @__PURE__ */ (0, D.jsx)(Ze, {
    "data-slot": "fieldset-legend",
    className: _("mb-3 text-base font-medium leading-6", t),
    ...e
  });
}
et.displayName = "FieldRoot";
tt.displayName = "FieldLabel";
rt.displayName = "FieldControl";
it.displayName = "FieldDescription";
st.displayName = "FieldError";
be.displayName = "FieldsetRoot";
ye.displayName = "FieldsetLegend";
var at = s.forwardRef(({ legend: t, description: e, children: i, className: R, disabled: v, ...b }, y) => {
  const F = s.useId(), n = e ? [b["aria-describedby"], F].filter(Boolean).join(" ") : b["aria-describedby"];
  return /* @__PURE__ */ (0, D.jsxs)(be, {
    ref: y,
    "data-slot": "fieldset",
    className: R,
    disabled: v,
    ...b,
    "aria-describedby": n || void 0,
    children: [
      t && /* @__PURE__ */ (0, D.jsx)(ye, { children: t }),
      e && /* @__PURE__ */ (0, D.jsx)("p", {
        id: F,
        className: "text-muted-foreground -mt-2 mb-4 text-sm",
        children: e
      }),
      i
    ]
  });
});
at.displayName = "Fieldset";
export {
  at as t
};

//# sourceMappingURL=Fieldset.js.map