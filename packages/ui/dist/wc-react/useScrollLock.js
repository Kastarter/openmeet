import { a as we, f as _, g as pt, h as Re, l as ie } from "./floating-ui.utils.dom.js";
import { n as le, t as J } from "./useIsoLayoutEffect.js";
import { a as Ze, i as mt, s as Ae } from "./useRenderElement.js";
import { B as bt, D as ht, G as ke, I as Me, J as Pe, K as et, L as Le, R as We, V as gt, W as De, j as yt, q as Ge, z as vt } from "./popupStateMapping.js";
import { t as oe } from "./useValueAsRef.js";
import { t as L } from "./owner.js";
import { t as B } from "./addEventListener.js";
import { n as tt, t as wt } from "./useAnimationFrame.js";
import { n as ge, t as Ye } from "./useTimeout.js";
import { I as rt, M as Rt, N as kt, a as Tt, j as Et, k as Ne } from "./composite.js";
import { n as nt } from "./engine.js";
import { n as w, r as ee, t as j } from "./shadowDom.js";
import { o as Be, s as ot, t as He } from "./element.js";
import { T as St, c as xt, t as st } from "./createBaseUIEventDetails.js";
import { o as z } from "./useOpenChangeComplete.js";
import { t as Ct } from "./useValueChanged.js";
import * as y from "react";
import { jsx as ye, jsxs as Ft } from "react/jsx-runtime";
var se = 0;
function me(e, n = {}) {
  const { preventScroll: r = !1, sync: t = !1, shouldFocus: o } = n;
  cancelAnimationFrame(se);
  function i() {
    o && !o() || e?.focus({ preventScroll: r });
  }
  if (t)
    return i(), Ze;
  const c = requestAnimationFrame(i);
  return se = c, () => {
    se === c && (cancelAnimationFrame(c), se = 0);
  };
}
var be = {
  inert: /* @__PURE__ */ new WeakMap(),
  "aria-hidden": /* @__PURE__ */ new WeakMap()
}, Ve = "data-base-ui-inert", ve = {
  inert: /* @__PURE__ */ new WeakSet(),
  "aria-hidden": /* @__PURE__ */ new WeakSet()
}, Z = /* @__PURE__ */ new WeakMap(), he = 0;
function Ot(e) {
  return ve[e];
}
function lt(e) {
  return e ? pt(e) ? e.host : lt(e.parentNode) : null;
}
var Xe = (e, n) => n.map((r) => {
  if (e.contains(r)) return r;
  const t = lt(r);
  return e.contains(t) ? t : null;
}).filter((r) => r != null), $e = (e) => {
  const n = /* @__PURE__ */ new Set();
  return e.forEach((r) => {
    let t = r;
    for (; t && !n.has(t); )
      n.add(t), t = t.parentNode;
  }), n;
}, qe = (e, n, r) => {
  const t = [], o = (i) => {
    !i || r.has(i) || Array.from(i.children).forEach((c) => {
      we(c) !== "script" && (n.has(c) ? o(c) : t.push(c));
    });
  };
  return o(e), t;
};
function It(e, n, r, t, { mark: o = !0 }) {
  let i = null;
  t ? i = "inert" : r && (i = "aria-hidden");
  let c = null, m = null;
  const E = Xe(n, e), A = o ? qe(n, $e(E), new Set(E)) : [], M = [], x = [];
  if (i) {
    const h = be[i], R = Ot(i);
    m = R, c = h;
    const W = Xe(n, Array.from(n.querySelectorAll("[aria-live]"))), T = E.concat(W);
    qe(n, $e(T), new Set(T)).forEach((g) => {
      const l = g.getAttribute(i), s = l !== null && l !== "false", v = (h.get(g) || 0) + 1;
      h.set(g, v), M.push(g), v === 1 && s && R.add(g), s || g.setAttribute(i, i === "inert" ? "" : "true");
    });
  }
  return o && A.forEach((h) => {
    const R = (Z.get(h) || 0) + 1;
    Z.set(h, R), x.push(h), R === 1 && h.setAttribute(Ve, "");
  }), he += 1, () => {
    c && M.forEach((h) => {
      const R = (c.get(h) || 0) - 1;
      c.set(h, R), R || (!m?.has(h) && i && h.removeAttribute(i), m?.delete(h));
    }), o && x.forEach((h) => {
      const R = (Z.get(h) || 0) - 1;
      Z.set(h, R), R || h.removeAttribute(Ve);
    }), he -= 1, he || (be.inert = /* @__PURE__ */ new WeakMap(), be["aria-hidden"] = /* @__PURE__ */ new WeakMap(), ve.inert = /* @__PURE__ */ new WeakSet(), ve["aria-hidden"] = /* @__PURE__ */ new WeakSet(), Z = /* @__PURE__ */ new WeakMap());
  };
}
function je(e, n = {}) {
  const { ariaHidden: r = !1, inert: t = !1, mark: o = !0 } = n, i = L(e[0]).body;
  return It(e, i, r, t, { mark: o });
}
function At(e, n) {
  const r = ie(ee(e));
  return e instanceof r.KeyboardEvent ? "keyboard" : e instanceof r.FocusEvent ? n || "keyboard" : "pointerType" in e ? e.pointerType || "keyboard" : "touches" in e ? "touch" : e instanceof r.MouseEvent ? n || (e.detail === 0 ? "keyboard" : "mouse") : "";
}
var Mt = 20, K = [];
function Te() {
  K = K.filter((e) => e.deref()?.isConnected);
}
function ze(e) {
  Te(), e && we(e) !== "body" && (K.push(new WeakRef(e)), K.length > Mt && (K = K.slice(-20)));
}
function Ke() {
  return Te(), K[K.length - 1]?.deref();
}
function Pt(e) {
  return e ? ke(e) ? e : et(e)[0] || e : null;
}
function Ue(e) {
  if (e.hasAttribute("tabindex") && !e.hasAttribute("data-tabindex") || !e.getAttribute("role")?.includes("dialog")) return;
  const n = vt(e).filter((t) => {
    const o = t.getAttribute("data-tabindex") || "";
    return ke(t) || t.hasAttribute("data-tabindex") && !o.startsWith("-");
  }), r = e.getAttribute("tabindex");
  n.length === 0 ? r !== "0" && (e.setAttribute("tabindex", "0"), e.setAttribute("data-tabindex", "0")) : (r !== "-1" || e.hasAttribute("data-tabindex") && e.getAttribute("data-tabindex") !== "-1") && (e.setAttribute("tabindex", "-1"), e.setAttribute("data-tabindex", "-1"));
}
function cr(e) {
  const { context: n, children: r, disabled: t = !1, initialFocus: o = !0, returnFocus: i = !0, restoreFocus: c = !1, modal: m = !0, closeOnFocusOut: E = !0, openInteractionType: A = "", nextFocusableElement: M, previousFocusableElement: x, beforeContentFocusGuardRef: h, externalTree: R, getInsideElements: W } = e, T = "rootStore" in n ? n.rootStore : n, g = T.useState("open"), l = T.useState("domReferenceElement"), s = T.useState("floatingElement"), { events: v, dataRef: C } = T.context, S = le(() => C.current.floatingContext?.nodeId), U = o === !1, P = Be(l) && U, X = oe(o), ce = oe(i), te = oe(A), Ee = oe(g), H = ht(R), b = yt(), V = y.useRef(!1), Q = y.useRef(!1), ue = y.useRef(!1), Se = y.useRef(null), xe = y.useRef(""), ae = y.useRef(""), fe = y.useRef(null), de = y.useRef(null), it = Ae(fe, h, b?.beforeInsideRef), ct = Ae(de, b?.afterInsideRef), Ce = ge(), re = ge(), Fe = tt(), ut = b != null, f = He(s), $ = le((a = f) => a ? et(a) : []), q = le(() => W?.().filter((a) => a != null) ?? []);
  y.useEffect(() => {
    if (t || !m) return;
    function a(k) {
      k.key === "Tab" && w(f, j(L(f))) && $().length === 0 && !P && kt(k);
    }
    return B(L(f), "keydown", a);
  }, [
    t,
    f,
    m,
    P,
    $
  ]), y.useEffect(() => {
    if (t || !g) return;
    const a = L(f);
    function k() {
      ue.current = !1;
    }
    function D(F) {
      const u = ee(F), p = q();
      ue.current = !(w(s, u) || w(l, u) || w(b?.portalNode, u) || p.some((d) => d === u || w(d, u))), ae.current = F.pointerType || "keyboard", u?.closest("[data-base-ui-click-trigger]") && (Q.current = !0, re.start(0, () => {
        Q.current = !1;
      }));
    }
    function O() {
      ae.current = "keyboard";
    }
    return Pe(B(a, "pointerdown", D, !0), B(a, "pointerup", k, !0), B(a, "pointercancel", k, !0), B(a, "keydown", O, !0), k);
  }, [
    t,
    s,
    l,
    f,
    g,
    b,
    re,
    q
  ]), y.useEffect(() => {
    if (t || !E) return;
    const a = L(f);
    function k() {
      Q.current = !0, re.start(0, () => {
        Q.current = !1;
      });
    }
    function D(p) {
      const d = ee(p);
      ke(d) && (Se.current = d);
    }
    function O(p) {
      const d = p.relatedTarget, G = p.currentTarget, Y = ee(p);
      m && d == null && Y != null && w(s, Y) && ze(Y), queueMicrotask(() => {
        const N = S(), ne = T.context.triggerElements, at = q(), ft = d?.hasAttribute(Me("focus-guard")) && [
          fe.current,
          de.current,
          b?.beforeInsideRef.current,
          b?.afterInsideRef.current,
          b?.beforeOutsideRef.current,
          b?.afterOutsideRef.current,
          z(x),
          z(M)
        ].includes(d), dt = !(w(l, d) || w(s, d) || w(d, s) || w(b?.portalNode, d) || at.some((I) => I === d || w(I, d)) || d != null && ne.hasElement(d) || ne.hasMatchingElement((I) => w(I, d)) || ft || H && (We(H.nodesRef.current, N).find((I) => w(I.context?.elements.floating, d) || w(I.context?.elements.domReference, d)) || Le(H.nodesRef.current, N).find((I) => [I.context?.elements.floating, He(I.context?.elements.floating)].includes(d) || I.context?.elements.domReference === d)));
        if (G === l && f && Ue(f), c && G !== l && !Tt(Y) && j(a) === a.body) {
          if (_(f) && (f.focus(), c === "popup")) {
            Fe.request(() => {
              f.focus();
            });
            return;
          }
          const I = $(), pe = Se.current, Ie = (pe && I.includes(pe) ? pe : null) || I[I.length - 1] || f;
          _(Ie) && Ie.focus();
        }
        if (C.current.insideReactTree) {
          C.current.insideReactTree = !1;
          return;
        }
        (P || !m) && d && dt && !Q.current && (P || d !== Ke()) && (V.current = !0, T.setOpen(!1, st(xt, p)));
      });
    }
    function F() {
      ue.current || (C.current.insideReactTree = !0, Ce.start(0, () => {
        C.current.insideReactTree = !1;
      }));
    }
    const u = _(l) ? l : null;
    if (!(!s && !u))
      return Pe(u && B(u, "focusout", O), u && B(u, "pointerdown", k), s && B(s, "focusin", D), s && B(s, "focusout", O), s && b && B(s, "focusout", F, !0));
  }, [
    t,
    l,
    s,
    f,
    m,
    H,
    b,
    T,
    E,
    c,
    $,
    P,
    S,
    C,
    Ce,
    re,
    Fe,
    M,
    x,
    q
  ]), y.useEffect(() => {
    if (t || !s || !g) return;
    const a = Array.from(b?.portalNode?.querySelectorAll(`[${Me("portal")}]`) || []), k = (H ? Le(H.nodesRef.current, S()) : []).find((F) => Be(F.context?.elements.domReference || null))?.context?.elements.domReference, D = je([
      s,
      ...a,
      fe.current,
      de.current,
      b?.beforeOutsideRef.current,
      b?.afterOutsideRef.current,
      ...q(),
      k,
      z(x),
      z(M),
      P ? l : null
    ].filter((F) => F != null), {
      ariaHidden: m || P,
      mark: !1
    }), O = je([s, ...a].filter((F) => F != null));
    return () => {
      O(), D();
    };
  }, [
    g,
    t,
    l,
    s,
    m,
    b,
    P,
    H,
    S,
    M,
    x,
    q
  ]), J(() => {
    if (!g || t || !_(f)) return;
    const a = L(f), k = j(a);
    queueMicrotask(() => {
      const D = X.current, O = typeof D == "function" ? D(te.current || "") : D;
      if (O === void 0 || O === !1 || w(f, k)) return;
      let F = null;
      const u = () => (F == null && (F = $(f)), F[0] || f);
      let p;
      O === !0 || O === null ? p = u() : p = z(O), p = p || u();
      const d = w(f, j(a));
      me(p, {
        preventScroll: p === f,
        shouldFocus() {
          if (!Ee.current) return !1;
          if (d) return !0;
          const G = j(a);
          return !(G !== p && w(f, G));
        }
      });
    });
  }, [
    t,
    g,
    f,
    $,
    X,
    te,
    Ee
  ]), J(() => {
    if (t || !f) return;
    const a = L(f), k = j(a), D = te.current == null;
    ze(k);
    function O(u) {
      if (u.open || (xe.current = At(u.nativeEvent, ae.current)), u.reason === "trigger-hover" && u.nativeEvent.type === "mouseleave" && (V.current = !0), u.reason === "outside-press")
        if (u.nested) V.current = !1;
        else if (Et(u.nativeEvent) || Rt(u.nativeEvent)) V.current = !1;
        else {
          let p = !1;
          L(f).createElement("div").focus({ get preventScroll() {
            return p = !0, !1;
          } }), p ? V.current = !1 : V.current = !0;
        }
    }
    v.on("openchange", O);
    function F() {
      const u = ce.current;
      let p = typeof u == "function" ? u(xe.current) : u;
      if (p === void 0 || p === !1) return null;
      p === null && (p = !0);
      const d = l?.isConnected ? l : null, G = k?.isConnected && we(k) !== "body" ? k : null;
      let Y = D ? G || d : d || G;
      return Y || (Y = Ke() || null), typeof p == "boolean" ? Y : z(p) || Y || null;
    }
    return () => {
      v.off("openchange", O);
      const u = j(a), p = q(), d = w(s, u) || p.some((N) => N === u || w(N, u)) || H && We(H.nodesRef.current, S(), !1).some((N) => w(N.context?.elements.floating, u)), G = ce.current, Y = F();
      queueMicrotask(() => {
        const N = Pt(Y), ne = typeof G != "boolean";
        G && !V.current && _(N) && (!(!ne && N !== u && u !== a.body) || d) && N.focus({ preventScroll: !0 }), V.current = !1;
      });
    };
  }, [
    t,
    s,
    f,
    ce,
    te,
    v,
    H,
    l,
    S,
    q
  ]), J(() => {
    if (!nt || g || !s) return;
    const a = j(L(s));
    !_(a) || !ot(a) || w(s, a) && a.blur();
  }, [g, s]), J(() => {
    if (!(t || !b))
      return b.setFocusManagerState({
        modal: m,
        closeOnFocusOut: E,
        open: g,
        onOpenChange: T.setOpen,
        domReference: l
      }), () => {
        b.setFocusManagerState(null);
      };
  }, [
    t,
    b,
    m,
    g,
    T,
    E,
    l
  ]), J(() => {
    if (!(t || !f))
      return Ue(f), () => {
        queueMicrotask(Te);
      };
  }, [t, f]);
  const Oe = !t && (m ? !P : !0) && (ut || m);
  return /* @__PURE__ */ Ft(y.Fragment, { children: [
    Oe && /* @__PURE__ */ ye(Ge, {
      "data-type": "inside",
      ref: it,
      onFocus: (a) => {
        if (m) {
          const k = $();
          me(k[k.length - 1]);
        } else b?.portalNode && (V.current = !1, De(a, b.portalNode) ? bt(l)?.focus() : z(x ?? b.beforeOutsideRef)?.focus());
      }
    }),
    r,
    Oe && /* @__PURE__ */ ye(Ge, {
      "data-type": "inside",
      ref: ct,
      onFocus: (a) => {
        m ? me($()[0]) : b?.portalNode && (E && (V.current = !0), De(a, b.portalNode) ? gt(l)?.focus() : z(M ?? b.afterOutsideRef)?.focus());
      }
    })
  ] });
}
function ur(e, n = {}) {
  const { enabled: r = !0, event: t = "click", toggle: o = !0, ignoreMouse: i = !1, stickIfOpen: c = !0, touchOpenDelay: m = 0, reason: E = St } = n, A = "rootStore" in e ? e.rootStore : e, M = A.context.dataRef, x = y.useRef(void 0), h = tt(), R = ge(), W = y.useMemo(() => {
    function T(l, s, v, C) {
      const S = st(E, s, v);
      l && C === "touch" && m > 0 ? R.start(m, () => {
        A.setOpen(!0, S);
      }) : A.setOpen(l, S);
    }
    function g(l, s, v) {
      const C = M.current.openEvent, S = A.select("domReferenceElement") !== s;
      return l && S || !l || !o ? !0 : C && c ? !v(C.type) : !1;
    }
    return {
      onPointerDown(l) {
        x.current = l.pointerType;
      },
      onMouseDown(l) {
        const s = x.current, v = l.nativeEvent, C = A.select("open");
        if (l.button !== 0 || t === "click" || Ne(s, !0) && i) return;
        const S = g(C, l.currentTarget, (X) => X === "click" || X === "mousedown"), U = ee(v);
        if (ot(U)) {
          T(S, v, U, s);
          return;
        }
        const P = l.currentTarget;
        h.request(() => {
          T(S, v, P, s);
        });
      },
      onClick(l) {
        if (t === "mousedown-only") return;
        const s = x.current;
        if (t === "mousedown" && s) {
          x.current = void 0;
          return;
        }
        Ne(s, !0) && i || T(g(A.select("open"), l.currentTarget, (v) => v === "click" || v === "mousedown" || v === "keydown" || v === "keyup"), l.nativeEvent, l.currentTarget, s);
      },
      onKeyDown() {
        x.current = void 0;
      }
    };
  }, [
    M,
    t,
    i,
    E,
    A,
    c,
    o,
    h,
    R,
    m
  ]);
  return y.useMemo(() => r ? { reference: W } : mt, [r, W]);
}
function Lt(e) {
  const n = y.useRef(""), r = y.useCallback((t) => {
    t.defaultPrevented || (n.current = t.pointerType, e(t, t.pointerType));
  }, [e]);
  return {
    onClick: y.useCallback((t) => {
      if (t.detail === 0) {
        e(t, "keyboard");
        return;
      }
      "pointerType" in t ? e(t, t.pointerType) : e(t, n.current), n.current = "";
    }, [e]),
    onPointerDown: r
  };
}
function Wt(e, n) {
  const { onClick: r, onPointerDown: t } = Lt(le((o, i) => {
    (typeof e == "function" ? e() : e) || n(i || (rt ? "touch" : ""));
  }));
  return y.useMemo(() => ({
    onClick: r,
    onPointerDown: t
  }), [r, t]);
}
function ar(e) {
  const [n, r] = y.useState(null), t = Wt(e, r);
  return Ct(e, (o) => {
    o && !e && r(null);
  }), y.useMemo(() => ({
    openMethod: n,
    triggerProps: t
  }), [n, t]);
}
var fr = /* @__PURE__ */ y.forwardRef(function(n, r) {
  const { cutout: t, ...o } = n;
  let i;
  if (t) {
    const c = t.getBoundingClientRect();
    i = `polygon(0% 0%,100% 0%,100% 100%,0% 100%,0% 0%,${c.left}px ${c.top}px,${c.left}px ${c.bottom}px,${c.right}px ${c.bottom}px,${c.right}px ${c.top}px,${c.left}px ${c.top}px)`;
  }
  return /* @__PURE__ */ ye("div", {
    ref: r,
    role: "presentation",
    "data-base-ui-inert": "",
    ...o,
    style: {
      position: "fixed",
      inset: 0,
      userSelect: "none",
      WebkitUserSelect: "none",
      clipPath: i
    }
  });
}), _e = {}, Je = {}, Qe = "";
function Dt(e) {
  if (typeof document > "u") return !1;
  const n = L(e);
  return ie(n).innerWidth - n.documentElement.clientWidth > 0;
}
function Gt(e) {
  if (!(typeof CSS < "u" && CSS.supports && CSS.supports("scrollbar-gutter", "stable")) || typeof document > "u") return !1;
  const n = L(e), r = n.documentElement, t = n.body, o = Re(r) ? r : t, i = o.style.overflowY, c = r.style.scrollbarGutter;
  r.style.scrollbarGutter = "stable", o.style.overflowY = "scroll";
  const m = o.offsetWidth;
  o.style.overflowY = "hidden";
  const E = o.offsetWidth;
  return o.style.overflowY = i, r.style.scrollbarGutter = c, m === E;
}
function Yt(e) {
  const n = L(e), r = n.documentElement, t = n.body, o = Re(r) ? r : t, i = {
    overflowY: o.style.overflowY,
    overflowX: o.style.overflowX
  };
  return Object.assign(o.style, {
    overflowY: "hidden",
    overflowX: "hidden"
  }), () => {
    Object.assign(o.style, i);
  };
}
function Nt(e) {
  const n = L(e), r = n.documentElement, t = n.body, o = ie(r);
  let i = 0, c = 0, m = !1;
  const E = wt.create();
  if (nt && (o.visualViewport?.scale ?? 1) !== 1) return () => {
  };
  function A() {
    const R = o.getComputedStyle(r), W = o.getComputedStyle(t), T = (R.scrollbarGutter || "").includes("both-edges") ? "stable both-edges" : "stable";
    i = r.scrollTop, c = r.scrollLeft, _e = {
      scrollbarGutter: r.style.scrollbarGutter,
      overflowY: r.style.overflowY,
      overflowX: r.style.overflowX
    }, Qe = r.style.scrollBehavior, Je = {
      position: t.style.position,
      height: t.style.height,
      width: t.style.width,
      boxSizing: t.style.boxSizing,
      overflowY: t.style.overflowY,
      overflowX: t.style.overflowX,
      scrollBehavior: t.style.scrollBehavior
    };
    const g = r.scrollHeight > r.clientHeight, l = r.scrollWidth > r.clientWidth, s = R.overflowY === "scroll" || W.overflowY === "scroll", v = R.overflowX === "scroll" || W.overflowX === "scroll", C = Math.max(0, o.innerWidth - t.clientWidth), S = Math.max(0, o.innerHeight - t.clientHeight), U = parseFloat(W.marginTop) + parseFloat(W.marginBottom), P = parseFloat(W.marginLeft) + parseFloat(W.marginRight), X = Re(r) ? r : t;
    if (m = Gt(e), m) {
      r.style.scrollbarGutter = T, X.style.overflowY = "hidden", X.style.overflowX = "hidden";
      return;
    }
    Object.assign(r.style, {
      scrollbarGutter: T,
      overflowY: "hidden",
      overflowX: "hidden"
    }), (g || s) && (r.style.overflowY = "scroll"), (l || v) && (r.style.overflowX = "scroll"), Object.assign(t.style, {
      position: "relative",
      height: U || S ? `calc(100dvh - ${U + S}px)` : "100dvh",
      width: P || C ? `calc(100vw - ${P + C}px)` : "100vw",
      boxSizing: "border-box",
      overflow: "hidden",
      scrollBehavior: "unset"
    }), t.scrollTop = i, t.scrollLeft = c, r.setAttribute("data-base-ui-scroll-locked", ""), r.style.scrollBehavior = "unset";
  }
  function M() {
    Object.assign(r.style, _e), Object.assign(t.style, Je), m || (r.scrollTop = i, r.scrollLeft = c, r.removeAttribute("data-base-ui-scroll-locked"), r.style.scrollBehavior = Qe);
  }
  function x() {
    M(), E.request(A);
  }
  A();
  const h = B(o, "resize", x);
  return () => {
    E.cancel(), M(), typeof o.removeEventListener == "function" && h();
  };
}
var Bt = class {
  lockCount = 0;
  restore = null;
  timeoutLock = Ye.create();
  timeoutUnlock = Ye.create();
  acquire(e) {
    return this.lockCount += 1, this.lockCount === 1 && this.restore === null && this.timeoutLock.start(0, () => this.lock(e)), this.release;
  }
  release = () => {
    this.lockCount -= 1, this.lockCount === 0 && this.restore && this.timeoutUnlock.start(0, this.unlock);
  };
  unlock = () => {
    this.lockCount === 0 && this.restore && (this.restore?.(), this.restore = null);
  };
  lock(e) {
    if (this.lockCount === 0 || this.restore !== null) return;
    const n = L(e).documentElement, r = ie(n).getComputedStyle(n).overflowY;
    if (r === "hidden" || r === "clip") {
      this.restore = Ze;
      return;
    }
    const t = rt || !Dt(e);
    this.restore = t ? Yt(e) : Nt(e);
  }
}, Ht = new Bt();
function dr(e = !0, n = null) {
  J(() => {
    if (e)
      return Ht.acquire(n);
  }, [e, n]);
}
export {
  ur as a,
  Wt as i,
  fr as n,
  cr as o,
  ar as r,
  me as s,
  dr as t
};

//# sourceMappingURL=useScrollLock.js.map