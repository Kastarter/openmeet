import { l as te } from "./floating-ui.utils.dom.js";
import { t as ne } from "./useIsoLayoutEffect.js";
import { a as re, c as se, d as De, i as Ge, s as qe, t as de, u as He } from "./useRenderElement.js";
import { t as Le } from "./useButton.js";
import { n as Ue, t as We } from "./visuallyHidden.js";
import { t as $e } from "./useControlled.js";
import { t as je, v as _e } from "./createBaseUIEventDetails.js";
import { t as ae } from "./useBaseUiId.js";
import { a as Je, i as Xe, t as Ye } from "./useOpenChangeComplete.js";
import { i as ze, r as Qe, s as Ze, t as Ae, u as ue } from "./FormContext.js";
import { t as et } from "./useValueChanged.js";
import { t as tt } from "./FieldItemContext.js";
import { t as nt } from "./useAriaLabelledBy.js";
import * as a from "react";
import { jsx as oe, jsxs as rt } from "react/jsx-runtime";
function at(t) {
  if (!t) return null;
  for (const o of t.elements) {
    const h = o.tagName;
    if (h === "BUTTON" || h === "INPUT") {
      const x = o;
      if (x.type === "submit") return x;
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
var ot = /* @__PURE__ */ a.createContext(void 0);
function it(t = !0) {
  const o = a.useContext(ot);
  if (o === void 0 && !t) throw new Error(se(3));
  return o;
}
var ce = /* @__PURE__ */ a.createContext(void 0);
function st() {
  const t = a.useContext(ce);
  if (t === void 0) throw new Error(se(14));
  return t;
}
var dt = "data-parent", Et = /* @__PURE__ */ a.forwardRef(function(o, h) {
  const { checked: x, className: fe, defaultChecked: $ = !1, "aria-labelledby": N, disabled: w = !1, form: l, id: g, indeterminate: E = !1, inputRef: F, name: M, onCheckedChange: S, parent: d = !1, readOnly: c = !1, render: j, required: C = !1, uncheckedValue: _, value: V, nativeButton: T = !1, style: ut, ...pe } = o, { clearErrors: me } = Ae(), { disabled: ve, name: he, setDirty: ge, setFilled: O, setFocused: J, setTouched: Ce, state: X, validationMode: ye, validityData: ke, validation: Pe } = Ze(), be = tt(), { labelId: xe, controlId: Ee, registerControlId: y, getDescriptionProps: Y } = Qe(), n = it(), I = n?.parent, R = I && n.allValues, i = ve || be.disabled || n?.disabled || w, k = he ?? M, r = V ?? k, z = ae(), Ie = ae();
  let f = Ee;
  R ? f = d ? Ie : `${I.id}-${r}` : g && (f = g);
  let D = {};
  R && (d ? D = n.parent.getParentProps() : r && (D = n.parent.getChildProps(r)));
  const { checked: Q = x, indeterminate: Re = E, onCheckedChange: Be, ...Me } = D, P = n?.value, Z = n?.setValue, A = n?.defaultValue, G = a.useRef(null), K = De(() => /* @__PURE__ */ Symbol("checkbox-control")), q = a.useRef(!1), { getButtonProps: Se, buttonRef: Ve } = Le({
    disabled: i,
    native: T
  }), b = n?.validation ?? Pe, [s, Te] = $e({
    controlled: r && P && !d ? P.includes(r) : Q,
    default: r && A && !d ? A.includes(r) : $,
    name: "Checkbox",
    state: "checked"
  }), H = R ? !!Q : s, B = R && Re || E;
  ne(() => {
    y !== re && (q.current = !0, y(K.current, f));
  }, [
    f,
    y,
    K
  ]), a.useEffect(() => {
    const e = K.current;
    return () => {
      !q.current || y === re || (q.current = !1, y(e, void 0));
    };
  }, [y, K]), ze(G, z, s, void 0, !n && !i, M);
  const p = a.useRef(null), Ke = qe(F, p, b.inputRef, b.registerInput), Ne = nt(N, xe, p, !T, f ?? void 0);
  ne(() => {
    p.current && (p.current.indeterminate = B, s && O(!0));
  }, [
    s,
    B,
    O
  ]), et(s, () => {
    n || (me(k), O(s), ge(s !== ke.initialValue), b.change(s));
  });
  const we = He({
    checked: s,
    disabled: i,
    form: l,
    name: d ? void 0 : k,
    id: T ? void 0 : f ?? void 0,
    required: C,
    ref: Ke,
    style: k ? Ue : We,
    tabIndex: -1,
    type: "checkbox",
    "aria-hidden": !0,
    onChange(e) {
      if (e.nativeEvent.defaultPrevented) return;
      if (c) {
        e.preventDefault();
        return;
      }
      const u = e.currentTarget.checked, m = je(_e, e.nativeEvent);
      S?.(u, m), !m.isCanceled && (Be?.(u, m), !m.isCanceled && (Te(u), r && P && Z && !d && !R && Z(u ? [...P, r] : P.filter((v) => v !== r), m)));
    },
    onFocus() {
      G.current?.focus();
    }
  }, V !== void 0 ? { value: (n ? s && V : V) || "" } : Ge, Y, (e) => b.getValidationProps(i, e));
  a.useEffect(() => {
    if (!I || !r) return;
    const e = I.disabledStatesRef.current;
    return e.set(r, i), () => {
      e.delete(r);
    };
  }, [
    I,
    i,
    r
  ]);
  const L = a.useMemo(() => ({
    ...X,
    checked: H,
    disabled: i,
    readOnly: c,
    required: C,
    indeterminate: B
  }), [
    X,
    H,
    i,
    c,
    C,
    B
  ]), Fe = le(L), Oe = de("span", o, {
    state: L,
    ref: [
      Ve,
      G,
      h,
      n?.registerControlRef
    ],
    props: [
      {
        id: T ? f ?? void 0 : z,
        role: "checkbox",
        "aria-checked": B ? "mixed" : H,
        "aria-readonly": c || void 0,
        "aria-required": C || void 0,
        "aria-labelledby": Ne,
        [dt]: d ? "" : void 0,
        onFocus() {
          i || J(!0);
        },
        onBlur() {
          const e = p.current;
          e && (Ce(!0), J(!1), ye === "onBlur" && b.commit(n ? P : e.checked));
        },
        onKeyDown(e) {
          if (e.key !== "Enter" || (e.preventBaseUIHandler(), e.defaultPrevented)) return;
          const u = p.current?.form ?? null, m = e.currentTarget, v = e.nativeEvent, ee = e.preventDefault, U = v.preventDefault;
          let W = !1;
          e.preventDefault = () => {
            W = !0, ee.call(e);
          }, v.preventDefault = () => {
            W = !0, U.call(v);
          }, U.call(v), te(m).queueMicrotask(() => {
            e.preventDefault = ee, v.preventDefault = U, W || at(u)?.click();
          });
        },
        onClick(e) {
          if (c || i) return;
          e.preventDefault();
          const u = p.current;
          u && u.dispatchEvent(new (te(u)).PointerEvent("click", {
            bubbles: !0,
            shiftKey: e.shiftKey,
            ctrlKey: e.ctrlKey,
            altKey: e.altKey,
            metaKey: e.metaKey
          }));
        }
      },
      pe,
      Me,
      Se,
      Y,
      (e) => b.getValidationProps(i, e)
    ],
    stateAttributesMapping: Fe
  });
  return /* @__PURE__ */ rt(ce.Provider, {
    value: L,
    children: [
      Oe,
      !s && !n && k && !d && _ !== void 0 && /* @__PURE__ */ oe("input", {
        type: "hidden",
        form: l,
        name: k,
        value: _,
        disabled: i
      }),
      /* @__PURE__ */ oe("input", {
        ...we,
        suppressHydrationWarning: !0
      })
    ]
  });
}), It = /* @__PURE__ */ a.forwardRef(function(o, h) {
  const { render: x, className: fe, style: $, keepMounted: N = !1, ...w } = o, l = st(), g = l.checked || l.indeterminate, { mounted: E, transitionStatus: F, setMounted: M } = Je(g), S = a.useRef(null), d = {
    ...l,
    transitionStatus: F
  };
  Ye({
    open: g,
    ref: S,
    onComplete() {
      g || M(!1);
    }
  });
  const c = {
    ...le(l),
    ...Xe,
    ...ue
  }, j = N || E, C = de("span", o, {
    ref: [h, S],
    state: d,
    stateAttributesMapping: c,
    props: w
  });
  return j ? C : null;
});
export {
  Et as n,
  It as t
};

//# sourceMappingURL=CheckboxIndicator.js.map