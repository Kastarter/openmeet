import { a as Oe } from "./rolldown-runtime.js";
import { i as qe, t as De } from "./vendor/react.js";
import { l as re } from "./floating-ui.utils.dom.js";
import { t as ne } from "./useIsoLayoutEffect.js";
import { a as ae, c as se, d as Ge, i as je, s as He, t as de, u as Le } from "./useRenderElement.js";
import { t as Ue } from "./useButton.js";
import { n as We, t as $e } from "./visuallyHidden.js";
import { t as Je } from "./useControlled.js";
import { t as Xe, v as Ye } from "./createBaseUIEventDetails.js";
import { t as oe } from "./useBaseUiId.js";
import { a as ze, i as Qe, t as Ze } from "./useOpenChangeComplete.js";
import { i as Ae, r as et, s as tt, t as rt, u as ue } from "./FormContext.js";
import { t as nt } from "./useValueChanged.js";
import { t as at } from "./FieldItemContext.js";
import { t as ot } from "./useAriaLabelledBy.js";
var a = /* @__PURE__ */ Oe(qe(), 1);
function it(t) {
  if (!t) return null;
  for (const o of t.elements) {
    const h = o.tagName;
    if (h === "BUTTON" || h === "INPUT") {
      const b = o;
      if (b.type === "submit") return b;
    }
  }
  return null;
}
var ie = /* @__PURE__ */ (function(t) {
  return t.checked = "data-checked", t.unchecked = "data-unchecked", t.indeterminate = "data-indeterminate", t.disabled = "data-disabled", t.readonly = "data-readonly", t.required = "data-required", t.valid = "data-valid", t.invalid = "data-invalid", t.touched = "data-touched", t.dirty = "data-dirty", t.filled = "data-filled", t.focused = "data-focused", t;
})({});
function le(t) {
  return a.useMemo(() => ({
    checked(o) {
      return t.indeterminate ? {} : o ? { [ie.checked]: "" } : { [ie.unchecked]: "" };
    },
    ...ue
  }), [t.indeterminate]);
}
var st = /* @__PURE__ */ a.createContext(void 0);
function dt(t = !0) {
  const o = a.useContext(st);
  if (o === void 0 && !t) throw new Error(se(3));
  return o;
}
var ce = /* @__PURE__ */ a.createContext(void 0);
function ut() {
  const t = a.useContext(ce);
  if (t === void 0) throw new Error(se(14));
  return t;
}
var U = De(), lt = "data-parent", Mt = /* @__PURE__ */ a.forwardRef(function(o, h) {
  const { checked: b, className: fe, defaultChecked: W = !1, "aria-labelledby": N, disabled: _ = !1, form: l, id: g, indeterminate: E = !1, inputRef: w, name: S, onCheckedChange: B, parent: d = !1, readOnly: c = !1, render: $, required: C = !1, uncheckedValue: J, value: V, nativeButton: T = !1, style: ct, ...pe } = o, { clearErrors: me } = rt(), { disabled: ve, name: he, setDirty: ge, setFilled: F, setFocused: X, setTouched: Ce, state: Y, validationMode: ye, validityData: ke, validation: Pe } = tt(), xe = at(), { labelId: be, controlId: Ee, registerControlId: y, getDescriptionProps: z } = et(), r = dt(), I = r?.parent, R = I && r.allValues, i = ve || xe.disabled || r?.disabled || _, k = he ?? S, n = V ?? k, Q = oe(), Ie = oe();
  let f = Ee;
  R ? f = d ? Ie : `${I.id}-${n}` : g && (f = g);
  let O = {};
  R && (d ? O = r.parent.getParentProps() : n && (O = r.parent.getChildProps(n)));
  const { checked: Z = b, indeterminate: Re = E, onCheckedChange: Me, ...Se } = O, P = r?.value, A = r?.setValue, ee = r?.defaultValue, q = a.useRef(null), K = Ge(() => /* @__PURE__ */ Symbol("checkbox-control")), D = a.useRef(!1), { getButtonProps: Be, buttonRef: Ve } = Ue({
    disabled: i,
    native: T
  }), x = r?.validation ?? Pe, [s, Te] = Je({
    controlled: n && P && !d ? P.includes(n) : Z,
    default: n && ee && !d ? ee.includes(n) : W,
    name: "Checkbox",
    state: "checked"
  }), G = R ? !!Z : s, M = R && Re || E;
  ne(() => {
    y !== ae && (D.current = !0, y(K.current, f));
  }, [
    f,
    y,
    K
  ]), a.useEffect(() => {
    const e = K.current;
    return () => {
      !D.current || y === ae || (D.current = !1, y(e, void 0));
    };
  }, [y, K]), Ae(q, Q, s, void 0, !r && !i, S);
  const p = a.useRef(null), Ke = He(w, p, x.inputRef, x.registerInput), Ne = ot(N, be, p, !T, f ?? void 0);
  ne(() => {
    p.current && (p.current.indeterminate = M, s && F(!0));
  }, [
    s,
    M,
    F
  ]), nt(s, () => {
    r || (me(k), F(s), ge(s !== ke.initialValue), x.change(s));
  });
  const _e = Le({
    checked: s,
    disabled: i,
    form: l,
    name: d ? void 0 : k,
    id: T ? void 0 : f ?? void 0,
    required: C,
    ref: Ke,
    style: k ? We : $e,
    tabIndex: -1,
    type: "checkbox",
    "aria-hidden": !0,
    onChange(e) {
      if (e.nativeEvent.defaultPrevented) return;
      if (c) {
        e.preventDefault();
        return;
      }
      const u = e.currentTarget.checked, m = Xe(Ye, e.nativeEvent);
      B?.(u, m), !m.isCanceled && (Me?.(u, m), !m.isCanceled && (Te(u), n && P && A && !d && !R && A(u ? [...P, n] : P.filter((v) => v !== n), m)));
    },
    onFocus() {
      q.current?.focus();
    }
  }, V !== void 0 ? { value: (r ? s && V : V) || "" } : je, z, (e) => x.getValidationProps(i, e));
  a.useEffect(() => {
    if (!I || !n) return;
    const e = I.disabledStatesRef.current;
    return e.set(n, i), () => {
      e.delete(n);
    };
  }, [
    I,
    i,
    n
  ]);
  const j = a.useMemo(() => ({
    ...Y,
    checked: G,
    disabled: i,
    readOnly: c,
    required: C,
    indeterminate: M
  }), [
    Y,
    G,
    i,
    c,
    C,
    M
  ]), we = le(j), Fe = de("span", o, {
    state: j,
    ref: [
      Ve,
      q,
      h,
      r?.registerControlRef
    ],
    props: [
      {
        id: T ? f ?? void 0 : Q,
        role: "checkbox",
        "aria-checked": M ? "mixed" : G,
        "aria-readonly": c || void 0,
        "aria-required": C || void 0,
        "aria-labelledby": Ne,
        [lt]: d ? "" : void 0,
        onFocus() {
          i || X(!0);
        },
        onBlur() {
          const e = p.current;
          e && (Ce(!0), X(!1), ye === "onBlur" && x.commit(r ? P : e.checked));
        },
        onKeyDown(e) {
          if (e.key !== "Enter" || (e.preventBaseUIHandler(), e.defaultPrevented)) return;
          const u = p.current?.form ?? null, m = e.currentTarget, v = e.nativeEvent, te = e.preventDefault, H = v.preventDefault;
          let L = !1;
          e.preventDefault = () => {
            L = !0, te.call(e);
          }, v.preventDefault = () => {
            L = !0, H.call(v);
          }, H.call(v), re(m).queueMicrotask(() => {
            e.preventDefault = te, v.preventDefault = H, L || it(u)?.click();
          });
        },
        onClick(e) {
          if (c || i) return;
          e.preventDefault();
          const u = p.current;
          u && u.dispatchEvent(new (re(u)).PointerEvent("click", {
            bubbles: !0,
            shiftKey: e.shiftKey,
            ctrlKey: e.ctrlKey,
            altKey: e.altKey,
            metaKey: e.metaKey
          }));
        }
      },
      pe,
      Se,
      Be,
      z,
      (e) => x.getValidationProps(i, e)
    ],
    stateAttributesMapping: we
  });
  return /* @__PURE__ */ (0, U.jsxs)(ce.Provider, {
    value: j,
    children: [
      Fe,
      !s && !r && k && !d && J !== void 0 && /* @__PURE__ */ (0, U.jsx)("input", {
        type: "hidden",
        form: l,
        name: k,
        value: J,
        disabled: i
      }),
      /* @__PURE__ */ (0, U.jsx)("input", {
        ..._e,
        suppressHydrationWarning: !0
      })
    ]
  });
}), St = /* @__PURE__ */ a.forwardRef(function(o, h) {
  const { render: b, className: fe, style: W, keepMounted: N = !1, ..._ } = o, l = ut(), g = l.checked || l.indeterminate, { mounted: E, transitionStatus: w, setMounted: S } = ze(g), B = a.useRef(null), d = {
    ...l,
    transitionStatus: w
  };
  Ze({
    open: g,
    ref: B,
    onComplete() {
      g || S(!1);
    }
  });
  const c = {
    ...le(l),
    ...Qe,
    ...ue
  }, $ = N || E, C = de("span", o, {
    ref: [h, B],
    state: d,
    stateAttributesMapping: c,
    props: _
  });
  return $ ? C : null;
});
export {
  Mt as n,
  St as t
};

//# sourceMappingURL=CheckboxIndicator.js.map