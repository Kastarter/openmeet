import { d as $e, l as dt } from "./floating-ui.utils.dom.js";
import { n as ce, t as qe } from "./useIsoLayoutEffect.js";
import { c as qt, s as Kt, t as ze, u as Ut } from "./useRenderElement.js";
import { f as pe } from "./_shared.js";
import { t as at } from "./visuallyHidden.js";
import { t as jt } from "./useControlled.js";
import { t as ft } from "./useValueAsRef.js";
import { t as ke } from "./owner.js";
import { t as Xt } from "./addEventListener.js";
import { n as Yt } from "./useAnimationFrame.js";
import { n as Qe, r as st, t as mt } from "./shadowDom.js";
import { c as Gt } from "./element.js";
import { d as Zt, h as Jt, n as pt, t as et } from "./createBaseUIEventDetails.js";
import { t as tt } from "./useBaseUiId.js";
import { i as Qt, r as er, s as ht, t as tr, u as rr } from "./FormContext.js";
import { t as nr } from "./useLabelableId.js";
import { n as ir, r as bt, t as or } from "./resolveAriaLabelledBy.js";
import { t as ar } from "./useValueChanged.js";
import { t as ue } from "./clamp.js";
import { n as sr } from "./useCompositeListItem.js";
import { t as lr } from "./CompositeList.js";
import { n as gt, t as cr } from "./DirectionContext.js";
import { a as ur, d as vt, f as yt, i as dr, o as Rt, r as fr, s as mr, t as pr } from "./composite2.js";
import { t as hr } from "./CSPContext.js";
import { t as br } from "./FieldTooltip.js";
import { n as gr, t as vr } from "./field-props.js";
import { a as yr, c as Rr, i as wr, l as xr, n as Sr, o as Pr, r as Ir, s as Cr, t as Nr } from "./Field.js";
import { t as Tr } from "./label.js";
import { n as Ke, t as rt } from "./valueToPercent.js";
import { t as wt } from "./useIsHydrating.js";
import * as h from "react";
import { forwardRef as Ue, useCallback as Ze, useEffect as Vr, useId as Ar, useMemo as xe, useRef as Fr, useState as xt } from "react";
import { jsx as v, jsxs as he } from "react/jsx-runtime";
var St = function(t) {
  const { direction: r = "ltr" } = t, o = h.useMemo(() => ({ direction: r }), [r]);
  return /* @__PURE__ */ v(cr.Provider, {
    value: o,
    children: t.children
  });
};
function Pt(e, t) {
  return e - t;
}
function Mr(e, t, r) {
  const o = e.slice();
  return o[t] = r, o.sort(Pt);
}
function It(e, t, r, o, a, l) {
  let s = e;
  return s = ue(s, r, o), a && (s = Mr(l, t, ue(s, l[t - 1] ?? -1 / 0, l[t + 1] ?? 1 / 0))), s;
}
function Ct(e, t, r) {
  if (!Array.isArray(e)) return !0;
  const o = e.reduce((a, l, s, c) => (s === c.length - 1 || a.push(Math.abs(l - c[s + 1])), a), []);
  return Math.min(...o) >= t * r;
}
var Oe = {
  activeThumbIndex: () => null,
  max: () => null,
  min: () => null,
  minStepsBetweenValues: () => null,
  step: () => null,
  values: () => null,
  ...rr
}, Nt = /* @__PURE__ */ h.createContext(void 0);
function je() {
  const e = h.useContext(Nt);
  if (e === void 0) throw new Error(qt(62));
  return e;
}
function Er(e) {
  return "key" in e ? Jt : Zt;
}
function Lr(e, t) {
  return typeof e == "number" && typeof t == "number" ? e === t : Array.isArray(e) && Array.isArray(t) ? bt(e, t) : !1;
}
var Tt = /* @__PURE__ */ h.forwardRef(function(t, r) {
  const { "aria-labelledby": o, className: a, defaultValue: l, disabled: s = !1, id: c, format: f, largeStep: m = 10, locale: b, render: P, max: i = 100, min: d = 0, minStepsBetweenValues: g = 0, form: p, name: y, onValueChange: T, onValueCommitted: z, orientation: O = "horizontal", step: Q = 1, thumbCollisionBehavior: C = "push", thumbAlignment: I = "center", value: ie, style: G, ...de } = t, q = tt(c), K = or(q), F = ce(T), M = ce(z), { clearErrors: j } = tr(), { state: V, disabled: X, name: E, setTouched: x, setDirty: $, validityData: k, validation: ee } = ht(), { labelId: Fe } = er(), [be, oe] = h.useState(), ve = o ?? ir(Fe, be), Z = X || s, ye = E ?? y, [H, Ne] = jt({
    controlled: ie,
    default: l ?? d,
    name: "Slider"
  }), ae = h.useRef(null), Re = h.useRef(null), U = h.useRef([]), _ = h.useRef(null), Te = h.useRef(null), te = h.useRef(-1), re = h.useRef(null), n = h.useRef("none"), u = ft(f), [R, N] = h.useState(-1), [W, L] = h.useState(-1), [Y, fe] = h.useState(!1), [se, Me] = h.useState(() => /* @__PURE__ */ new Map()), [Se, Ve] = h.useState([void 0, void 0]), Pe = ce((S) => {
    N(S), S !== -1 && L(S);
  });
  Qt(ee.inputRef, q, H, void 0, !Z, y), ar(H, () => {
    j(ye), ee.change(H);
    const S = k.initialValue;
    let me;
    Array.isArray(H) && Array.isArray(S) ? me = !bt(H, S) : me = H !== S, $(me);
  });
  const A = ce((S) => {
    S && (Re.current = S);
  }), Ie = Array.isArray(H), D = h.useMemo(() => Ie ? H.slice().sort(Pt) : [ue(H, d, i)], [
    i,
    d,
    Ie,
    H
  ]), Ce = ce((S, me) => {
    if (Number.isNaN(S) || Lr(S, H)) return !1;
    const le = me ?? et("none", void 0, void 0, { activeThumbIndex: -1 }), ne = le.event, we = new (ne.constructor ?? Event)(ne.type, ne);
    return Object.defineProperty(we, "target", {
      writable: !0,
      value: {
        value: S,
        name: ye
      }
    }), le.event = we, F(S, le), le.isCanceled ? !1 : (n.current = le.reason, Ne(S), !0);
  }), Le = ce((S, me, le) => {
    const ne = It(S, me, d, i, Ie, D);
    if (Ct(ne, Q, g)) {
      const we = Er(le), _e = Ce(ne, et(we, le.nativeEvent, void 0, { activeThumbIndex: me }));
      x(!0), _e && M(ne, pt(we, le.nativeEvent));
    }
  });
  qe(() => {
    const S = mt(ke(ae.current));
    Z && Qe(ae.current, S) && S.blur();
  }, [Z]), Z && R !== -1 && Pe(-1);
  const Be = h.useMemo(() => ({
    ...V,
    activeThumbIndex: R,
    disabled: Z,
    dragging: Y,
    orientation: O,
    max: i,
    min: d,
    minStepsBetweenValues: g,
    step: Q,
    values: D
  }), [
    V,
    R,
    Z,
    Y,
    i,
    d,
    g,
    O,
    Q,
    D
  ]), He = h.useMemo(() => ({
    active: R,
    controlRef: Re,
    disabled: Z,
    dragging: Y,
    validation: ee,
    formatOptionsRef: u,
    handleInputChange: Le,
    indicatorPosition: Se,
    inset: I !== "center",
    labelId: ve,
    rootLabelId: K,
    largeStep: m,
    lastUsedThumbIndex: W,
    lastChangeReasonRef: n,
    form: p,
    locale: b,
    max: i,
    min: d,
    minStepsBetweenValues: g,
    name: ye,
    onValueCommitted: M,
    orientation: O,
    pressedInputRef: _,
    pressedThumbCenterOffsetRef: Te,
    pressedThumbIndexRef: te,
    pressedValuesRef: re,
    registerFieldControlRef: A,
    renderBeforeHydration: I === "edge",
    setActive: Pe,
    setDragging: fe,
    setIndicatorPosition: Ve,
    setLabelId: oe,
    setValue: Ce,
    state: Be,
    step: Q,
    thumbCollisionBehavior: C,
    thumbMap: se,
    thumbRefs: U,
    values: D
  }), [
    R,
    Re,
    ve,
    K,
    Z,
    Y,
    ee,
    u,
    Le,
    Se,
    m,
    W,
    n,
    p,
    b,
    i,
    d,
    g,
    ye,
    M,
    O,
    _,
    Te,
    te,
    re,
    A,
    Pe,
    fe,
    Ve,
    oe,
    Ce,
    Be,
    Q,
    C,
    I,
    se,
    U,
    D
  ]), Xe = ze("div", t, {
    state: Be,
    ref: [r, ae],
    props: [
      {
        "aria-labelledby": ve,
        id: q,
        role: "group"
      },
      de,
      (S) => ee.getValidationProps(Z, S)
    ],
    stateAttributesMapping: Oe
  });
  return /* @__PURE__ */ v(Nt.Provider, {
    value: He,
    children: /* @__PURE__ */ v(lr, {
      elementsRef: U,
      onMapChange: Me,
      children: Xe
    })
  });
});
function Vt(e) {
  const t = e.getBoundingClientRect();
  return {
    x: (t.left + t.right) / 2,
    y: (t.top + t.bottom) / 2
  };
}
function De(e) {
  if (e === 0) return 0;
  if (Math.abs(e) < 1) {
    const r = e.toExponential().split("e-"), o = r[0].split(".")[1];
    return (o ? o.length : 0) + parseInt(r[1], 10);
  }
  const t = e.toString().split(".")[1];
  return t ? t.length : 0;
}
function At(e, t, r) {
  const o = Math.round((e - r) / t) * t + r;
  return Number(o.toFixed(Math.max(De(t), De(r))));
}
function lt({ values: e, index: t, nextValue: r, min: o, max: a, step: l, minStepsBetweenValues: s, initialValues: c }) {
  if (e.length === 0) return [];
  const f = e.slice(), m = l * s, b = f.length - 1, P = c ?? e;
  f[t] = ue(r, o + t * m, a - (b - t) * m);
  for (let i = t + 1; i <= b; i += 1) {
    const d = f[i - 1] + m, g = a - (b - i) * m, p = P[i] ?? f[i];
    let y = Math.max(f[i], d);
    p < y && (y = Math.max(p, d)), f[i] = ue(y, d, g);
  }
  for (let i = t - 1; i >= 0; i -= 1) {
    const d = f[i + 1] - m, g = o + i * m, p = P[i] ?? f[i];
    let y = Math.min(f[i], d);
    p > y && (y = Math.min(p, d)), f[i] = ue(y, g, d);
  }
  for (let i = 0; i <= b; i += 1) f[i] = Number(f[i].toFixed(12));
  return f;
}
function Br({ behavior: e, values: t, currentValues: r, initialValues: o, pressedIndex: a, nextValue: l, min: s, max: c, step: f, minStepsBetweenValues: m }) {
  const b = r ?? t, P = o ?? t;
  if (!(b.length > 1)) return {
    value: l,
    thumbIndex: 0,
    didSwap: !1
  };
  const i = f * m;
  switch (e) {
    case "swap": {
      const d = b[a], g = 1e-7, p = b.slice(), y = p[a - 1], T = p[a + 1], z = ue(l, y != null ? y + i : s, T != null ? T - i : c), O = Number(z.toFixed(12));
      p[a] = O;
      const Q = l > d, C = l < d, I = Q && T != null && l >= T - g, ie = C && y != null && l <= y + g;
      if (!I && !ie) return {
        value: p,
        thumbIndex: a,
        didSwap: !1
      };
      const G = I ? a + 1 : a - 1, de = p.map((M, j) => {
        if (j === a) return O;
        const V = P[j];
        return V ?? b[j];
      });
      let q = l;
      I ? q = Math.max(l, p[G]) : q = Math.min(l, p[G]);
      const K = lt({
        values: p,
        index: G,
        nextValue: q,
        min: s,
        max: c,
        step: f,
        minStepsBetweenValues: m,
        initialValues: de
      }), F = I ? G - 1 : G + 1;
      if (F >= 0 && F < K.length) {
        const M = K[F - 1], j = K[F + 1];
        let V = M != null ? M + i : s;
        V = Math.max(V, s + F * i);
        let X = j != null ? j - i : c;
        X = Math.min(X, c - (K.length - 1 - F) * i);
        const E = ue(O, V, X);
        K[F] = Number(E.toFixed(12));
      }
      return {
        value: K,
        thumbIndex: G,
        didSwap: !0
      };
    }
    case "push":
      return {
        value: lt({
          values: b,
          index: a,
          nextValue: l,
          min: s,
          max: c,
          step: f,
          minStepsBetweenValues: m
        }),
        thumbIndex: a,
        didSwap: !1
      };
    default: {
      const d = b.slice(), g = d[a - 1], p = d[a + 1], y = ue(l, g != null ? g + i : s, p != null ? p - i : c);
      return d[a] = Number(y.toFixed(12)), {
        value: d,
        thumbIndex: a,
        didSwap: !1
      };
    }
  }
}
var $r = 2;
function kr(e, t) {
  if (!e) return {
    start: 0,
    end: 0
  };
  function r(l) {
    const s = l != null ? parseFloat(l) : 0;
    return Number.isNaN(s) ? 0 : s;
  }
  const o = t ? "Top" : "InlineStart", a = t ? "Bottom" : "InlineEnd";
  return {
    start: r(e[`border${o}Width`]) + r(e[`padding${o}`]),
    end: r(e[`border${a}Width`]) + r(e[`padding${a}`])
  };
}
function Je(e, t) {
  if (t.current != null && e.changedTouches) {
    const r = e;
    for (let o = 0; o < r.changedTouches.length; o += 1) {
      const a = r.changedTouches[o];
      if (a.identifier === t.current) return {
        x: a.clientX,
        y: a.clientY
      };
    }
    return null;
  }
  return {
    x: e.clientX,
    y: e.clientY
  };
}
var Ft = /* @__PURE__ */ h.forwardRef(function(t, r) {
  const { render: o, className: a, style: l, ...s } = t, { disabled: c, dragging: f, inset: m, lastChangeReasonRef: b, max: P, min: i, minStepsBetweenValues: d, onValueCommitted: g, orientation: p, pressedInputRef: y, pressedThumbCenterOffsetRef: T, pressedThumbIndexRef: z, pressedValuesRef: O, registerFieldControlRef: Q, renderBeforeHydration: C, setActive: I, setDragging: ie, setValue: G, state: de, step: q, thumbCollisionBehavior: K, thumbRefs: F, values: M } = je(), j = gt(), V = M.length > 1, X = p === "vertical", E = h.useRef(null), x = h.useRef(null), $ = ce((n) => {
    n && x.current == null && (x.current = dt(n).getComputedStyle(n));
  }), k = h.useRef(null), ee = h.useRef(0), Fe = h.useRef(0), be = h.useRef(null), oe = ft(M);
  function ve(n) {
    z.current !== n && (z.current = n);
    const u = F.current[n];
    if (!u) {
      T.current = null, y.current = null;
      return;
    }
    y.current = u.querySelector('input[type="range"]');
  }
  function Z() {
    z.current = -1, T.current = null, y.current = null;
  }
  function ye(n) {
    return $e(n) ? F.current.some((u) => !$e(u) || !Qe(u, n) ? !1 : u.querySelector('input[type="range"]')?.disabled === !0) : !1;
  }
  function H(n) {
    const u = E.current, R = z.current;
    if (!u || !V && (R < 0 || R >= M.length)) return null;
    const { width: N, height: W, bottom: L, left: Y, right: fe } = u.getBoundingClientRect(), se = kr(x.current, X), Me = Fe.current, Se = (X ? W : N) - se.start - se.end - Me * 2, Ve = T.current ?? 0, Pe = n.x - Ve, A = n.y - Ve, Ie = ue(((X ? L - A - se.end : (j === "rtl" ? fe - Pe : Pe - Y) - se.start) - Me) / Se, 0, 1);
    let D = (P - i) * Ie + i;
    return D = At(D, q, i), D = ue(D, i, P), V ? R < 0 ? null : Br({
      behavior: K,
      values: M,
      currentValues: oe.current ?? M,
      initialValues: O.current,
      pressedIndex: R,
      nextValue: D,
      min: i,
      max: P,
      step: q,
      minStepsBetweenValues: d
    }) : {
      value: D,
      thumbIndex: R,
      didSwap: !1
    };
  }
  function Ne(n) {
    O.current = V ? M.slice() : null, be.current = null, oe.current = M;
    const u = z.current;
    let R = u;
    if (u > -1 && u < M.length) {
      if (M[u] === P) {
        let N = u;
        for (; N > 0 && M[N - 1] === P; ) N -= 1;
        R = N;
      }
    } else {
      const N = X ? "y" : "x";
      let W;
      R = -1;
      for (let L = 0; L < F.current.length; L += 1) {
        const Y = F.current[L];
        if ($e(Y) && !Y.querySelector('input[type="range"]')?.disabled) {
          const fe = Vt(Y), se = Math.abs(n[N] - fe[N]);
          (W === void 0 || se <= W) && (R = L, W = se);
        }
      }
    }
    if (R > -1 && R !== u && ve(R), m) {
      const N = F.current[R];
      $e(N) && (Fe.current = N.getBoundingClientRect()[X ? "height" : "width"] / 2);
    }
  }
  function ae(n) {
    const u = F.current?.[n]?.querySelector('input[type="range"]');
    u && u.focus({
      preventScroll: !0,
      focusVisible: !1
    });
  }
  function Re(n, u, R) {
    const N = G(n.value, et(u, R, void 0, { activeThumbIndex: n.thumbIndex }));
    return N && (be.current = n.value, oe.current = Array.isArray(n.value) ? n.value : [n.value], n.didSwap && ve(n.thumbIndex)), N;
  }
  const U = ce((n) => {
    const u = Je(n, k);
    if (u == null) return;
    if (ee.current += 1, n.type === "pointermove" && n.buttons === 0) {
      _(n);
      return;
    }
    const R = H(u);
    R != null && Ct(R.value, q, d) && (!f && ee.current > $r && ie(!0), Re(R, "drag", n) && R.didSwap && ae(R.thumbIndex));
  }), _ = ce((n) => {
    if (I(-1), ie(!1), y.current = null, T.current = null, be.current != null) {
      const u = b.current;
      g(be.current, pt(u, n));
    }
    "pointerType" in n && E.current?.hasPointerCapture(n.pointerId) && E.current?.releasePointerCapture(n.pointerId), z.current = -1, k.current = null, O.current = null, be.current = null, te();
  }), Te = ce((n) => {
    if (c) return;
    if (ye(st(n))) {
      Z();
      return;
    }
    const u = n.changedTouches[0];
    u != null && (k.current = u.identifier);
    const R = Je(n, k);
    if (R != null) {
      Ne(R);
      const W = H(R);
      if (W == null) return;
      ae(W.thumbIndex), Re(W, "track-press", n) && W.didSwap && ae(W.thumbIndex);
    }
    ee.current = 0;
    const N = ke(E.current);
    N.addEventListener("touchmove", U, { passive: !0 }), N.addEventListener("touchend", _, { passive: !0 });
  }), te = ce(() => {
    const n = ke(E.current);
    n.removeEventListener("pointermove", U), n.removeEventListener("pointerup", _), n.removeEventListener("touchmove", U), n.removeEventListener("touchend", _), O.current = null, be.current = null;
  }), re = Yt();
  return h.useEffect(() => {
    const n = E.current;
    if (!n) return () => te();
    const u = Xt(n, "touchstart", Te, { passive: !0 });
    return () => {
      u(), re.cancel(), te();
    };
  }, [
    te,
    Te,
    E,
    re
  ]), h.useEffect(() => {
    c && te();
  }, [c, te]), ze("div", t, {
    state: de,
    ref: [
      r,
      Q,
      E,
      $
    ],
    props: [{
      "data-base-ui-slider-control": C ? "" : void 0,
      onPointerDown(n) {
        const u = E.current, R = st(n.nativeEvent);
        if (!u || c || n.defaultPrevented || !$e(R) || n.button !== 0) return;
        if (ye(R)) {
          Z();
          return;
        }
        const N = Je(n, k);
        if (N != null) {
          Ne(N);
          const L = H(N);
          if (L == null) return;
          Qe(F.current[L.thumbIndex], mt(ke(u))) ? n.preventDefault() : re.request(() => {
            ae(L.thumbIndex);
          }), ie(!0), T.current == null && Re(L, "track-press", n.nativeEvent) && L.didSwap && ae(L.thumbIndex);
        }
        n.nativeEvent.pointerId && u.setPointerCapture(n.nativeEvent.pointerId), ee.current = 0;
        const W = ke(E.current);
        W.addEventListener("pointermove", U, { passive: !0 }), W.addEventListener("pointerup", _, { once: !0 });
      }
    }, s],
    stateAttributesMapping: Oe
  });
}), Mt = /* @__PURE__ */ h.forwardRef(function(t, r) {
  const { render: o, className: a, style: l, ...s } = t, { state: c } = je();
  return ze("div", t, {
    state: c,
    ref: r,
    props: [{ style: { position: "relative" } }, s],
    stateAttributesMapping: Oe
  });
}), Dr = /* @__PURE__ */ (function(e) {
  return e.index = "data-index", e.dragging = "data-dragging", e.orientation = "data-orientation", e.disabled = "data-disabled", e.valid = "data-valid", e.invalid = "data-invalid", e.touched = "data-touched", e.dirty = "data-dirty", e.focused = "data-focused", e;
})({});
var zr = /* @__PURE__ */ new Set([
  ...Rt,
  yt,
  vt
]);
function Or(e, t, r, o) {
  if (!(t < 0))
    return e.length === 2 ? t === 0 ? `${Ke(e[t], o, r)} start range` : `${Ke(e[t], o, r)} end range` : r ? Ke(e[t], o, r) : void 0;
}
function Ee(e, t, r, o, a) {
  const l = r === 1 ? e + t : e - t;
  return ue(Number(l.toFixed(Math.max(De(e), De(t), De(o)))), o, a);
}
var Et = /* @__PURE__ */ h.forwardRef(function(t, r) {
  const { render: o, children: a, className: l, "aria-describedby": s, "aria-label": c, "aria-labelledby": f, "aria-valuetext": m, disabled: b = !1, getAriaLabel: P, getAriaValueText: i, id: d, index: g, inputRef: p, onBlur: y, onFocus: T, onKeyDown: z, tabIndex: O, style: Q, ...C } = t, { nonce: I } = hr(), ie = tt(d), { active: G, lastUsedThumbIndex: de, controlRef: q, disabled: K, validation: F, formatOptionsRef: M, handleInputChange: j, inset: V, labelId: X, largeStep: E, locale: x, max: $, min: k, minStepsBetweenValues: ee, form: Fe, name: be, orientation: oe, pressedInputRef: ve, pressedThumbCenterOffsetRef: Z, pressedThumbIndexRef: ye, renderBeforeHydration: H, setActive: Ne, setIndicatorPosition: ae, state: Re, step: U, values: _ } = je(), Te = gt(), te = b || K, re = _.length > 1, n = oe === "vertical", u = Te === "rtl", { setTouched: R, setFocused: N, validationMode: W } = ht(), L = h.useRef(null), Y = h.useRef(null), fe = h.useRef(!1), se = tt(), Me = nr(), Se = re ? se : Me, { ref: Ve, index: Pe } = sr({ metadata: h.useMemo(() => ({ inputId: Se }), [Se]) }), A = re ? g ?? Pe : 0, Ie = A === _.length - 1, D = _[A], Ce = rt(D, k, $), [Le, Be] = h.useState(), He = wt(), Xe = de >= 0 && de < _.length ? de : -1, S = ce(() => {
    const w = q.current, B = L.current;
    if (!w || !B) return;
    const J = B.getBoundingClientRect(), ge = w.getBoundingClientRect(), We = n ? "height" : "width", Wt = ge[We] - J[We], ot = (J[We] / 2 + Wt * Ce / 100) / ge[We] * 100, Ye = Number.isFinite(ot) ? ot : void 0;
    Be(Ye), A === 0 ? ae((Ge) => [Ye, Ge[1]]) : Ie && ae((Ge) => [Ge[0], Ye]);
  });
  qe(() => {
    V && queueMicrotask(S);
  }, [S, V]), qe(() => {
    V && S();
  }, [
    S,
    V,
    Ce
  ]), qe(() => {
    if (!V) return;
    const w = q.current, B = L.current;
    if (!w || !B) return;
    const J = dt(w).ResizeObserver;
    if (typeof J != "function") return;
    const ge = new J(S);
    return ge.observe(w), ge.observe(B), () => {
      ge.disconnect();
    };
  }, [
    q,
    S,
    V
  ]);
  const me = n ? "bottom" : "insetInlineStart", le = n ? "left" : "top";
  let ne;
  re ? G === A ? ne = 2 : Xe === A && (ne = 1) : G === A && (ne = 1);
  let we;
  V ? we = {
    "--position": `${Le ?? 0}%`,
    visibility: H && He || Le === void 0 ? "hidden" : void 0,
    position: "absolute",
    [me]: "var(--position)",
    [le]: "50%",
    translate: `${(n || !u ? -1 : 1) * 50}% ${(n ? 1 : -1) * 50}%`,
    zIndex: ne
  } : we = Number.isFinite(Ce) ? {
    position: "absolute",
    [me]: `${Ce}%`,
    [le]: "50%",
    translate: `${(n || !u ? -1 : 1) * 50}% ${(n ? 1 : -1) * 50}%`,
    zIndex: ne
  } : at;
  let _e;
  oe === "vertical" && (_e = u ? "vertical-rl" : "vertical-lr");
  const it = typeof P == "function" ? P(A) : c, Ht = Ut({
    "aria-label": it,
    "aria-labelledby": f ?? (it == null ? X : void 0),
    "aria-describedby": s,
    "aria-orientation": oe,
    "aria-valuenow": D,
    "aria-valuetext": typeof i == "function" ? i(Ke(D, x, M.current ?? void 0), D, A) : m ?? Or(_, A, M.current ?? void 0, x),
    disabled: te,
    form: Fe,
    id: Se,
    max: $,
    min: k,
    name: be,
    onChange(w) {
      j(w.currentTarget.valueAsNumber, A, w);
    },
    onFocus(w) {
      const B = fe.current;
      fe.current = !1, Ne(A), N(!0), B && w.stopPropagation();
    },
    onBlur(w) {
      if (fe.current) {
        w.stopPropagation();
        return;
      }
      L.current && (Ne(-1), R(!0), N(!1), W === "onBlur" && F.commit(It(D, A, k, $, re, _)));
    },
    onKeyDown(w) {
      if (w.defaultPrevented || !zr.has(w.key)) return;
      Rt.has(w.key) && w.stopPropagation();
      let B = null;
      const J = At(D, U, k);
      switch (w.key) {
        case ur:
          B = Ee(J, w.shiftKey ? E : U, 1, k, $);
          break;
        case dr:
          B = Ee(J, w.shiftKey ? E : U, u ? -1 : 1, k, $);
          break;
        case pr:
          B = Ee(J, w.shiftKey ? E : U, -1, k, $);
          break;
        case fr:
          B = Ee(J, w.shiftKey ? E : U, u ? 1 : -1, k, $);
          break;
        case yt:
          B = Ee(J, E, 1, k, $);
          break;
        case vt:
          B = Ee(J, E, -1, k, $);
          break;
        case "End":
          B = $, re && (B = Number.isFinite(_[A + 1]) ? _[A + 1] - U * ee : $);
          break;
        case mr:
          B = k, re && (B = Number.isFinite(_[A - 1]) ? _[A - 1] + U * ee : k);
          break;
        default:
          break;
      }
      if (B !== null) {
        const ge = w.currentTarget;
        Gt(ge) || (fe.current = !0, ge.blur(), ge.focus({
          preventScroll: !0,
          focusVisible: !0
        })), j(B, A, w), w.preventDefault();
      }
    },
    step: U,
    style: {
      ...at,
      width: "100%",
      height: "100%",
      writingMode: _e
    },
    tabIndex: O ?? void 0,
    type: "range",
    value: D ?? ""
  }, (w) => F.getValidationProps(te, w), { onKeyDown: z }), _t = Kt(Y, F.inputRef, p);
  return ze("div", t, {
    state: Re,
    ref: [
      r,
      Ve,
      L
    ],
    props: [{
      [Dr.index]: A,
      children: /* @__PURE__ */ he(h.Fragment, { children: [
        a,
        /* @__PURE__ */ v("input", {
          ref: _t,
          ...Ht,
          suppressHydrationWarning: !0
        }),
        V && He && H && Ie && /* @__PURE__ */ v("script", {
          nonce: I,
          dangerouslySetInnerHTML: { __html: '!function(){const t=document.currentScript?.parentElement;if(!t)return;const e=t.closest("[data-base-ui-slider-control]");if(!e)return;const r=e.querySelector("[data-base-ui-slider-indicator]"),i=e.getBoundingClientRect(),n="vertical"===e.getAttribute("data-orientation")?"height":"width",o=e.querySelectorAll(\'input[type="range"]\'),l=o.length>1,s=o.length-1;let a=null,u=null;for(let t=0;t<o.length;t+=1){const e=o[t],y=parseFloat(e.getAttribute("value")??"");if(Number.isNaN(y))return;const c=e.parentElement;if(!c)return;const p=parseFloat(e.getAttribute("max")??"100"),g=parseFloat(e.getAttribute("min")??"0"),b=c?.getBoundingClientRect(),d=i[n]-b[n],m=100*(y-g)/(p-g),v=(b[n]/2+d*m/100)/i[n]*100;c.style.setProperty("--position",`${v}%`),Number.isFinite(v)&&(c.style.removeProperty("visibility"),r&&(0===t?(a=v,r.style.setProperty("--start-position",`${v}%`),l||r.style.removeProperty("visibility")):t===s&&(u=v-(a??0),r.style.setProperty("--end-position",`${v}%`),r.style.setProperty("--relative-size",`${u}%`),r.style.removeProperty("visibility"))))}}();' },
          suppressHydrationWarning: !0
        })
      ] }),
      id: ie,
      onBlur: y,
      onFocus: T,
      onPointerDown(w) {
        if (!te) {
          if (ye.current = A, L.current != null) {
            const B = oe === "horizontal" ? "x" : "y", J = Vt(L.current);
            Z.current = (oe === "horizontal" ? w.clientX : w.clientY) - J[B];
          }
          Y.current != null && ve.current !== Y.current && (ve.current = Y.current);
        }
      },
      style: we,
      suppressHydrationWarning: H || void 0
    }, C],
    stateAttributesMapping: Oe
  });
});
function Hr(e, t, r, o, a, l) {
  const s = r === void 0 || t && o === void 0 ? "hidden" : void 0, c = e ? "bottom" : "insetInlineStart", f = e ? "height" : "width", m = {
    visibility: a && l ? "hidden" : s,
    position: e ? "absolute" : "relative",
    [e ? "width" : "height"]: "inherit"
  };
  return m["--start-position"] = `${r ?? 0}%`, t ? (m["--relative-size"] = `${(o ?? 0) - (r ?? 0)}%`, m[c] = "var(--start-position)", m[f] = "var(--relative-size)", m) : (m[c] = 0, m[f] = "var(--start-position)", m);
}
function _r(e, t, r, o) {
  const a = e ? "bottom" : "insetInlineStart", l = e ? "height" : "width", s = {
    position: e ? "absolute" : "relative",
    [e ? "width" : "height"]: "inherit"
  };
  if (!t)
    return s[a] = 0, s[l] = `${r}%`, s;
  const c = o - r;
  return s[a] = `${r}%`, s[l] = `${c}%`, s;
}
var Lt = /* @__PURE__ */ h.forwardRef(function(t, r) {
  const { render: o, className: a, style: l, ...s } = t, { indicatorPosition: c, inset: f, max: m, min: b, orientation: P, renderBeforeHydration: i, state: d, values: g } = je(), p = wt(), y = P === "vertical", T = g.length > 1, z = f ? Hr(y, T, c[0], c[1], i, p) : _r(y, T, rt(g[0], b, m), rt(g[g.length - 1], b, m));
  return ze("div", t, {
    state: d,
    ref: r,
    props: [{
      "data-base-ui-slider-indicator": i ? "" : void 0,
      style: z,
      suppressHydrationWarning: i || void 0
    }, s],
    stateAttributesMapping: Oe
  });
});
function ct(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? e : t;
}
function Bt(e, t) {
  const r = ct(e, 0), o = ct(t, r + 100);
  return o > r ? {
    min: r,
    max: o
  } : {
    min: r,
    max: r + 100
  };
}
function Wr(e, t, r) {
  return Math.min(r, Math.max(t, Number.isFinite(e) ? e : t));
}
function $t(e) {
  return typeof e == "number" ? [e] : e;
}
function Ae(e, t, r) {
  return $t(e)?.map((o) => Wr(o, t, r));
}
function ut(e) {
  return $t(e)?.length;
}
function qr(e) {
  return typeof e == "number" && Number.isFinite(e) && e > 0 ? Math.floor(e) : 1;
}
function kt(e) {
  const t = Fr(null), [r, o] = xt("ltr");
  return Vr(() => {
    const a = () => {
      if (t.current) {
        const s = getComputedStyle(t.current).direction;
        o(s === "rtl" ? "rtl" : "ltr");
      }
    };
    a();
    const l = new MutationObserver(a);
    if (t.current) {
      const s = t.current.closest("[dir]"), c = t.current.ownerDocument.documentElement;
      s && l.observe(s, {
        attributes: !0,
        attributeFilter: ["dir"]
      }), c !== s && l.observe(c, {
        attributes: !0,
        attributeFilter: ["dir"]
      });
    }
    return () => l.disconnect();
  }, []), {
    ref: t,
    direction: e ?? r
  };
}
var Dt = {
  sm: "data-[orientation=horizontal]:h-1.5 data-[orientation=vertical]:w-1.5",
  md: "data-[orientation=horizontal]:h-2 data-[orientation=vertical]:w-2",
  lg: "data-[orientation=horizontal]:h-3 data-[orientation=vertical]:w-3"
}, zt = {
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
function Kr(e) {
  return Array.from({ length: e }, (t, r) => `thumb-${r}`);
}
var Ur = Ue(({ className: e, defaultValue: t, value: r, min: o = 0, max: a = 100, dir: l, size: s = "md", color: c = "primary", ...f }, m) => {
  const { ref: b, direction: P } = kt(l), i = zt[c], d = xe(() => Bt(o, a), [o, a]), g = d.min, p = d.max, y = xe(() => Ae(r, g, p), [
    r,
    g,
    p
  ]), T = xe(() => Ae(t, g, p), [
    t,
    g,
    p
  ]), z = xe(() => y ?? T ?? [g], [
    y,
    T,
    g
  ]);
  return /* @__PURE__ */ v("div", {
    ref: b,
    className: "contents",
    children: /* @__PURE__ */ v(St, {
      direction: P,
      children: /* @__PURE__ */ v(Tt, {
        ref: m,
        className: "data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full",
        "data-slot": "slider",
        "data-color": c,
        "data-size": s,
        defaultValue: T,
        value: y,
        min: g,
        max: p,
        ...f,
        children: /* @__PURE__ */ he(Ft, {
          className: pe("group/slider data-[orientation=vertical]:min-h-40 relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col", e),
          children: [/* @__PURE__ */ v(Mt, {
            "data-slot": "slider-track",
            className: pe("rounded-full data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full relative overflow-hidden select-none transition-transform duration-200 ease-out origin-center data-[orientation=horizontal]:group-hover/slider:scale-y-[1.5] data-[orientation=vertical]:group-hover/slider:scale-x-[1.5] motion-reduce:transition-none motion-reduce:group-hover/slider:scale-100", Dt[s], i.track),
            children: /* @__PURE__ */ v(Lt, {
              "data-slot": "slider-range",
              className: pe("select-none data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full", i.indicator)
            })
          }), Kr(z.length).map((O) => /* @__PURE__ */ v(Et, {
            "data-slot": "slider-thumb",
            className: pe("relative size-5 rounded-full border-2 bg-background shadow-sm transition-[color,box-shadow,transform] duration-150 ease-out hover:ring-4 hover:scale-110 focus-visible:ring-4 focus-visible:scale-110 active:scale-105 data-[dragging]:shadow-md data-[dragging]:scale-110 focus-visible:outline-hidden block shrink-0 select-none disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:focus-visible:scale-100 motion-reduce:active:scale-100 motion-reduce:data-[dragging]:scale-100 before:absolute before:-inset-3 before:rounded-full", i.thumb)
          }, O))]
        })
      })
    })
  });
});
Ur.displayName = "Slider";
var jr = ({ id: e, value: t, format: r }) => /* @__PURE__ */ he("div", {
  id: e,
  role: "tooltip",
  className: "absolute left-1/2 -translate-x-1/2 bottom-full mb-2 flex flex-col items-center",
  children: [/* @__PURE__ */ v("div", {
    className: "bg-foreground px-3 py-1.5 rounded-md",
    children: /* @__PURE__ */ v("span", {
      className: "text-xs font-normal text-background whitespace-nowrap",
      children: r ? r(t) : `${t}%`
    })
  }), /* @__PURE__ */ v("svg", {
    width: "8",
    height: "4",
    viewBox: "0 0 8 4",
    fill: "none",
    className: "text-foreground",
    "aria-hidden": "true",
    children: /* @__PURE__ */ v("path", {
      d: "M4 4L0 0H8L4 4Z",
      fill: "currentColor"
    })
  })]
});
function Xr(e, t) {
  return `${t}:${e}`;
}
var Ot = Ue(({ className: e, defaultValue: t, value: r, min: o = 0, max: a = 100, size: l = "md", color: s = "primary", thumbCount: c, "aria-label": f, "aria-labelledby": m, "aria-describedby": b, onValueChange: P, ...i }, d) => {
  const g = qr(c ?? ut(r) ?? ut(t) ?? 1), p = zt[s];
  return /* @__PURE__ */ v(Tt, {
    ref: d,
    className: "data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full",
    "data-slot": "slider",
    "data-color": s,
    "data-size": l,
    defaultValue: t,
    value: r,
    min: o,
    max: a,
    "aria-label": f,
    "aria-labelledby": m,
    "aria-describedby": b,
    onValueChange: P,
    ...i,
    children: /* @__PURE__ */ he(Ft, {
      className: pe("group/slider data-[orientation=vertical]:min-h-40 relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col", e),
      children: [/* @__PURE__ */ v(Mt, {
        "data-slot": "slider-track",
        className: pe("rounded-full data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full relative overflow-hidden select-none", Dt[l], p.track),
        children: /* @__PURE__ */ v(Lt, {
          "data-slot": "slider-range",
          className: pe("select-none data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full", p.indicator)
        })
      }), Array.from({ length: g }, (y, T) => `thumb-${T}`).map((y) => /* @__PURE__ */ v(Et, {
        "data-slot": "slider-thumb",
        getAriaLabel: f ? () => f : void 0,
        "aria-labelledby": m,
        "aria-describedby": b,
        className: pe("relative size-5 rounded-full border-2 bg-background shadow-sm transition-[color,box-shadow,transform] duration-150 ease-out hover:ring-4 focus-visible:ring-4 focus-visible:scale-110 active:scale-105 data-[dragging]:shadow-md data-[dragging]:scale-110 focus-visible:outline-hidden block shrink-0 select-none disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:focus-visible:scale-100 motion-reduce:active:scale-100 motion-reduce:data-[dragging]:scale-100 before:absolute before:-inset-3 before:rounded-full", p.thumb)
      }, y))]
    })
  });
});
Ot.displayName = "SliderBase";
var nt = Ue(({ mode: e = "single", size: t = "md", color: r = "primary", label: o, labelMode: a = "none", valueFormat: l, showMinMax: s, hint: c, min: f = 0, max: m = 100, value: b, defaultValue: P, className: i, onValueChange: d, dir: g, ...p }, y) => {
  const { ref: T, direction: z } = kt(g), O = Ar(), Q = xe(() => Bt(f, m), [f, m]), C = Q.min, I = Q.max, ie = xe(() => {
    if (b !== void 0) return;
    const x = Ae(P, C, I);
    return x !== void 0 ? x : e === "range" ? [C, I] : [C];
  }, [
    P,
    e,
    C,
    I,
    b
  ]), [G, de] = xt(Ae(b, C, I) ?? ie ?? (e === "range" ? [C, I] : [C])), q = xe(() => Ae(b, C, I), [
    b,
    C,
    I
  ]) ?? G, K = xe(() => Ae(q, C, I) ?? [], [
    q,
    C,
    I
  ]), F = Ze((x) => {
    const $ = Ae(x, C, I) ?? [];
    b === void 0 && de($), d?.($);
  }, [
    d,
    C,
    I,
    b
  ]), M = Ze((x) => l ? l(x) : `${x}%`, [l]), j = Ze((x) => Math.min(100, Math.max(0, (x - C) / (I - C) * 100)), [I, C]), V = z === "rtl" ? "translateX(50%)" : "translateX(-50%)", X = xe(() => K.map((x, $) => ({
    id: Xr(x, $),
    value: x,
    slot: $
  })), [K]), E = a === "bottom" ? "h-14" : a === "floating" ? "h-12" : "h-6";
  return /* @__PURE__ */ v("div", {
    ref: T,
    className: pe("w-full space-y-3", i),
    children: /* @__PURE__ */ he(St, {
      direction: z,
      children: [
        o && /* @__PURE__ */ v(Tr, {
          className: "text-sm font-medium",
          children: o
        }),
        /* @__PURE__ */ he("div", {
          className: pe("relative w-full", E),
          children: [
            a === "floating" && X.map((x) => /* @__PURE__ */ v("div", {
              className: "absolute top-0 transition-[inset-inline-start] duration-100 ease-out motion-reduce:transition-none",
              style: {
                insetInlineStart: `${j(x.value)}%`,
                transform: V
              },
              children: /* @__PURE__ */ v(jr, {
                id: `${O}-tooltip-${x.slot}`,
                value: x.value,
                format: l
              })
            }, x.id)),
            /* @__PURE__ */ v("div", {
              className: pe("absolute inset-x-0", a === "floating" ? "top-8" : "top-2"),
              children: /* @__PURE__ */ v(Ot, {
                ref: y,
                min: C,
                max: I,
                size: t,
                color: r,
                thumbCount: K.length,
                value: K,
                defaultValue: ie,
                onValueChange: F,
                ...p
              })
            }),
            a === "bottom" && X.map((x) => /* @__PURE__ */ v("div", {
              className: "absolute bottom-0 transition-[inset-inline-start] duration-100 ease-out motion-reduce:transition-none",
              style: {
                insetInlineStart: `${j(x.value)}%`,
                transform: V
              },
              children: /* @__PURE__ */ v("span", {
                className: "text-base font-medium text-foreground whitespace-nowrap",
                children: M(x.value)
              })
            }, x.id))
          ]
        }),
        s && /* @__PURE__ */ he("div", {
          className: "flex justify-between text-xs text-muted-foreground",
          children: [/* @__PURE__ */ v("span", { children: C }), /* @__PURE__ */ v("span", { children: I })]
        }),
        c && /* @__PURE__ */ v("p", {
          className: "text-sm text-muted-foreground",
          children: c
        })
      ]
    })
  });
});
nt.displayName = "SliderControl";
var Yr = Ue((e, t) => {
  const [r, o] = gr(e);
  if (!vr(r)) return /* @__PURE__ */ v(nt, {
    ref: t,
    ...o,
    label: r.label
  });
  const { label: a, required: l, labelIcon: s, tooltip: c, topRight: f, description: m, bottomRight: b, error: P, fieldClassName: i } = r, d = o, g = a || f, p = m || b || P;
  return /* @__PURE__ */ he(Nr, {
    state: P ? "destructive" : void 0,
    disabled: d.disabled,
    className: i,
    children: [
      g && /* @__PURE__ */ he(Rr, { children: [a && /* @__PURE__ */ he(Cr, {
        required: l,
        labelIcon: s,
        children: [a, c && /* @__PURE__ */ v(br, { content: c })]
      }), f && /* @__PURE__ */ v(xr, { children: f })] }),
      /* @__PURE__ */ v(wr, { children: () => /* @__PURE__ */ v(nt, {
        ref: t,
        ...d
      }) }),
      p && /* @__PURE__ */ he(Sr, { children: [
        P && /* @__PURE__ */ v(Pr, { children: P }),
        !P && m && /* @__PURE__ */ v(yr, { children: m }),
        b && /* @__PURE__ */ v(Ir, {
          className: "ms-auto",
          children: b
        })
      ] })
    ]
  });
});
Yr.displayName = "Slider";
export {
  Yr as t
};

//# sourceMappingURL=Slider.js.map