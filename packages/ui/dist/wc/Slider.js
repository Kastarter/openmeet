import { a as Dt } from "./rolldown-runtime.js";
import { i as zt, t as Ot } from "./vendor/react.js";
import { d as Ee, l as at } from "./floating-ui.utils.dom.js";
import { n as ue, t as _e } from "./useIsoLayoutEffect.js";
import { c as _t, s as Ht, t as Be, u as qt } from "./useRenderElement.js";
import { n as pe } from "./utils.js";
import { t as rt } from "./visuallyHidden.js";
import { t as Wt } from "./useControlled.js";
import { t as lt } from "./useValueAsRef.js";
import { t as ke } from "./owner.js";
import { t as Kt } from "./addEventListener.js";
import { n as Ut } from "./useAnimationFrame.js";
import { n as Ye, r as nt, t as ut } from "./shadowDom.js";
import { c as Xt } from "./element.js";
import { d as Yt, h as Gt, n as ct, t as Ge } from "./createBaseUIEventDetails.js";
import { t as Ze } from "./useBaseUiId.js";
import { i as Zt, r as Jt, s as dt, t as Qt, u as er } from "./FormContext.js";
import { t as tr } from "./useLabelableId.js";
import { n as rr, r as ft, t as nr } from "./resolveAriaLabelledBy.js";
import { t as ir } from "./useValueChanged.js";
import { t as ce } from "./clamp.js";
import { n as or } from "./useCompositeListItem.js";
import { t as sr } from "./CompositeList.js";
import { n as mt, t as ar } from "./DirectionContext.js";
import { a as lr, d as pt, f as ht, i as ur, o as bt, r as cr, s as dr, t as fr } from "./composite2.js";
import { t as mr } from "./CSPContext.js";
import { t as pr } from "./FieldTooltip.js";
import { n as hr, t as br } from "./field-props.js";
import { a as gr, c as vr, i as yr, l as xr, n as Rr, o as wr, r as Sr, s as Pr, t as Ir } from "./Field.js";
import { t as Cr } from "./label.js";
import { n as He, t as Je } from "./valueToPercent.js";
import { t as gt } from "./useIsHydrating.js";
var a = /* @__PURE__ */ Dt(zt(), 1), c = Ot(), vt = function(t) {
  const { direction: r = "ltr" } = t, o = a.useMemo(() => ({ direction: r }), [r]);
  return /* @__PURE__ */ (0, c.jsx)(ar.Provider, {
    value: o,
    children: t.children
  });
};
function yt(e, t) {
  return e - t;
}
function Nr(e, t, r) {
  const o = e.slice();
  return o[t] = r, o.sort(yt);
}
function xt(e, t, r, o, s, u) {
  let l = e;
  return l = ce(l, r, o), s && (l = Nr(u, t, ce(l, u[t - 1] ?? -1 / 0, u[t + 1] ?? 1 / 0))), l;
}
function Rt(e, t, r) {
  if (!Array.isArray(e)) return !0;
  const o = e.reduce((s, u, l, d) => (l === d.length - 1 || s.push(Math.abs(u - d[l + 1])), s), []);
  return Math.min(...o) >= t * r;
}
var $e = {
  activeThumbIndex: () => null,
  max: () => null,
  min: () => null,
  minStepsBetweenValues: () => null,
  step: () => null,
  values: () => null,
  ...er
}, wt = /* @__PURE__ */ a.createContext(void 0);
function qe() {
  const e = a.useContext(wt);
  if (e === void 0) throw new Error(_t(62));
  return e;
}
function Mr(e) {
  return "key" in e ? Gt : Yt;
}
function Tr(e, t) {
  return typeof e == "number" && typeof t == "number" ? e === t : Array.isArray(e) && Array.isArray(t) ? ft(e, t) : !1;
}
var St = /* @__PURE__ */ a.forwardRef(function(t, r) {
  const { "aria-labelledby": o, className: s, defaultValue: u, disabled: l = !1, id: d, format: p, largeStep: h = 10, locale: g, render: P, max: i = 100, min: m = 0, minStepsBetweenValues: v = 0, form: b, name: y, onValueChange: M, onValueCommitted: D, orientation: z = "horizontal", step: Q = 1, thumbCollisionBehavior: C = "push", thumbAlignment: I = "center", value: ie, style: G, ...de } = t, q = Ze(d), W = nr(q), A = ue(M), F = ue(D), { clearErrors: U } = Qt(), { state: T, disabled: X, name: j, setTouched: w, setDirty: L, validityData: B, validation: ee } = dt(), { labelId: Te } = Jt(), [he, oe] = a.useState(), ge = o ?? rr(Te, he), Z = X || l, ve = j ?? y, [O, Ie] = Wt({
    controlled: ie,
    default: u ?? m,
    name: "Slider"
  }), se = a.useRef(null), ye = a.useRef(null), K = a.useRef([]), _ = a.useRef(null), Ce = a.useRef(null), te = a.useRef(-1), re = a.useRef(null), n = a.useRef("none"), f = lt(p), [x, N] = a.useState(-1), [H, E] = a.useState(-1), [Y, fe] = a.useState(!1), [ae, Ve] = a.useState(() => /* @__PURE__ */ new Map()), [Re, Ne] = a.useState([void 0, void 0]), we = ue((S) => {
    N(S), S !== -1 && E(S);
  });
  Zt(ee.inputRef, q, O, void 0, !Z, y), ir(O, () => {
    U(ve), ee.change(O);
    const S = B.initialValue;
    let me;
    Array.isArray(O) && Array.isArray(S) ? me = !ft(O, S) : me = O !== S, L(me);
  });
  const V = ue((S) => {
    S && (ye.current = S);
  }), Se = Array.isArray(O), $ = a.useMemo(() => Se ? O.slice().sort(yt) : [ce(O, m, i)], [
    i,
    m,
    Se,
    O
  ]), Pe = ue((S, me) => {
    if (Number.isNaN(S) || Tr(S, O)) return !1;
    const le = me ?? Ge("none", void 0, void 0, { activeThumbIndex: -1 }), ne = le.event, xe = new (ne.constructor ?? Event)(ne.type, ne);
    return Object.defineProperty(xe, "target", {
      writable: !0,
      value: {
        value: S,
        name: ve
      }
    }), le.event = xe, A(S, le), le.isCanceled ? !1 : (n.current = le.reason, Ie(S), !0);
  }), Fe = ue((S, me, le) => {
    const ne = xt(S, me, m, i, Se, $);
    if (Rt(ne, Q, v)) {
      const xe = Mr(le), ze = Pe(ne, Ge(xe, le.nativeEvent, void 0, { activeThumbIndex: me }));
      w(!0), ze && F(ne, ct(xe, le.nativeEvent));
    }
  });
  _e(() => {
    const S = ut(ke(se.current));
    Z && Ye(se.current, S) && S.blur();
  }, [Z]), Z && x !== -1 && we(-1);
  const je = a.useMemo(() => ({
    ...T,
    activeThumbIndex: x,
    disabled: Z,
    dragging: Y,
    orientation: z,
    max: i,
    min: m,
    minStepsBetweenValues: v,
    step: Q,
    values: $
  }), [
    T,
    x,
    Z,
    Y,
    i,
    m,
    v,
    z,
    Q,
    $
  ]), De = a.useMemo(() => ({
    active: x,
    controlRef: ye,
    disabled: Z,
    dragging: Y,
    validation: ee,
    formatOptionsRef: f,
    handleInputChange: Fe,
    indicatorPosition: Re,
    inset: I !== "center",
    labelId: ge,
    rootLabelId: W,
    largeStep: h,
    lastUsedThumbIndex: H,
    lastChangeReasonRef: n,
    form: b,
    locale: g,
    max: i,
    min: m,
    minStepsBetweenValues: v,
    name: ve,
    onValueCommitted: F,
    orientation: z,
    pressedInputRef: _,
    pressedThumbCenterOffsetRef: Ce,
    pressedThumbIndexRef: te,
    pressedValuesRef: re,
    registerFieldControlRef: V,
    renderBeforeHydration: I === "edge",
    setActive: we,
    setDragging: fe,
    setIndicatorPosition: Ne,
    setLabelId: oe,
    setValue: Pe,
    state: je,
    step: Q,
    thumbCollisionBehavior: C,
    thumbMap: ae,
    thumbRefs: K,
    values: $
  }), [
    x,
    ye,
    ge,
    W,
    Z,
    Y,
    ee,
    f,
    Fe,
    Re,
    h,
    H,
    n,
    b,
    g,
    i,
    m,
    v,
    ve,
    F,
    z,
    _,
    Ce,
    te,
    re,
    V,
    we,
    fe,
    Ne,
    oe,
    Pe,
    je,
    Q,
    C,
    I,
    ae,
    K,
    $
  ]), We = Be("div", t, {
    state: je,
    ref: [r, se],
    props: [
      {
        "aria-labelledby": ge,
        id: q,
        role: "group"
      },
      de,
      (S) => ee.getValidationProps(Z, S)
    ],
    stateAttributesMapping: $e
  });
  return /* @__PURE__ */ (0, c.jsx)(wt.Provider, {
    value: De,
    children: /* @__PURE__ */ (0, c.jsx)(sr, {
      elementsRef: K,
      onMapChange: Ve,
      children: We
    })
  });
});
function Pt(e) {
  const t = e.getBoundingClientRect();
  return {
    x: (t.left + t.right) / 2,
    y: (t.top + t.bottom) / 2
  };
}
function Le(e) {
  if (e === 0) return 0;
  if (Math.abs(e) < 1) {
    const r = e.toExponential().split("e-"), o = r[0].split(".")[1];
    return (o ? o.length : 0) + parseInt(r[1], 10);
  }
  const t = e.toString().split(".")[1];
  return t ? t.length : 0;
}
function It(e, t, r) {
  const o = Math.round((e - r) / t) * t + r;
  return Number(o.toFixed(Math.max(Le(t), Le(r))));
}
function it({ values: e, index: t, nextValue: r, min: o, max: s, step: u, minStepsBetweenValues: l, initialValues: d }) {
  if (e.length === 0) return [];
  const p = e.slice(), h = u * l, g = p.length - 1, P = d ?? e;
  p[t] = ce(r, o + t * h, s - (g - t) * h);
  for (let i = t + 1; i <= g; i += 1) {
    const m = p[i - 1] + h, v = s - (g - i) * h, b = P[i] ?? p[i];
    let y = Math.max(p[i], m);
    b < y && (y = Math.max(b, m)), p[i] = ce(y, m, v);
  }
  for (let i = t - 1; i >= 0; i -= 1) {
    const m = p[i + 1] - h, v = o + i * h, b = P[i] ?? p[i];
    let y = Math.min(p[i], m);
    b > y && (y = Math.min(b, m)), p[i] = ce(y, v, m);
  }
  for (let i = 0; i <= g; i += 1) p[i] = Number(p[i].toFixed(12));
  return p;
}
function Vr({ behavior: e, values: t, currentValues: r, initialValues: o, pressedIndex: s, nextValue: u, min: l, max: d, step: p, minStepsBetweenValues: h }) {
  const g = r ?? t, P = o ?? t;
  if (!(g.length > 1)) return {
    value: u,
    thumbIndex: 0,
    didSwap: !1
  };
  const i = p * h;
  switch (e) {
    case "swap": {
      const m = g[s], v = 1e-7, b = g.slice(), y = b[s - 1], M = b[s + 1], D = ce(u, y != null ? y + i : l, M != null ? M - i : d), z = Number(D.toFixed(12));
      b[s] = z;
      const Q = u > m, C = u < m, I = Q && M != null && u >= M - v, ie = C && y != null && u <= y + v;
      if (!I && !ie) return {
        value: b,
        thumbIndex: s,
        didSwap: !1
      };
      const G = I ? s + 1 : s - 1, de = b.map((F, U) => {
        if (U === s) return z;
        const T = P[U];
        return T ?? g[U];
      });
      let q = u;
      I ? q = Math.max(u, b[G]) : q = Math.min(u, b[G]);
      const W = it({
        values: b,
        index: G,
        nextValue: q,
        min: l,
        max: d,
        step: p,
        minStepsBetweenValues: h,
        initialValues: de
      }), A = I ? G - 1 : G + 1;
      if (A >= 0 && A < W.length) {
        const F = W[A - 1], U = W[A + 1];
        let T = F != null ? F + i : l;
        T = Math.max(T, l + A * i);
        let X = U != null ? U - i : d;
        X = Math.min(X, d - (W.length - 1 - A) * i);
        const j = ce(z, T, X);
        W[A] = Number(j.toFixed(12));
      }
      return {
        value: W,
        thumbIndex: G,
        didSwap: !0
      };
    }
    case "push":
      return {
        value: it({
          values: g,
          index: s,
          nextValue: u,
          min: l,
          max: d,
          step: p,
          minStepsBetweenValues: h
        }),
        thumbIndex: s,
        didSwap: !1
      };
    default: {
      const m = g.slice(), v = m[s - 1], b = m[s + 1], y = ce(u, v != null ? v + i : l, b != null ? b - i : d);
      return m[s] = Number(y.toFixed(12)), {
        value: m,
        thumbIndex: s,
        didSwap: !1
      };
    }
  }
}
var Ar = 2;
function Fr(e, t) {
  if (!e) return {
    start: 0,
    end: 0
  };
  function r(u) {
    const l = u != null ? parseFloat(u) : 0;
    return Number.isNaN(l) ? 0 : l;
  }
  const o = t ? "Top" : "InlineStart", s = t ? "Bottom" : "InlineEnd";
  return {
    start: r(e[`border${o}Width`]) + r(e[`padding${o}`]),
    end: r(e[`border${s}Width`]) + r(e[`padding${s}`])
  };
}
function Xe(e, t) {
  if (t.current != null && e.changedTouches) {
    const r = e;
    for (let o = 0; o < r.changedTouches.length; o += 1) {
      const s = r.changedTouches[o];
      if (s.identifier === t.current) return {
        x: s.clientX,
        y: s.clientY
      };
    }
    return null;
  }
  return {
    x: e.clientX,
    y: e.clientY
  };
}
var Ct = /* @__PURE__ */ a.forwardRef(function(t, r) {
  const { render: o, className: s, style: u, ...l } = t, { disabled: d, dragging: p, inset: h, lastChangeReasonRef: g, max: P, min: i, minStepsBetweenValues: m, onValueCommitted: v, orientation: b, pressedInputRef: y, pressedThumbCenterOffsetRef: M, pressedThumbIndexRef: D, pressedValuesRef: z, registerFieldControlRef: Q, renderBeforeHydration: C, setActive: I, setDragging: ie, setValue: G, state: de, step: q, thumbCollisionBehavior: W, thumbRefs: A, values: F } = qe(), U = mt(), T = F.length > 1, X = b === "vertical", j = a.useRef(null), w = a.useRef(null), L = ue((n) => {
    n && w.current == null && (w.current = at(n).getComputedStyle(n));
  }), B = a.useRef(null), ee = a.useRef(0), Te = a.useRef(0), he = a.useRef(null), oe = lt(F);
  function ge(n) {
    D.current !== n && (D.current = n);
    const f = A.current[n];
    if (!f) {
      M.current = null, y.current = null;
      return;
    }
    y.current = f.querySelector('input[type="range"]');
  }
  function Z() {
    D.current = -1, M.current = null, y.current = null;
  }
  function ve(n) {
    return Ee(n) ? A.current.some((f) => !Ee(f) || !Ye(f, n) ? !1 : f.querySelector('input[type="range"]')?.disabled === !0) : !1;
  }
  function O(n) {
    const f = j.current, x = D.current;
    if (!f || !T && (x < 0 || x >= F.length)) return null;
    const { width: N, height: H, bottom: E, left: Y, right: fe } = f.getBoundingClientRect(), ae = Fr(w.current, X), Ve = Te.current, Re = (X ? H : N) - ae.start - ae.end - Ve * 2, Ne = M.current ?? 0, we = n.x - Ne, V = n.y - Ne, Se = ce(((X ? E - V - ae.end : (U === "rtl" ? fe - we : we - Y) - ae.start) - Ve) / Re, 0, 1);
    let $ = (P - i) * Se + i;
    return $ = It($, q, i), $ = ce($, i, P), T ? x < 0 ? null : Vr({
      behavior: W,
      values: F,
      currentValues: oe.current ?? F,
      initialValues: z.current,
      pressedIndex: x,
      nextValue: $,
      min: i,
      max: P,
      step: q,
      minStepsBetweenValues: m
    }) : {
      value: $,
      thumbIndex: x,
      didSwap: !1
    };
  }
  function Ie(n) {
    z.current = T ? F.slice() : null, he.current = null, oe.current = F;
    const f = D.current;
    let x = f;
    if (f > -1 && f < F.length) {
      if (F[f] === P) {
        let N = f;
        for (; N > 0 && F[N - 1] === P; ) N -= 1;
        x = N;
      }
    } else {
      const N = X ? "y" : "x";
      let H;
      x = -1;
      for (let E = 0; E < A.current.length; E += 1) {
        const Y = A.current[E];
        if (Ee(Y) && !Y.querySelector('input[type="range"]')?.disabled) {
          const fe = Pt(Y), ae = Math.abs(n[N] - fe[N]);
          (H === void 0 || ae <= H) && (x = E, H = ae);
        }
      }
    }
    if (x > -1 && x !== f && ge(x), h) {
      const N = A.current[x];
      Ee(N) && (Te.current = N.getBoundingClientRect()[X ? "height" : "width"] / 2);
    }
  }
  function se(n) {
    const f = A.current?.[n]?.querySelector('input[type="range"]');
    f && f.focus({
      preventScroll: !0,
      focusVisible: !1
    });
  }
  function ye(n, f, x) {
    const N = G(n.value, Ge(f, x, void 0, { activeThumbIndex: n.thumbIndex }));
    return N && (he.current = n.value, oe.current = Array.isArray(n.value) ? n.value : [n.value], n.didSwap && ge(n.thumbIndex)), N;
  }
  const K = ue((n) => {
    const f = Xe(n, B);
    if (f == null) return;
    if (ee.current += 1, n.type === "pointermove" && n.buttons === 0) {
      _(n);
      return;
    }
    const x = O(f);
    x != null && Rt(x.value, q, m) && (!p && ee.current > Ar && ie(!0), ye(x, "drag", n) && x.didSwap && se(x.thumbIndex));
  }), _ = ue((n) => {
    if (I(-1), ie(!1), y.current = null, M.current = null, he.current != null) {
      const f = g.current;
      v(he.current, ct(f, n));
    }
    "pointerType" in n && j.current?.hasPointerCapture(n.pointerId) && j.current?.releasePointerCapture(n.pointerId), D.current = -1, B.current = null, z.current = null, he.current = null, te();
  }), Ce = ue((n) => {
    if (d) return;
    if (ve(nt(n))) {
      Z();
      return;
    }
    const f = n.changedTouches[0];
    f != null && (B.current = f.identifier);
    const x = Xe(n, B);
    if (x != null) {
      Ie(x);
      const H = O(x);
      if (H == null) return;
      se(H.thumbIndex), ye(H, "track-press", n) && H.didSwap && se(H.thumbIndex);
    }
    ee.current = 0;
    const N = ke(j.current);
    N.addEventListener("touchmove", K, { passive: !0 }), N.addEventListener("touchend", _, { passive: !0 });
  }), te = ue(() => {
    const n = ke(j.current);
    n.removeEventListener("pointermove", K), n.removeEventListener("pointerup", _), n.removeEventListener("touchmove", K), n.removeEventListener("touchend", _), z.current = null, he.current = null;
  }), re = Ut();
  return a.useEffect(() => {
    const n = j.current;
    if (!n) return () => te();
    const f = Kt(n, "touchstart", Ce, { passive: !0 });
    return () => {
      f(), re.cancel(), te();
    };
  }, [
    te,
    Ce,
    j,
    re
  ]), a.useEffect(() => {
    d && te();
  }, [d, te]), Be("div", t, {
    state: de,
    ref: [
      r,
      Q,
      j,
      L
    ],
    props: [{
      "data-base-ui-slider-control": C ? "" : void 0,
      onPointerDown(n) {
        const f = j.current, x = nt(n.nativeEvent);
        if (!f || d || n.defaultPrevented || !Ee(x) || n.button !== 0) return;
        if (ve(x)) {
          Z();
          return;
        }
        const N = Xe(n, B);
        if (N != null) {
          Ie(N);
          const E = O(N);
          if (E == null) return;
          Ye(A.current[E.thumbIndex], ut(ke(f))) ? n.preventDefault() : re.request(() => {
            se(E.thumbIndex);
          }), ie(!0), M.current == null && ye(E, "track-press", n.nativeEvent) && E.didSwap && se(E.thumbIndex);
        }
        n.nativeEvent.pointerId && f.setPointerCapture(n.nativeEvent.pointerId), ee.current = 0;
        const H = ke(j.current);
        H.addEventListener("pointermove", K, { passive: !0 }), H.addEventListener("pointerup", _, { once: !0 });
      }
    }, l],
    stateAttributesMapping: $e
  });
}), Nt = /* @__PURE__ */ a.forwardRef(function(t, r) {
  const { render: o, className: s, style: u, ...l } = t, { state: d } = qe();
  return Be("div", t, {
    state: d,
    ref: r,
    props: [{ style: { position: "relative" } }, l],
    stateAttributesMapping: $e
  });
}), jr = /* @__PURE__ */ (function(e) {
  return e.index = "data-index", e.dragging = "data-dragging", e.orientation = "data-orientation", e.disabled = "data-disabled", e.valid = "data-valid", e.invalid = "data-invalid", e.touched = "data-touched", e.dirty = "data-dirty", e.focused = "data-focused", e;
})({});
var Er = /* @__PURE__ */ new Set([
  ...bt,
  ht,
  pt
]);
function kr(e, t, r, o) {
  if (!(t < 0))
    return e.length === 2 ? t === 0 ? `${He(e[t], o, r)} start range` : `${He(e[t], o, r)} end range` : r ? He(e[t], o, r) : void 0;
}
function Ae(e, t, r, o, s) {
  const u = r === 1 ? e + t : e - t;
  return ce(Number(u.toFixed(Math.max(Le(e), Le(t), Le(o)))), o, s);
}
var Mt = /* @__PURE__ */ a.forwardRef(function(t, r) {
  const { render: o, children: s, className: u, "aria-describedby": l, "aria-label": d, "aria-labelledby": p, "aria-valuetext": h, disabled: g = !1, getAriaLabel: P, getAriaValueText: i, id: m, index: v, inputRef: b, onBlur: y, onFocus: M, onKeyDown: D, tabIndex: z, style: Q, ...C } = t, { nonce: I } = mr(), ie = Ze(m), { active: G, lastUsedThumbIndex: de, controlRef: q, disabled: W, validation: A, formatOptionsRef: F, handleInputChange: U, inset: T, labelId: X, largeStep: j, locale: w, max: L, min: B, minStepsBetweenValues: ee, form: Te, name: he, orientation: oe, pressedInputRef: ge, pressedThumbCenterOffsetRef: Z, pressedThumbIndexRef: ve, renderBeforeHydration: O, setActive: Ie, setIndicatorPosition: se, state: ye, step: K, values: _ } = qe(), Ce = mt(), te = g || W, re = _.length > 1, n = oe === "vertical", f = Ce === "rtl", { setTouched: x, setFocused: N, validationMode: H } = dt(), E = a.useRef(null), Y = a.useRef(null), fe = a.useRef(!1), ae = Ze(), Ve = tr(), Re = re ? ae : Ve, { ref: Ne, index: we } = or({ metadata: a.useMemo(() => ({ inputId: Re }), [Re]) }), V = re ? v ?? we : 0, Se = V === _.length - 1, $ = _[V], Pe = Je($, B, L), [Fe, je] = a.useState(), De = gt(), We = de >= 0 && de < _.length ? de : -1, S = ue(() => {
    const R = q.current, k = E.current;
    if (!R || !k) return;
    const J = k.getBoundingClientRect(), be = R.getBoundingClientRect(), Oe = n ? "height" : "width", $t = be[Oe] - J[Oe], tt = (J[Oe] / 2 + $t * Pe / 100) / be[Oe] * 100, Ke = Number.isFinite(tt) ? tt : void 0;
    je(Ke), V === 0 ? se((Ue) => [Ke, Ue[1]]) : Se && se((Ue) => [Ue[0], Ke]);
  });
  _e(() => {
    T && queueMicrotask(S);
  }, [S, T]), _e(() => {
    T && S();
  }, [
    S,
    T,
    Pe
  ]), _e(() => {
    if (!T) return;
    const R = q.current, k = E.current;
    if (!R || !k) return;
    const J = at(R).ResizeObserver;
    if (typeof J != "function") return;
    const be = new J(S);
    return be.observe(R), be.observe(k), () => {
      be.disconnect();
    };
  }, [
    q,
    S,
    T
  ]);
  const me = n ? "bottom" : "insetInlineStart", le = n ? "left" : "top";
  let ne;
  re ? G === V ? ne = 2 : We === V && (ne = 1) : G === V && (ne = 1);
  let xe;
  T ? xe = {
    "--position": `${Fe ?? 0}%`,
    visibility: O && De || Fe === void 0 ? "hidden" : void 0,
    position: "absolute",
    [me]: "var(--position)",
    [le]: "50%",
    translate: `${(n || !f ? -1 : 1) * 50}% ${(n ? 1 : -1) * 50}%`,
    zIndex: ne
  } : xe = Number.isFinite(Pe) ? {
    position: "absolute",
    [me]: `${Pe}%`,
    [le]: "50%",
    translate: `${(n || !f ? -1 : 1) * 50}% ${(n ? 1 : -1) * 50}%`,
    zIndex: ne
  } : rt;
  let ze;
  oe === "vertical" && (ze = f ? "vertical-rl" : "vertical-lr");
  const et = typeof P == "function" ? P(V) : d, Lt = qt({
    "aria-label": et,
    "aria-labelledby": p ?? (et == null ? X : void 0),
    "aria-describedby": l,
    "aria-orientation": oe,
    "aria-valuenow": $,
    "aria-valuetext": typeof i == "function" ? i(He($, w, F.current ?? void 0), $, V) : h ?? kr(_, V, F.current ?? void 0, w),
    disabled: te,
    form: Te,
    id: Re,
    max: L,
    min: B,
    name: he,
    onChange(R) {
      U(R.currentTarget.valueAsNumber, V, R);
    },
    onFocus(R) {
      const k = fe.current;
      fe.current = !1, Ie(V), N(!0), k && R.stopPropagation();
    },
    onBlur(R) {
      if (fe.current) {
        R.stopPropagation();
        return;
      }
      E.current && (Ie(-1), x(!0), N(!1), H === "onBlur" && A.commit(xt($, V, B, L, re, _)));
    },
    onKeyDown(R) {
      if (R.defaultPrevented || !Er.has(R.key)) return;
      bt.has(R.key) && R.stopPropagation();
      let k = null;
      const J = It($, K, B);
      switch (R.key) {
        case lr:
          k = Ae(J, R.shiftKey ? j : K, 1, B, L);
          break;
        case ur:
          k = Ae(J, R.shiftKey ? j : K, f ? -1 : 1, B, L);
          break;
        case fr:
          k = Ae(J, R.shiftKey ? j : K, -1, B, L);
          break;
        case cr:
          k = Ae(J, R.shiftKey ? j : K, f ? 1 : -1, B, L);
          break;
        case ht:
          k = Ae(J, j, 1, B, L);
          break;
        case pt:
          k = Ae(J, j, -1, B, L);
          break;
        case "End":
          k = L, re && (k = Number.isFinite(_[V + 1]) ? _[V + 1] - K * ee : L);
          break;
        case dr:
          k = B, re && (k = Number.isFinite(_[V - 1]) ? _[V - 1] + K * ee : B);
          break;
        default:
          break;
      }
      if (k !== null) {
        const be = R.currentTarget;
        Xt(be) || (fe.current = !0, be.blur(), be.focus({
          preventScroll: !0,
          focusVisible: !0
        })), U(k, V, R), R.preventDefault();
      }
    },
    step: K,
    style: {
      ...rt,
      width: "100%",
      height: "100%",
      writingMode: ze
    },
    tabIndex: z ?? void 0,
    type: "range",
    value: $ ?? ""
  }, (R) => A.getValidationProps(te, R), { onKeyDown: D }), Bt = Ht(Y, A.inputRef, b);
  return Be("div", t, {
    state: ye,
    ref: [
      r,
      Ne,
      E
    ],
    props: [{
      [jr.index]: V,
      children: /* @__PURE__ */ (0, c.jsxs)(a.Fragment, { children: [
        s,
        /* @__PURE__ */ (0, c.jsx)("input", {
          ref: Bt,
          ...Lt,
          suppressHydrationWarning: !0
        }),
        T && De && O && Se && /* @__PURE__ */ (0, c.jsx)("script", {
          nonce: I,
          dangerouslySetInnerHTML: { __html: '!function(){const t=document.currentScript?.parentElement;if(!t)return;const e=t.closest("[data-base-ui-slider-control]");if(!e)return;const r=e.querySelector("[data-base-ui-slider-indicator]"),i=e.getBoundingClientRect(),n="vertical"===e.getAttribute("data-orientation")?"height":"width",o=e.querySelectorAll(\'input[type="range"]\'),l=o.length>1,s=o.length-1;let a=null,u=null;for(let t=0;t<o.length;t+=1){const e=o[t],y=parseFloat(e.getAttribute("value")??"");if(Number.isNaN(y))return;const c=e.parentElement;if(!c)return;const p=parseFloat(e.getAttribute("max")??"100"),g=parseFloat(e.getAttribute("min")??"0"),b=c?.getBoundingClientRect(),d=i[n]-b[n],m=100*(y-g)/(p-g),v=(b[n]/2+d*m/100)/i[n]*100;c.style.setProperty("--position",`${v}%`),Number.isFinite(v)&&(c.style.removeProperty("visibility"),r&&(0===t?(a=v,r.style.setProperty("--start-position",`${v}%`),l||r.style.removeProperty("visibility")):t===s&&(u=v-(a??0),r.style.setProperty("--end-position",`${v}%`),r.style.setProperty("--relative-size",`${u}%`),r.style.removeProperty("visibility"))))}}();' },
          suppressHydrationWarning: !0
        })
      ] }),
      id: ie,
      onBlur: y,
      onFocus: M,
      onPointerDown(R) {
        if (!te) {
          if (ve.current = V, E.current != null) {
            const k = oe === "horizontal" ? "x" : "y", J = Pt(E.current);
            Z.current = (oe === "horizontal" ? R.clientX : R.clientY) - J[k];
          }
          Y.current != null && ge.current !== Y.current && (ge.current = Y.current);
        }
      },
      style: xe,
      suppressHydrationWarning: O || void 0
    }, C],
    stateAttributesMapping: $e
  });
});
function Lr(e, t, r, o, s, u) {
  const l = r === void 0 || t && o === void 0 ? "hidden" : void 0, d = e ? "bottom" : "insetInlineStart", p = e ? "height" : "width", h = {
    visibility: s && u ? "hidden" : l,
    position: e ? "absolute" : "relative",
    [e ? "width" : "height"]: "inherit"
  };
  return h["--start-position"] = `${r ?? 0}%`, t ? (h["--relative-size"] = `${(o ?? 0) - (r ?? 0)}%`, h[d] = "var(--start-position)", h[p] = "var(--relative-size)", h) : (h[d] = 0, h[p] = "var(--start-position)", h);
}
function Br(e, t, r, o) {
  const s = e ? "bottom" : "insetInlineStart", u = e ? "height" : "width", l = {
    position: e ? "absolute" : "relative",
    [e ? "width" : "height"]: "inherit"
  };
  if (!t)
    return l[s] = 0, l[u] = `${r}%`, l;
  const d = o - r;
  return l[s] = `${r}%`, l[u] = `${d}%`, l;
}
var Tt = /* @__PURE__ */ a.forwardRef(function(t, r) {
  const { render: o, className: s, style: u, ...l } = t, { indicatorPosition: d, inset: p, max: h, min: g, orientation: P, renderBeforeHydration: i, state: m, values: v } = qe(), b = gt(), y = P === "vertical", M = v.length > 1, D = p ? Lr(y, M, d[0], d[1], i, b) : Br(y, M, Je(v[0], g, h), Je(v[v.length - 1], g, h));
  return Be("div", t, {
    state: m,
    ref: r,
    props: [{
      "data-base-ui-slider-indicator": i ? "" : void 0,
      style: D,
      suppressHydrationWarning: i || void 0
    }, l],
    stateAttributesMapping: $e
  });
});
function ot(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? e : t;
}
function Vt(e, t) {
  const r = ot(e, 0), o = ot(t, r + 100);
  return o > r ? {
    min: r,
    max: o
  } : {
    min: r,
    max: r + 100
  };
}
function $r(e, t, r) {
  return Math.min(r, Math.max(t, Number.isFinite(e) ? e : t));
}
function At(e) {
  return typeof e == "number" ? [e] : e;
}
function Me(e, t, r) {
  return At(e)?.map((o) => $r(o, t, r));
}
function st(e) {
  return At(e)?.length;
}
function Dr(e) {
  return typeof e == "number" && Number.isFinite(e) && e > 0 ? Math.floor(e) : 1;
}
function Ft(e) {
  const t = (0, a.useRef)(null), [r, o] = (0, a.useState)("ltr");
  return (0, a.useEffect)(() => {
    const s = () => {
      if (t.current) {
        const l = getComputedStyle(t.current).direction;
        o(l === "rtl" ? "rtl" : "ltr");
      }
    };
    s();
    const u = new MutationObserver(s);
    if (t.current) {
      const l = t.current.closest("[dir]"), d = t.current.ownerDocument.documentElement;
      l && u.observe(l, {
        attributes: !0,
        attributeFilter: ["dir"]
      }), d !== l && u.observe(d, {
        attributes: !0,
        attributeFilter: ["dir"]
      });
    }
    return () => u.disconnect();
  }, []), {
    ref: t,
    direction: e ?? r
  };
}
var jt = {
  sm: "data-[orientation=horizontal]:h-1.5 data-[orientation=vertical]:w-1.5",
  md: "data-[orientation=horizontal]:h-2 data-[orientation=vertical]:w-2",
  lg: "data-[orientation=horizontal]:h-3 data-[orientation=vertical]:w-3"
}, Et = {
  primary: {
    indicator: "bg-primary",
    track: "bg-muted",
    thumb: "border-primary ring-primary/20"
  },
  info: {
    indicator: "bg-info",
    track: "bg-info/20",
    thumb: "border-info ring-info/20"
  },
  success: {
    indicator: "bg-success",
    track: "bg-success/20",
    thumb: "border-success ring-success/20"
  },
  warning: {
    indicator: "bg-warning",
    track: "bg-warning/20",
    thumb: "border-warning ring-warning/20"
  },
  error: {
    indicator: "bg-destructive",
    track: "bg-destructive/20",
    thumb: "border-destructive ring-destructive/20"
  }
};
function zr(e) {
  return Array.from({ length: e }, (t, r) => `thumb-${r}`);
}
var Or = (0, a.forwardRef)(({ className: e, defaultValue: t, value: r, min: o = 0, max: s = 100, dir: u, size: l = "md", color: d = "primary", ...p }, h) => {
  const { ref: g, direction: P } = Ft(u), i = Et[d], m = (0, a.useMemo)(() => Vt(o, s), [o, s]), v = m.min, b = m.max, y = (0, a.useMemo)(() => Me(r, v, b), [
    r,
    v,
    b
  ]), M = (0, a.useMemo)(() => Me(t, v, b), [
    t,
    v,
    b
  ]), D = (0, a.useMemo)(() => y ?? M ?? [v], [
    y,
    M,
    v
  ]);
  return /* @__PURE__ */ (0, c.jsx)("div", {
    ref: g,
    className: "contents",
    children: /* @__PURE__ */ (0, c.jsx)(vt, {
      direction: P,
      children: /* @__PURE__ */ (0, c.jsx)(St, {
        ref: h,
        className: "data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full",
        "data-slot": "slider",
        "data-color": d,
        "data-size": l,
        defaultValue: M,
        value: y,
        min: v,
        max: b,
        ...p,
        children: /* @__PURE__ */ (0, c.jsxs)(Ct, {
          className: pe("group/slider data-[orientation=vertical]:min-h-40 relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col", e),
          children: [/* @__PURE__ */ (0, c.jsx)(Nt, {
            "data-slot": "slider-track",
            className: pe("rounded-full data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full relative overflow-hidden select-none transition-transform duration-200 ease-out origin-center data-[orientation=horizontal]:group-hover/slider:scale-y-[1.5] data-[orientation=vertical]:group-hover/slider:scale-x-[1.5] motion-reduce:transition-none motion-reduce:group-hover/slider:scale-100", jt[l], i.track),
            children: /* @__PURE__ */ (0, c.jsx)(Tt, {
              "data-slot": "slider-range",
              className: pe("select-none data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full", i.indicator)
            })
          }), zr(D.length).map((z) => /* @__PURE__ */ (0, c.jsx)(Mt, {
            "data-slot": "slider-thumb",
            className: pe("relative size-5 rounded-full border-2 bg-background shadow-sm transition-[color,box-shadow,transform] duration-150 ease-out hover:ring-4 hover:scale-110 focus-visible:ring-4 focus-visible:scale-110 active:scale-105 data-[dragging]:shadow-md data-[dragging]:scale-110 focus-visible:outline-hidden block shrink-0 select-none disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:focus-visible:scale-100 motion-reduce:active:scale-100 motion-reduce:data-[dragging]:scale-100 before:absolute before:-inset-3 before:rounded-full", i.thumb)
          }, z))]
        })
      })
    })
  });
});
Or.displayName = "Slider";
var _r = ({ id: e, value: t, format: r }) => /* @__PURE__ */ (0, c.jsxs)("div", {
  id: e,
  role: "tooltip",
  className: "absolute left-1/2 -translate-x-1/2 bottom-full mb-2 flex flex-col items-center",
  children: [/* @__PURE__ */ (0, c.jsx)("div", {
    className: "bg-foreground px-3 py-1.5 rounded-md",
    children: /* @__PURE__ */ (0, c.jsx)("span", {
      className: "text-xs font-normal text-background whitespace-nowrap",
      children: r ? r(t) : `${t}%`
    })
  }), /* @__PURE__ */ (0, c.jsx)("svg", {
    width: "8",
    height: "4",
    viewBox: "0 0 8 4",
    fill: "none",
    className: "text-foreground",
    "aria-hidden": "true",
    children: /* @__PURE__ */ (0, c.jsx)("path", {
      d: "M4 4L0 0H8L4 4Z",
      fill: "currentColor"
    })
  })]
});
function Hr(e, t) {
  return `${t}:${e}`;
}
var kt = (0, a.forwardRef)(({ className: e, defaultValue: t, value: r, min: o = 0, max: s = 100, size: u = "md", color: l = "primary", thumbCount: d, "aria-label": p, "aria-labelledby": h, "aria-describedby": g, onValueChange: P, ...i }, m) => {
  const v = Dr(d ?? st(r) ?? st(t) ?? 1), b = Et[l];
  return /* @__PURE__ */ (0, c.jsx)(St, {
    ref: m,
    className: "data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full",
    "data-slot": "slider",
    "data-color": l,
    "data-size": u,
    defaultValue: t,
    value: r,
    min: o,
    max: s,
    "aria-label": p,
    "aria-labelledby": h,
    "aria-describedby": g,
    onValueChange: P,
    ...i,
    children: /* @__PURE__ */ (0, c.jsxs)(Ct, {
      className: pe("group/slider data-[orientation=vertical]:min-h-40 relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col", e),
      children: [/* @__PURE__ */ (0, c.jsx)(Nt, {
        "data-slot": "slider-track",
        className: pe("rounded-full data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full relative overflow-hidden select-none", jt[u], b.track),
        children: /* @__PURE__ */ (0, c.jsx)(Tt, {
          "data-slot": "slider-range",
          className: pe("select-none data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full", b.indicator)
        })
      }), Array.from({ length: v }, (y, M) => `thumb-${M}`).map((y) => /* @__PURE__ */ (0, c.jsx)(Mt, {
        "data-slot": "slider-thumb",
        getAriaLabel: p ? () => p : void 0,
        "aria-labelledby": h,
        "aria-describedby": g,
        className: pe("relative size-5 rounded-full border-2 bg-background shadow-sm transition-[color,box-shadow,transform] duration-150 ease-out hover:ring-4 focus-visible:ring-4 focus-visible:scale-110 active:scale-105 data-[dragging]:shadow-md data-[dragging]:scale-110 focus-visible:outline-hidden block shrink-0 select-none disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:focus-visible:scale-100 motion-reduce:active:scale-100 motion-reduce:data-[dragging]:scale-100 before:absolute before:-inset-3 before:rounded-full", b.thumb)
      }, y))]
    })
  });
});
kt.displayName = "SliderBase";
var Qe = (0, a.forwardRef)(({ mode: e = "single", size: t = "md", color: r = "primary", label: o, labelMode: s = "none", valueFormat: u, showMinMax: l, hint: d, min: p = 0, max: h = 100, value: g, defaultValue: P, className: i, onValueChange: m, dir: v, ...b }, y) => {
  const { ref: M, direction: D } = Ft(v), z = (0, a.useId)(), Q = (0, a.useMemo)(() => Vt(p, h), [p, h]), C = Q.min, I = Q.max, ie = (0, a.useMemo)(() => {
    if (g !== void 0) return;
    const w = Me(P, C, I);
    return w !== void 0 ? w : e === "range" ? [C, I] : [C];
  }, [
    P,
    e,
    C,
    I,
    g
  ]), [G, de] = (0, a.useState)(Me(g, C, I) ?? ie ?? (e === "range" ? [C, I] : [C])), q = (0, a.useMemo)(() => Me(g, C, I), [
    g,
    C,
    I
  ]) ?? G, W = (0, a.useMemo)(() => Me(q, C, I) ?? [], [
    q,
    C,
    I
  ]), A = (0, a.useCallback)((w) => {
    const L = Me(w, C, I) ?? [];
    g === void 0 && de(L), m?.(L);
  }, [
    m,
    C,
    I,
    g
  ]), F = (0, a.useCallback)((w) => u ? u(w) : `${w}%`, [u]), U = (0, a.useCallback)((w) => Math.min(100, Math.max(0, (w - C) / (I - C) * 100)), [I, C]), T = D === "rtl" ? "translateX(50%)" : "translateX(-50%)", X = (0, a.useMemo)(() => W.map((w, L) => ({
    id: Hr(w, L),
    value: w,
    slot: L
  })), [W]), j = s === "bottom" ? "h-14" : s === "floating" ? "h-12" : "h-6";
  return /* @__PURE__ */ (0, c.jsx)("div", {
    ref: M,
    className: pe("w-full space-y-3", i),
    children: /* @__PURE__ */ (0, c.jsxs)(vt, {
      direction: D,
      children: [
        o && /* @__PURE__ */ (0, c.jsx)(Cr, {
          className: "text-sm font-medium",
          children: o
        }),
        /* @__PURE__ */ (0, c.jsxs)("div", {
          className: pe("relative w-full", j),
          children: [
            s === "floating" && X.map((w) => /* @__PURE__ */ (0, c.jsx)("div", {
              className: "absolute top-0 transition-[inset-inline-start] duration-100 ease-out motion-reduce:transition-none",
              style: {
                insetInlineStart: `${U(w.value)}%`,
                transform: T
              },
              children: /* @__PURE__ */ (0, c.jsx)(_r, {
                id: `${z}-tooltip-${w.slot}`,
                value: w.value,
                format: u
              })
            }, w.id)),
            /* @__PURE__ */ (0, c.jsx)("div", {
              className: pe("absolute inset-x-0", s === "floating" ? "top-8" : "top-2"),
              children: /* @__PURE__ */ (0, c.jsx)(kt, {
                ref: y,
                min: C,
                max: I,
                size: t,
                color: r,
                thumbCount: W.length,
                value: W,
                defaultValue: ie,
                onValueChange: A,
                ...b
              })
            }),
            s === "bottom" && X.map((w) => /* @__PURE__ */ (0, c.jsx)("div", {
              className: "absolute bottom-0 transition-[inset-inline-start] duration-100 ease-out motion-reduce:transition-none",
              style: {
                insetInlineStart: `${U(w.value)}%`,
                transform: T
              },
              children: /* @__PURE__ */ (0, c.jsx)("span", {
                className: "text-base font-medium text-foreground whitespace-nowrap",
                children: F(w.value)
              })
            }, w.id))
          ]
        }),
        l && /* @__PURE__ */ (0, c.jsxs)("div", {
          className: "flex justify-between text-xs text-muted-foreground",
          children: [/* @__PURE__ */ (0, c.jsx)("span", { children: C }), /* @__PURE__ */ (0, c.jsx)("span", { children: I })]
        }),
        d && /* @__PURE__ */ (0, c.jsx)("p", {
          className: "text-sm text-muted-foreground",
          children: d
        })
      ]
    })
  });
});
Qe.displayName = "SliderControl";
var qr = (0, a.forwardRef)((e, t) => {
  const [r, o] = hr(e);
  if (!br(r)) return /* @__PURE__ */ (0, c.jsx)(Qe, {
    ref: t,
    ...o,
    label: r.label
  });
  const { label: s, required: u, labelIcon: l, tooltip: d, topRight: p, description: h, bottomRight: g, error: P, fieldClassName: i } = r, m = o, v = s || p, b = h || g || P;
  return /* @__PURE__ */ (0, c.jsxs)(Ir, {
    state: P ? "destructive" : void 0,
    disabled: m.disabled,
    className: i,
    children: [
      v && /* @__PURE__ */ (0, c.jsxs)(vr, { children: [s && /* @__PURE__ */ (0, c.jsxs)(Pr, {
        required: u,
        labelIcon: l,
        children: [s, d && /* @__PURE__ */ (0, c.jsx)(pr, { content: d })]
      }), p && /* @__PURE__ */ (0, c.jsx)(xr, { children: p })] }),
      /* @__PURE__ */ (0, c.jsx)(yr, { children: () => /* @__PURE__ */ (0, c.jsx)(Qe, {
        ref: t,
        ...m
      }) }),
      b && /* @__PURE__ */ (0, c.jsxs)(Rr, { children: [
        P && /* @__PURE__ */ (0, c.jsx)(wr, { children: P }),
        !P && h && /* @__PURE__ */ (0, c.jsx)(gr, { children: h }),
        g && /* @__PURE__ */ (0, c.jsx)(Sr, {
          className: "ms-auto",
          children: g
        })
      ] })
    ]
  });
});
qr.displayName = "Slider";
export {
  qr as t
};

//# sourceMappingURL=Slider.js.map