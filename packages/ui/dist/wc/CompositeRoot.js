import { a as ne } from "./rolldown-runtime.js";
import { i as oe, t as ie } from "./vendor/react.js";
import { n as M, t as re } from "./useIsoLayoutEffect.js";
import { i as se, r as q, s as ae, t as le } from "./useRenderElement.js";
import { n as de } from "./useButton.js";
import { t as ce } from "./isElementDisabled.js";
import { i as fe, o as N, r as ue, s as B, t as W } from "./composite.js";
import { r as G } from "./shadowDom.js";
import { t as he } from "./CompositeList.js";
import { n as ge } from "./DirectionContext.js";
import { a as F, c as me, g as U, h as X, i as Z, l as pe, m as Ie, n as Ee, o as xe, p as Re, r as J, t as V, u as ye } from "./composite2.js";
var _ = /* @__PURE__ */ ne(oe(), 1), we = "data-composite-item-active", _e = [];
function Ke(h) {
  const { loopFocus: g = !0, orientation: a = "both", grid: K, onLoop: d, direction: E, highlightedIndex: x, onHighlightedIndexChange: O, rootRef: H, enableHomeAndEndKeys: m = !1, stopEventPropagation: T = !1, disabledIndices: r, modifierKeys: k = _e } = h, [L, Y] = _.useState(0), v = K != null, u = _.useRef(null), P = ae(u, H), i = _.useRef([]), R = _.useRef(!1), s = x ?? L, c = M((e, t = !1) => {
    if ((O ?? Y)(e), t) {
      const n = i.current[e];
      U(u.current, n, E, a);
    }
  }), w = M((e) => {
    if (e.size === 0 || R.current) return;
    R.current = !0;
    const t = Array.from(e.keys()), n = t.find((f) => f?.hasAttribute("data-composite-item-active")) ?? null, l = n ? t.indexOf(n) : -1;
    if (l !== -1) c(l);
    else if (B(t, s, r)) {
      const f = W(t, { disabledIndices: r });
      N(t, f) || c(f);
    }
    U(u.current, n, E, a);
  });
  re(() => {
    if (r == null || x != null || !R.current) return;
    const e = i.current;
    if (B(e, s, r)) {
      const t = W(e, { disabledIndices: r });
      N(e, t) || c(t);
    }
  }, [
    r,
    x,
    s,
    i,
    c
  ]);
  const D = M((e, t, n) => d ? d(e, t, n, i) : n), y = M((e) => {
    const t = m ? xe : Ee;
    if (!t.has(e.key) || Ce(e, k) || !u.current) return;
    const n = E === "rtl", l = n ? J : Z, f = {
      horizontal: l,
      vertical: V,
      both: l
    }[a], p = n ? Z : J, C = {
      horizontal: p,
      vertical: F,
      both: p
    }[a], I = G(e.nativeEvent);
    if (I != null && X(I) && !ce(I)) {
      const S = I.selectionStart, ee = I.selectionEnd, te = I.value ?? "";
      if (S == null || e.shiftKey || S !== ee || e.key !== C && S < te.length || e.key !== f && S > 0) return;
    }
    let o = s;
    const b = fe(i, r), A = ue(i, r);
    K != null && (o = K({
      disabledIndices: r,
      elementsRef: i,
      event: e,
      highlightedIndex: s,
      loopFocus: g,
      maxIndex: A,
      minIndex: b,
      onLoop: D,
      orientation: a,
      rtl: n
    }));
    const j = {
      horizontal: [l],
      vertical: [V],
      both: [l, V]
    }[a], z = {
      horizontal: [p],
      vertical: [F],
      both: [p, F]
    }[a], Q = v ? t : {
      horizontal: m ? pe : me,
      vertical: m ? Ie : Re,
      both: t
    }[a];
    m && (e.key === "Home" ? o = b : e.key === "End" && (o = A)), o === s && (j.includes(e.key) || z.includes(e.key)) && (g && o === A && j.includes(e.key) ? (o = b, d && (o = d(e, s, o, i))) : g && o === b && z.includes(e.key) ? (o = A, d && (o = d(e, s, o, i))) : o = W(i.current, {
      startingIndex: o,
      decrement: z.includes(e.key),
      disabledIndices: r
    })), o !== s && !N(i.current, o) && (T && e.stopPropagation(), Q.has(e.key) && e.preventDefault(), c(o, !0), queueMicrotask(() => {
      i.current[o]?.focus();
    }));
  });
  return {
    props: {
      ref: P,
      onFocus(e) {
        const t = u.current, n = G(e.nativeEvent);
        !t || n == null || !X(n) || n.setSelectionRange(0, n.value.length ?? 0);
      },
      onKeyDown: y
    },
    highlightedIndex: s,
    onHighlightedIndexChange: c,
    elementsRef: i,
    disabledIndices: r,
    onMapChange: w,
    relayKeyboardEvent: y
  };
}
function Ce(h, g) {
  for (const a of ye.values())
    if (!g.includes(a) && h.getModifierState(a))
      return !0;
  return !1;
}
var $ = ie();
function De(h) {
  const { render: g, className: a, style: K, refs: d = q, props: E = q, state: x = se, stateAttributesMapping: O, highlightedIndex: H, onHighlightedIndexChange: m, orientation: T, grid: r, loopFocus: k, onLoop: L, enableHomeAndEndKeys: Y, onMapChange: v, stopEventPropagation: u = !0, rootRef: P, disabledIndices: i, modifierKeys: R, highlightItemOnHover: s = !1, tag: c = "div", ...w } = h, { props: D, highlightedIndex: y, onHighlightedIndexChange: e, elementsRef: t, onMapChange: n, relayKeyboardEvent: l } = Ke({
    grid: r,
    loopFocus: k,
    onLoop: L,
    orientation: T,
    highlightedIndex: H,
    onHighlightedIndexChange: m,
    rootRef: P,
    stopEventPropagation: u,
    enableHomeAndEndKeys: Y,
    direction: ge(),
    disabledIndices: i,
    modifierKeys: R
  }), f = le(c, h, {
    state: x,
    ref: d,
    props: [
      D,
      ...E,
      w
    ],
    stateAttributesMapping: O
  }), p = _.useMemo(() => ({
    highlightedIndex: y,
    onHighlightedIndexChange: e,
    highlightItemOnHover: s,
    relayKeyboardEvent: l
  }), [
    y,
    e,
    s,
    l
  ]);
  return /* @__PURE__ */ (0, $.jsx)(de.Provider, {
    value: p,
    children: /* @__PURE__ */ (0, $.jsx)(he, {
      elementsRef: t,
      onMapChange: (C) => {
        v?.(C), n(C);
      },
      children: f
    })
  });
}
export {
  we as n,
  De as t
};

//# sourceMappingURL=CompositeRoot.js.map