import { n as S, t as ne } from "./useIsoLayoutEffect.js";
import { i as oe, r as G, s as ie, t as se } from "./useRenderElement.js";
import { n as re } from "./useButton.js";
import { t as ae } from "./isElementDisabled.js";
import { i as le, o as N, r as de, s as U, t as W } from "./composite.js";
import { r as X } from "./shadowDom.js";
import { t as ce } from "./CompositeList.js";
import { n as fe } from "./DirectionContext.js";
import { a as F, c as ue, g as Z, h as $, i as j, l as he, m as ge, n as pe, o as me, p as Ie, r as q, t as V, u as Ee } from "./composite2.js";
import * as K from "react";
import { jsx as J } from "react/jsx-runtime";
var Le = "data-composite-item-active", Re = [];
function xe(h) {
  const { loopFocus: g = !0, orientation: a = "both", grid: C, onLoop: d, direction: E, highlightedIndex: R, onHighlightedIndexChange: M, rootRef: H, enableHomeAndEndKeys: p = !1, stopEventPropagation: T = !1, disabledIndices: s, modifierKeys: k = Re } = h, [L, Y] = K.useState(0), P = C != null, u = K.useRef(null), v = ie(u, H), i = K.useRef([]), x = K.useRef(!1), r = R ?? L, c = S((e, t = !1) => {
    if ((M ?? Y)(e), t) {
      const n = i.current[e];
      Z(u.current, n, E, a);
    }
  }), w = S((e) => {
    if (e.size === 0 || x.current) return;
    x.current = !0;
    const t = Array.from(e.keys()), n = t.find((f) => f?.hasAttribute("data-composite-item-active")) ?? null, l = n ? t.indexOf(n) : -1;
    if (l !== -1) c(l);
    else if (U(t, r, s)) {
      const f = W(t, { disabledIndices: s });
      N(t, f) || c(f);
    }
    Z(u.current, n, E, a);
  });
  ne(() => {
    if (s == null || R != null || !x.current) return;
    const e = i.current;
    if (U(e, r, s)) {
      const t = W(e, { disabledIndices: s });
      N(e, t) || c(t);
    }
  }, [
    s,
    R,
    r,
    i,
    c
  ]);
  const D = S((e, t, n) => d ? d(e, t, n, i) : n), y = S((e) => {
    const t = p ? me : pe;
    if (!t.has(e.key) || ye(e, k) || !u.current) return;
    const n = E === "rtl", l = n ? q : j, f = {
      horizontal: l,
      vertical: V,
      both: l
    }[a], m = n ? j : q, b = {
      horizontal: m,
      vertical: F,
      both: m
    }[a], I = X(e.nativeEvent);
    if (I != null && $(I) && !ae(I)) {
      const O = I.selectionStart, ee = I.selectionEnd, te = I.value ?? "";
      if (O == null || e.shiftKey || O !== ee || e.key !== b && O < te.length || e.key !== f && O > 0) return;
    }
    let o = r;
    const A = le(i, s), _ = de(i, s);
    C != null && (o = C({
      disabledIndices: s,
      elementsRef: i,
      event: e,
      highlightedIndex: r,
      loopFocus: g,
      maxIndex: _,
      minIndex: A,
      onLoop: D,
      orientation: a,
      rtl: n
    }));
    const B = {
      horizontal: [l],
      vertical: [V],
      both: [l, V]
    }[a], z = {
      horizontal: [m],
      vertical: [F],
      both: [m, F]
    }[a], Q = P ? t : {
      horizontal: p ? he : ue,
      vertical: p ? ge : Ie,
      both: t
    }[a];
    p && (e.key === "Home" ? o = A : e.key === "End" && (o = _)), o === r && (B.includes(e.key) || z.includes(e.key)) && (g && o === _ && B.includes(e.key) ? (o = A, d && (o = d(e, r, o, i))) : g && o === A && z.includes(e.key) ? (o = _, d && (o = d(e, r, o, i))) : o = W(i.current, {
      startingIndex: o,
      decrement: z.includes(e.key),
      disabledIndices: s
    })), o !== r && !N(i.current, o) && (T && e.stopPropagation(), Q.has(e.key) && e.preventDefault(), c(o, !0), queueMicrotask(() => {
      i.current[o]?.focus();
    }));
  });
  return {
    props: {
      ref: v,
      onFocus(e) {
        const t = u.current, n = X(e.nativeEvent);
        !t || n == null || !$(n) || n.setSelectionRange(0, n.value.length ?? 0);
      },
      onKeyDown: y
    },
    highlightedIndex: r,
    onHighlightedIndexChange: c,
    elementsRef: i,
    disabledIndices: s,
    onMapChange: w,
    relayKeyboardEvent: y
  };
}
function ye(h, g) {
  for (const a of Ee.values())
    if (!g.includes(a) && h.getModifierState(a))
      return !0;
  return !1;
}
function Ye(h) {
  const { render: g, className: a, style: C, refs: d = G, props: E = G, state: R = oe, stateAttributesMapping: M, highlightedIndex: H, onHighlightedIndexChange: p, orientation: T, grid: s, loopFocus: k, onLoop: L, enableHomeAndEndKeys: Y, onMapChange: P, stopEventPropagation: u = !0, rootRef: v, disabledIndices: i, modifierKeys: x, highlightItemOnHover: r = !1, tag: c = "div", ...w } = h, { props: D, highlightedIndex: y, onHighlightedIndexChange: e, elementsRef: t, onMapChange: n, relayKeyboardEvent: l } = xe({
    grid: s,
    loopFocus: k,
    onLoop: L,
    orientation: T,
    highlightedIndex: H,
    onHighlightedIndexChange: p,
    rootRef: v,
    stopEventPropagation: u,
    enableHomeAndEndKeys: Y,
    direction: fe(),
    disabledIndices: i,
    modifierKeys: x
  }), f = se(c, h, {
    state: R,
    ref: d,
    props: [
      D,
      ...E,
      w
    ],
    stateAttributesMapping: M
  }), m = K.useMemo(() => ({
    highlightedIndex: y,
    onHighlightedIndexChange: e,
    highlightItemOnHover: r,
    relayKeyboardEvent: l
  }), [
    y,
    e,
    r,
    l
  ]);
  return /* @__PURE__ */ J(re.Provider, {
    value: m,
    children: /* @__PURE__ */ J(ce, {
      elementsRef: t,
      onMapChange: (b) => {
        P?.(b), n(b);
      },
      children: f
    })
  });
}
export {
  Le as n,
  Ye as t
};

//# sourceMappingURL=CompositeRoot.js.map