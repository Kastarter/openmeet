import { d as Q } from "./floating-ui.utils.dom.js";
import { n as j, t as Ee } from "./useIsoLayoutEffect.js";
import { d as Ie } from "./useRenderElement.js";
import { D as Re, E as ye, J as ce, R as ae } from "./popupStateMapping.js";
import { t as ne } from "./useValueAsRef.js";
import { t as ue } from "./owner.js";
import { t as x } from "./addEventListener.js";
import { t as ke } from "./useOnMount.js";
import { n as we, t as fe } from "./useTimeout.js";
import { k as me } from "./composite.js";
import { n as U, r as pe } from "./shadowDom.js";
import { a as Oe, r as De } from "./element.js";
import { t as Z, w as K } from "./createBaseUIEventDetails.js";
import * as te from "react";
import * as Le from "react-dom";
function Fe(e, s) {
  return s != null && !me(s) ? 0 : typeof e == "function" ? e() : e;
}
function de(e, s, r) {
  const h = Fe(e, r);
  return typeof h == "number" ? h : h?.[s];
}
function ve(e) {
  return typeof e == "function" ? e() : e;
}
function Ce(e, s) {
  return s || e === "click" || e === "mousedown";
}
function He(e) {
  return e?.includes("mouse") && e !== "mousedown";
}
var Xe = class Pe {
  constructor() {
    this.pointerType = void 0, this.interactedInside = !1, this.handler = void 0, this.blockMouseMove = !0, this.performedPointerEventsMutation = !1, this.pointerEventsScopeElement = null, this.pointerEventsReferenceElement = null, this.pointerEventsFloatingElement = null, this.restTimeoutPending = !1, this.openChangeTimeout = new fe(), this.restTimeout = new fe(), this.handleCloseOptions = void 0;
  }
  static create() {
    return new Pe();
  }
  dispose = () => {
    this.openChangeTimeout.clear(), this.restTimeout.clear();
  };
  disposeEffect = () => this.dispose;
}, ie = /* @__PURE__ */ new WeakMap();
function le(e) {
  if (!e.performedPointerEventsMutation) return;
  const s = e.pointerEventsScopeElement;
  s && ie.get(s) === e && (e.pointerEventsScopeElement?.style.removeProperty("pointer-events"), e.pointerEventsReferenceElement?.style.removeProperty("pointer-events"), e.pointerEventsFloatingElement?.style.removeProperty("pointer-events"), ie.delete(s)), e.performedPointerEventsMutation = !1, e.pointerEventsScopeElement = null, e.pointerEventsReferenceElement = null, e.pointerEventsFloatingElement = null;
}
function Me(e, s) {
  const { scopeElement: r, referenceElement: h, floatingElement: c } = s, o = ie.get(r);
  o && o !== e && le(o), le(e), e.performedPointerEventsMutation = !0, e.pointerEventsScopeElement = r, e.pointerEventsReferenceElement = h, e.pointerEventsFloatingElement = c, ie.set(r, e), r.style.pointerEvents = "none", h.style.pointerEvents = "auto", c.style.pointerEvents = "auto";
}
function Se(e) {
  const s = e.context.dataRef.current, r = Ie(() => s.hoverInteractionState ?? Xe.create()).current;
  return s.hoverInteractionState || (s.hoverInteractionState = r), ke(s.hoverInteractionState.disposeEffect), s.hoverInteractionState;
}
function je(e, s = {}) {
  const { enabled: r = !0, closeDelay: h = 0, nodeId: c } = s, o = "rootStore" in e ? e.rootStore : e, N = o.useState("open"), y = o.useState("floatingElement"), X = o.useState("domReferenceElement"), { dataRef: A } = o.context, a = Re(), P = ye(), f = Se(o), $ = we(), i = j(() => Ce(A.current.openEvent?.type, f.interactedInside)), Y = j(() => He(A.current.openEvent?.type)), k = j(() => {
    le(f);
  });
  Ee(() => {
    N || (f.pointerType = void 0, f.restTimeoutPending = !1, f.interactedInside = !1, k());
  }, [
    N,
    f,
    k
  ]), te.useEffect(() => k, [k]), Ee(() => {
    if (r && N && f.handleCloseOptions?.blockPointerEvents && Y() && Q(X) && y) {
      const _ = X, n = y, M = ue(y), v = a?.nodesRef.current.find((g) => g.id === P)?.context?.elements.floating;
      v && (v.style.pointerEvents = "");
      const I = f.pointerEventsScopeElement !== n ? f.pointerEventsScopeElement : null, p = v !== n ? v : null;
      return Me(f, {
        scopeElement: f.handleCloseOptions?.getScope?.() ?? I ?? p ?? _.closest("[data-rootownerid]") ?? M.body,
        referenceElement: _,
        floatingElement: n
      }), () => {
        k();
      };
    }
  }, [
    r,
    N,
    X,
    y,
    f,
    Y,
    a,
    P,
    k
  ]), te.useEffect(() => {
    if (!r) return;
    function _() {
      return !!(a && P && ae(a.nodesRef.current, P).length > 0);
    }
    function n(T) {
      const O = de(h, "close", f.pointerType), F = () => {
        o.setOpen(!1, Z(K, T)), a?.events.emit("floating.closed", T);
      };
      O ? f.openChangeTimeout.start(O, F) : (f.openChangeTimeout.clear(), F());
    }
    function M(T) {
      const O = pe(T);
      if (!De(O)) {
        f.interactedInside = !1;
        return;
      }
      f.interactedInside = O?.closest("[aria-haspopup]") != null;
    }
    function v() {
      f.openChangeTimeout.clear(), $.clear(), a?.events.off("floating.closed", p), k();
    }
    function I(T) {
      if (_() && a) {
        a.events.on("floating.closed", p);
        return;
      }
      if (Oe(T.relatedTarget, o.context.triggerElements)) return;
      const O = A.current.floatingContext?.nodeId ?? c, F = T.relatedTarget;
      if (!(a && O && Q(F) && ae(a.nodesRef.current, O, !1).some((q) => U(q.context?.elements.floating, F)))) {
        if (f.handler) {
          f.handler(T);
          return;
        }
        k(), Y() && !i() && n(T);
      }
    }
    function p(T) {
      !a || !P || _() || $.start(0, () => {
        a.events.off("floating.closed", p), o.setOpen(!1, Z(K, T)), a.events.emit("floating.closed", T);
      });
    }
    const g = y;
    return ce(g && x(g, "mouseenter", v), g && x(g, "mouseleave", I), g && x(g, "pointerdown", M, !0), () => {
      a?.events.off("floating.closed", p);
    });
  }, [
    r,
    y,
    o,
    A,
    h,
    c,
    Y,
    i,
    k,
    f,
    a,
    P,
    $
  ]);
}
var Ye = { current: null };
function xe(e, s = {}) {
  const { enabled: r = !0, delay: h = 0, handleClose: c = null, mouseOnly: o = !1, restMs: N = 0, move: y = !0, triggerElementRef: X = Ye, externalTree: A, isActiveTrigger: a = !0, getHandleCloseContext: P, isClosing: f, shouldOpen: $ } = s, i = "rootStore" in e ? e.rootStore : e, { dataRef: Y, events: k } = i.context, _ = Re(A), n = Se(i), M = te.useRef(!1), v = ne(c), I = ne(h), p = ne(N), g = ne(r), T = ne($), O = ne(f), F = j(() => Ce(Y.current.openEvent?.type, n.interactedInside)), q = j(() => T.current?.() !== !1), ee = j((t, m, S) => {
    const E = i.context.triggerElements;
    if (E.hasElement(m)) return !t || !U(t, m);
    if (!Q(S)) return !1;
    const l = S;
    return E.hasMatchingElement((D) => U(D, l)) && (!t || !U(t, l));
  }), H = j(() => {
    n.handler && (ue(i.select("domReferenceElement")).removeEventListener("mousemove", n.handler), n.handler = void 0);
  }), R = j(() => {
    le(n);
  });
  return a && (n.handleCloseOptions = v.current?.__options), te.useEffect(() => H, [H]), te.useEffect(() => {
    if (!r) return;
    function t(m) {
      m.open ? M.current = !1 : (M.current = m.reason === K, H(), n.openChangeTimeout.clear(), n.restTimeout.clear(), n.blockMouseMove = !0, n.restTimeoutPending = !1);
    }
    return k.on("openchange", t), () => {
      k.off("openchange", t);
    };
  }, [
    r,
    k,
    n,
    H
  ]), te.useEffect(() => {
    if (!r) return;
    function t(l, D = !0) {
      const C = de(I.current, "close", n.pointerType);
      C ? n.openChangeTimeout.start(C, () => {
        i.setOpen(!1, Z(K, l)), _?.events.emit("floating.closed", l);
      }) : D && (n.openChangeTimeout.clear(), i.setOpen(!1, Z(K, l)), _?.events.emit("floating.closed", l));
    }
    const m = X.current ?? (a ? i.select("domReferenceElement") : null);
    if (!Q(m)) return;
    function S(l) {
      if (n.openChangeTimeout.clear(), n.blockMouseMove = !1, o && !me(n.pointerType)) return;
      const D = ve(p.current), C = de(I.current, "open", n.pointerType), B = pe(l), V = l.currentTarget ?? null, b = i.select("domReferenceElement");
      let w = V;
      if (Q(B) && !i.context.triggerElements.hasElement(B)) {
        for (const he of i.context.triggerElements.elements()) if (U(he, B)) {
          w = he;
          break;
        }
      }
      Q(V) && Q(b) && !i.context.triggerElements.hasElement(V) && U(V, b) && (w = b);
      const u = w == null ? !1 : ee(b, w, B), W = i.select("open"), G = O.current?.() ?? i.select("transitionStatus") === "ending", L = !W && G && M.current, J = !u && Q(w) && Q(b) && U(b, w) && L, z = D > 0 && !C, be = u && (W || L) || J, ge = !W || u;
      if (be) {
        q() && i.setOpen(!0, Z(K, l, w));
        return;
      }
      z || (C ? n.openChangeTimeout.start(C, () => {
        ge && q() && i.setOpen(!0, Z(K, l, w));
      }) : ge && q() && i.setOpen(!0, Z(K, l, w)));
    }
    function E(l) {
      if (F()) {
        R();
        return;
      }
      H();
      const D = ue(i.select("domReferenceElement"));
      n.restTimeout.clear(), n.restTimeoutPending = !1;
      const C = Y.current.floatingContext ?? P?.();
      if (!Oe(l.relatedTarget, i.context.triggerElements)) {
        if (v.current && C) {
          i.select("open") || n.openChangeTimeout.clear();
          const B = X.current;
          n.handler = v.current({
            ...C,
            tree: _,
            x: l.clientX,
            y: l.clientY,
            onClose() {
              R(), H(), g.current && !F() && B === i.select("domReferenceElement") && t(l, !0);
            }
          }), D.addEventListener("mousemove", n.handler), n.handler(l);
          return;
        }
        (n.pointerType !== "touch" || !U(i.select("floatingElement"), l.relatedTarget)) && t(l);
      }
    }
    return y ? ce(x(m, "mousemove", S, { once: !0 }), x(m, "mouseenter", S), x(m, "mouseleave", E)) : ce(x(m, "mouseenter", S), x(m, "mouseleave", E));
  }, [
    H,
    R,
    Y,
    I,
    i,
    r,
    v,
    n,
    a,
    ee,
    F,
    o,
    y,
    p,
    X,
    _,
    g,
    P,
    O,
    q
  ]), te.useMemo(() => {
    if (!r) return;
    function t(m) {
      n.pointerType = m.pointerType;
    }
    return {
      onPointerDown: t,
      onPointerEnter: t,
      onMouseMove(m) {
        const { nativeEvent: S } = m, E = m.currentTarget, l = i.select("domReferenceElement"), D = i.select("open"), C = ee(l, E, m.target);
        if (o && !me(n.pointerType)) return;
        if (D && C && n.handleCloseOptions?.blockPointerEvents) {
          const b = i.select("floatingElement");
          b && Me(n, {
            scopeElement: n.handleCloseOptions?.getScope?.() ?? E.ownerDocument.body,
            referenceElement: E,
            floatingElement: b
          });
        }
        const B = ve(p.current);
        if (D && !C || B === 0 || !C && n.restTimeoutPending && m.movementX ** 2 + m.movementY ** 2 < 2) return;
        n.restTimeout.clear();
        function V() {
          if (n.restTimeoutPending = !1, F()) return;
          const b = i.select("open");
          !n.blockMouseMove && (!b || C) && q() && i.setOpen(!0, Z(K, S, E));
        }
        n.pointerType === "touch" ? Le.flushSync(() => {
          V();
        }) : C && D ? V() : (n.restTimeoutPending = !0, n.restTimeout.start(B, V));
      }
    };
  }, [
    r,
    n,
    F,
    ee,
    o,
    i,
    p,
    q
  ]);
}
var Te = 0.1, _e = Te * Te, d = 0.5;
function oe(e, s, r, h, c, o) {
  return h >= s != o >= s && e <= (c - r) * (s - h) / (o - h) + r;
}
function re(e, s, r, h, c, o, N, y, X, A) {
  let a = !1;
  return oe(e, s, r, h, c, o) && (a = !a), oe(e, s, c, o, N, y) && (a = !a), oe(e, s, N, y, X, A) && (a = !a), oe(e, s, X, A, r, h) && (a = !a), a;
}
function Be(e, s, r) {
  return e >= r.x && e <= r.x + r.width && s >= r.y && s <= r.y + r.height;
}
function se(e, s, r, h, c, o) {
  return e >= Math.min(r, c) && e <= Math.max(r, c) && s >= Math.min(h, o) && s <= Math.max(h, o);
}
function et(e = {}) {
  const { blockPointerEvents: s = !1 } = e, r = new fe(), h = ({ x: c, y: o, placement: N, elements: y, onClose: X, nodeId: A, tree: a }) => {
    const P = N?.split("-")[0];
    let f = !1, $ = null, i = null, Y = typeof performance < "u" ? performance.now() : 0;
    function k(n, M) {
      const v = performance.now(), I = v - Y;
      if ($ === null || i === null || I === 0)
        return $ = n, i = M, Y = v, !1;
      const p = n - $, g = M - i, T = p * p + g * g, O = I * I * _e;
      return $ = n, i = M, Y = v, T < O;
    }
    function _() {
      r.clear(), X();
    }
    return function(M) {
      r.clear();
      const v = y.domReference, I = y.floating;
      if (!v || !I || P == null || c == null || o == null) return;
      const { clientX: p, clientY: g } = M, T = pe(M), O = M.type === "mouseleave", F = U(I, T), q = U(v, T);
      if (F && (f = !0, !O))
        return;
      if (q && (f = !1, !O)) {
        f = !0;
        return;
      }
      if (O && Q(M.relatedTarget) && U(I, M.relatedTarget)) return;
      function ee() {
        return !!(a && ae(a.nodesRef.current, A).length > 0);
      }
      function H() {
        ee() || _();
      }
      if (ee()) return;
      const R = v.getBoundingClientRect(), t = I.getBoundingClientRect(), m = c > t.right - t.width / 2, S = o > t.bottom - t.height / 2, E = t.width > R.width, l = t.height > R.height, D = (E ? R : t).left, C = (E ? R : t).right, B = (l ? R : t).top, V = (l ? R : t).bottom;
      if (P === "top" && o >= R.bottom - 1 || P === "bottom" && o <= R.top + 1 || P === "left" && c >= R.right - 1 || P === "right" && c <= R.left + 1) {
        H();
        return;
      }
      let b = !1;
      switch (P) {
        case "top":
          b = se(p, g, D, R.top + 1, C, t.bottom - 1);
          break;
        case "bottom":
          b = se(p, g, D, t.top + 1, C, R.bottom - 1);
          break;
        case "left":
          b = se(p, g, t.right - 1, V, R.left + 1, B);
          break;
        case "right":
          b = se(p, g, R.right - 1, V, t.left + 1, B);
          break;
        default:
      }
      if (b) return;
      if (f && !Be(p, g, R)) {
        H();
        return;
      }
      if (!O && k(p, g)) {
        H();
        return;
      }
      let w = !1;
      switch (P) {
        case "top": {
          const u = E ? d / 2 : d * 4, W = E || m ? c + u : c - u, G = E ? c - u : m ? c + u : c - u, L = o + d + 1, J = m || E ? t.bottom - d : t.top, z = m ? E ? t.bottom - d : t.top : t.bottom - d;
          w = re(p, g, W, L, G, L, t.left, J, t.right, z);
          break;
        }
        case "bottom": {
          const u = E ? d / 2 : d * 4, W = E || m ? c + u : c - u, G = E ? c - u : m ? c + u : c - u, L = o - d, J = m || E ? t.top + d : t.bottom, z = m ? E ? t.top + d : t.bottom : t.top + d;
          w = re(p, g, W, L, G, L, t.left, J, t.right, z);
          break;
        }
        case "left": {
          const u = l ? d / 2 : d * 4, W = l || S ? o + u : o - u, G = l ? o - u : S ? o + u : o - u, L = c + d + 1, J = S || l ? t.right - d : t.left, z = S ? l ? t.right - d : t.left : t.right - d;
          w = re(p, g, J, t.top, z, t.bottom, L, W, L, G);
          break;
        }
        case "right": {
          const u = l ? d / 2 : d * 4, W = l || S ? o + u : o - u, G = l ? o - u : S ? o + u : o - u, L = c - d, J = S || l ? t.left + d : t.right, z = S ? l ? t.left + d : t.right : t.left + d;
          w = re(p, g, L, W, L, G, J, t.top, z, t.bottom);
          break;
        }
        default:
      }
      w ? f || r.start(40, H) : H();
    };
  };
  return h.__options = {
    ...e,
    blockPointerEvents: s
  }, h;
}
export {
  de as a,
  Se as i,
  xe as n,
  je as r,
  et as t
};

//# sourceMappingURL=safePolygon.js.map