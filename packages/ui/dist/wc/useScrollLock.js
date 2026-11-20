import { a as pt } from "./rolldown-runtime.js";
import { i as mt, t as bt } from "./vendor/react.js";
import { a as we, f as U, g as ht, h as Re, l as ue } from "./floating-ui.utils.dom.js";
import { n as ie, t as J } from "./useIsoLayoutEffect.js";
import { a as Ze, i as gt, s as Ae } from "./useRenderElement.js";
import { B as yt, D as vt, G as ke, I as Me, J as Pe, K as et, L as Le, R as We, V as wt, W as De, j as Rt, q as Ge, z as kt } from "./popupStateMapping.js";
import { t as oe } from "./useValueAsRef.js";
import { t as L } from "./owner.js";
import { t as q } from "./addEventListener.js";
import { n as tt, t as Et } from "./useAnimationFrame.js";
import { n as ye, t as Ye } from "./useTimeout.js";
import { I as rt, M as Tt, N as St, a as xt, j as Ct, k as Ne } from "./composite.js";
import { n as nt } from "./engine.js";
import { n as w, r as ee, t as _ } from "./shadowDom.js";
import { o as qe, s as ot, t as Be } from "./element.js";
import { T as Ft, c as Ot, t as st } from "./createBaseUIEventDetails.js";
import { o as $ } from "./useOpenChangeComplete.js";
import { t as It } from "./useValueChanged.js";
var y = /* @__PURE__ */ pt(mt(), 1), se = 0;
function be(e, n = {}) {
  const { preventScroll: r = !1, sync: t = !1, shouldFocus: o } = n;
  cancelAnimationFrame(se);
  function l() {
    o && !o() || e?.focus({ preventScroll: r });
  }
  if (t)
    return l(), Ze;
  const u = requestAnimationFrame(l);
  return se = u, () => {
    se === u && (cancelAnimationFrame(u), se = 0);
  };
}
var he = {
  inert: /* @__PURE__ */ new WeakMap(),
  "aria-hidden": /* @__PURE__ */ new WeakMap()
}, He = "data-base-ui-inert", ve = {
  inert: /* @__PURE__ */ new WeakSet(),
  "aria-hidden": /* @__PURE__ */ new WeakSet()
}, Z = /* @__PURE__ */ new WeakMap(), ge = 0;
function At(e) {
  return ve[e];
}
function it(e) {
  return e ? ht(e) ? e.host : it(e.parentNode) : null;
}
var Ve = (e, n) => n.map((r) => {
  if (e.contains(r)) return r;
  const t = it(r);
  return e.contains(t) ? t : null;
}).filter((r) => r != null), Xe = (e) => {
  const n = /* @__PURE__ */ new Set();
  return e.forEach((r) => {
    let t = r;
    for (; t && !n.has(t); )
      n.add(t), t = t.parentNode;
  }), n;
}, je = (e, n, r) => {
  const t = [], o = (l) => {
    !l || r.has(l) || Array.from(l.children).forEach((u) => {
      we(u) !== "script" && (n.has(u) ? o(u) : t.push(u));
    });
  };
  return o(e), t;
};
function Mt(e, n, r, t, { mark: o = !0 }) {
  let l = null;
  t ? l = "inert" : r && (l = "aria-hidden");
  let u = null, m = null;
  const T = Ve(n, e), A = o ? je(n, Xe(T), new Set(T)) : [], M = [], x = [];
  if (l) {
    const h = he[l], R = At(l);
    m = R, u = h;
    const W = Ve(n, Array.from(n.querySelectorAll("[aria-live]"))), E = T.concat(W);
    je(n, Xe(E), new Set(E)).forEach((g) => {
      const i = g.getAttribute(l), s = i !== null && i !== "false", v = (h.get(g) || 0) + 1;
      h.set(g, v), M.push(g), v === 1 && s && R.add(g), s || g.setAttribute(l, l === "inert" ? "" : "true");
    });
  }
  return o && A.forEach((h) => {
    const R = (Z.get(h) || 0) + 1;
    Z.set(h, R), x.push(h), R === 1 && h.setAttribute(He, "");
  }), ge += 1, () => {
    u && M.forEach((h) => {
      const R = (u.get(h) || 0) - 1;
      u.set(h, R), R || (!m?.has(h) && l && h.removeAttribute(l), m?.delete(h));
    }), o && x.forEach((h) => {
      const R = (Z.get(h) || 0) - 1;
      Z.set(h, R), R || h.removeAttribute(He);
    }), ge -= 1, ge || (he.inert = /* @__PURE__ */ new WeakMap(), he["aria-hidden"] = /* @__PURE__ */ new WeakMap(), ve.inert = /* @__PURE__ */ new WeakSet(), ve["aria-hidden"] = /* @__PURE__ */ new WeakSet(), Z = /* @__PURE__ */ new WeakMap());
  };
}
function _e(e, n = {}) {
  const { ariaHidden: r = !1, inert: t = !1, mark: o = !0 } = n, l = L(e[0]).body;
  return Mt(e, l, r, t, { mark: o });
}
var le = bt();
function Pt(e, n) {
  const r = ue(ee(e));
  return e instanceof r.KeyboardEvent ? "keyboard" : e instanceof r.FocusEvent ? n || "keyboard" : "pointerType" in e ? e.pointerType || "keyboard" : "touches" in e ? "touch" : e instanceof r.MouseEvent ? n || (e.detail === 0 ? "keyboard" : "mouse") : "";
}
var Lt = 20, z = [];
function Ee() {
  z = z.filter((e) => e.deref()?.isConnected);
}
function $e(e) {
  Ee(), e && we(e) !== "body" && (z.push(new WeakRef(e)), z.length > Lt && (z = z.slice(-20)));
}
function ze() {
  return Ee(), z[z.length - 1]?.deref();
}
function Wt(e) {
  return e ? ke(e) ? e : et(e)[0] || e : null;
}
function Ke(e) {
  if (e.hasAttribute("tabindex") && !e.hasAttribute("data-tabindex") || !e.getAttribute("role")?.includes("dialog")) return;
  const n = kt(e).filter((t) => {
    const o = t.getAttribute("data-tabindex") || "";
    return ke(t) || t.hasAttribute("data-tabindex") && !o.startsWith("-");
  }), r = e.getAttribute("tabindex");
  n.length === 0 ? r !== "0" && (e.setAttribute("tabindex", "0"), e.setAttribute("data-tabindex", "0")) : (r !== "-1" || e.hasAttribute("data-tabindex") && e.getAttribute("data-tabindex") !== "-1") && (e.setAttribute("tabindex", "-1"), e.setAttribute("data-tabindex", "-1"));
}
function fr(e) {
  const { context: n, children: r, disabled: t = !1, initialFocus: o = !0, returnFocus: l = !0, restoreFocus: u = !1, modal: m = !0, closeOnFocusOut: T = !0, openInteractionType: A = "", nextFocusableElement: M, previousFocusableElement: x, beforeContentFocusGuardRef: h, externalTree: R, getInsideElements: W } = e, E = "rootStore" in n ? n.rootStore : n, g = E.useState("open"), i = E.useState("domReferenceElement"), s = E.useState("floatingElement"), { events: v, dataRef: C } = E.context, S = ie(() => C.current.floatingContext?.nodeId), K = o === !1, P = qe(i) && K, V = oe(o), ce = oe(l), te = oe(A), Te = oe(g), B = vt(R), b = Rt(), H = y.useRef(!1), Q = y.useRef(!1), ae = y.useRef(!1), Se = y.useRef(null), xe = y.useRef(""), fe = y.useRef(""), de = y.useRef(null), pe = y.useRef(null), lt = Ae(de, h, b?.beforeInsideRef), ut = Ae(pe, b?.afterInsideRef), Ce = ye(), re = ye(), Fe = tt(), ct = b != null, f = Be(s), X = ie((a = f) => a ? et(a) : []), j = ie(() => W?.().filter((a) => a != null) ?? []);
  y.useEffect(() => {
    if (t || !m) return;
    function a(k) {
      k.key === "Tab" && w(f, _(L(f))) && X().length === 0 && !P && St(k);
    }
    return q(L(f), "keydown", a);
  }, [
    t,
    f,
    m,
    P,
    X
  ]), y.useEffect(() => {
    if (t || !g) return;
    const a = L(f);
    function k() {
      ae.current = !1;
    }
    function D(F) {
      const c = ee(F), p = j();
      ae.current = !(w(s, c) || w(i, c) || w(b?.portalNode, c) || p.some((d) => d === c || w(d, c))), fe.current = F.pointerType || "keyboard", c?.closest("[data-base-ui-click-trigger]") && (Q.current = !0, re.start(0, () => {
        Q.current = !1;
      }));
    }
    function O() {
      fe.current = "keyboard";
    }
    return Pe(q(a, "pointerdown", D, !0), q(a, "pointerup", k, !0), q(a, "pointercancel", k, !0), q(a, "keydown", O, !0), k);
  }, [
    t,
    s,
    i,
    f,
    g,
    b,
    re,
    j
  ]), y.useEffect(() => {
    if (t || !T) return;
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
      m && d == null && Y != null && w(s, Y) && $e(Y), queueMicrotask(() => {
        const N = S(), ne = E.context.triggerElements, at = j(), ft = d?.hasAttribute(Me("focus-guard")) && [
          de.current,
          pe.current,
          b?.beforeInsideRef.current,
          b?.afterInsideRef.current,
          b?.beforeOutsideRef.current,
          b?.afterOutsideRef.current,
          $(x),
          $(M)
        ].includes(d), dt = !(w(i, d) || w(s, d) || w(d, s) || w(b?.portalNode, d) || at.some((I) => I === d || w(I, d)) || d != null && ne.hasElement(d) || ne.hasMatchingElement((I) => w(I, d)) || ft || B && (We(B.nodesRef.current, N).find((I) => w(I.context?.elements.floating, d) || w(I.context?.elements.domReference, d)) || Le(B.nodesRef.current, N).find((I) => [I.context?.elements.floating, Be(I.context?.elements.floating)].includes(d) || I.context?.elements.domReference === d)));
        if (G === i && f && Ke(f), u && G !== i && !xt(Y) && _(a) === a.body) {
          if (U(f) && (f.focus(), u === "popup")) {
            Fe.request(() => {
              f.focus();
            });
            return;
          }
          const I = X(), me = Se.current, Ie = (me && I.includes(me) ? me : null) || I[I.length - 1] || f;
          U(Ie) && Ie.focus();
        }
        if (C.current.insideReactTree) {
          C.current.insideReactTree = !1;
          return;
        }
        (P || !m) && d && dt && !Q.current && (P || d !== ze()) && (H.current = !0, E.setOpen(!1, st(Ot, p)));
      });
    }
    function F() {
      ae.current || (C.current.insideReactTree = !0, Ce.start(0, () => {
        C.current.insideReactTree = !1;
      }));
    }
    const c = U(i) ? i : null;
    if (!(!s && !c))
      return Pe(c && q(c, "focusout", O), c && q(c, "pointerdown", k), s && q(s, "focusin", D), s && q(s, "focusout", O), s && b && q(s, "focusout", F, !0));
  }, [
    t,
    i,
    s,
    f,
    m,
    B,
    b,
    E,
    T,
    u,
    X,
    P,
    S,
    C,
    Ce,
    re,
    Fe,
    M,
    x,
    j
  ]), y.useEffect(() => {
    if (t || !s || !g) return;
    const a = Array.from(b?.portalNode?.querySelectorAll(`[${Me("portal")}]`) || []), k = (B ? Le(B.nodesRef.current, S()) : []).find((F) => qe(F.context?.elements.domReference || null))?.context?.elements.domReference, D = _e([
      s,
      ...a,
      de.current,
      pe.current,
      b?.beforeOutsideRef.current,
      b?.afterOutsideRef.current,
      ...j(),
      k,
      $(x),
      $(M),
      P ? i : null
    ].filter((F) => F != null), {
      ariaHidden: m || P,
      mark: !1
    }), O = _e([s, ...a].filter((F) => F != null));
    return () => {
      O(), D();
    };
  }, [
    g,
    t,
    i,
    s,
    m,
    b,
    P,
    B,
    S,
    M,
    x,
    j
  ]), J(() => {
    if (!g || t || !U(f)) return;
    const a = L(f), k = _(a);
    queueMicrotask(() => {
      const D = V.current, O = typeof D == "function" ? D(te.current || "") : D;
      if (O === void 0 || O === !1 || w(f, k)) return;
      let F = null;
      const c = () => (F == null && (F = X(f)), F[0] || f);
      let p;
      O === !0 || O === null ? p = c() : p = $(O), p = p || c();
      const d = w(f, _(a));
      be(p, {
        preventScroll: p === f,
        shouldFocus() {
          if (!Te.current) return !1;
          if (d) return !0;
          const G = _(a);
          return !(G !== p && w(f, G));
        }
      });
    });
  }, [
    t,
    g,
    f,
    X,
    V,
    te,
    Te
  ]), J(() => {
    if (t || !f) return;
    const a = L(f), k = _(a), D = te.current == null;
    $e(k);
    function O(c) {
      if (c.open || (xe.current = Pt(c.nativeEvent, fe.current)), c.reason === "trigger-hover" && c.nativeEvent.type === "mouseleave" && (H.current = !0), c.reason === "outside-press")
        if (c.nested) H.current = !1;
        else if (Ct(c.nativeEvent) || Tt(c.nativeEvent)) H.current = !1;
        else {
          let p = !1;
          L(f).createElement("div").focus({ get preventScroll() {
            return p = !0, !1;
          } }), p ? H.current = !1 : H.current = !0;
        }
    }
    v.on("openchange", O);
    function F() {
      const c = ce.current;
      let p = typeof c == "function" ? c(xe.current) : c;
      if (p === void 0 || p === !1) return null;
      p === null && (p = !0);
      const d = i?.isConnected ? i : null, G = k?.isConnected && we(k) !== "body" ? k : null;
      let Y = D ? G || d : d || G;
      return Y || (Y = ze() || null), typeof p == "boolean" ? Y : $(p) || Y || null;
    }
    return () => {
      v.off("openchange", O);
      const c = _(a), p = j(), d = w(s, c) || p.some((N) => N === c || w(N, c)) || B && We(B.nodesRef.current, S(), !1).some((N) => w(N.context?.elements.floating, c)), G = ce.current, Y = F();
      queueMicrotask(() => {
        const N = Wt(Y), ne = typeof G != "boolean";
        G && !H.current && U(N) && (!(!ne && N !== c && c !== a.body) || d) && N.focus({ preventScroll: !0 }), H.current = !1;
      });
    };
  }, [
    t,
    s,
    f,
    ce,
    te,
    v,
    B,
    i,
    S,
    j
  ]), J(() => {
    if (!nt || g || !s) return;
    const a = _(L(s));
    !U(a) || !ot(a) || w(s, a) && a.blur();
  }, [g, s]), J(() => {
    if (!(t || !b))
      return b.setFocusManagerState({
        modal: m,
        closeOnFocusOut: T,
        open: g,
        onOpenChange: E.setOpen,
        domReference: i
      }), () => {
        b.setFocusManagerState(null);
      };
  }, [
    t,
    b,
    m,
    g,
    E,
    T,
    i
  ]), J(() => {
    if (!(t || !f))
      return Ke(f), () => {
        queueMicrotask(Ee);
      };
  }, [t, f]);
  const Oe = !t && (m ? !P : !0) && (ct || m);
  return /* @__PURE__ */ (0, le.jsxs)(y.Fragment, { children: [
    Oe && /* @__PURE__ */ (0, le.jsx)(Ge, {
      "data-type": "inside",
      ref: lt,
      onFocus: (a) => {
        if (m) {
          const k = X();
          be(k[k.length - 1]);
        } else b?.portalNode && (H.current = !1, De(a, b.portalNode) ? yt(i)?.focus() : $(x ?? b.beforeOutsideRef)?.focus());
      }
    }),
    r,
    Oe && /* @__PURE__ */ (0, le.jsx)(Ge, {
      "data-type": "inside",
      ref: ut,
      onFocus: (a) => {
        m ? be(X()[0]) : b?.portalNode && (T && (H.current = !0), De(a, b.portalNode) ? wt(i)?.focus() : $(M ?? b.afterOutsideRef)?.focus());
      }
    })
  ] });
}
function dr(e, n = {}) {
  const { enabled: r = !0, event: t = "click", toggle: o = !0, ignoreMouse: l = !1, stickIfOpen: u = !0, touchOpenDelay: m = 0, reason: T = Ft } = n, A = "rootStore" in e ? e.rootStore : e, M = A.context.dataRef, x = y.useRef(void 0), h = tt(), R = ye(), W = y.useMemo(() => {
    function E(i, s, v, C) {
      const S = st(T, s, v);
      i && C === "touch" && m > 0 ? R.start(m, () => {
        A.setOpen(!0, S);
      }) : A.setOpen(i, S);
    }
    function g(i, s, v) {
      const C = M.current.openEvent, S = A.select("domReferenceElement") !== s;
      return i && S || !i || !o ? !0 : C && u ? !v(C.type) : !1;
    }
    return {
      onPointerDown(i) {
        x.current = i.pointerType;
      },
      onMouseDown(i) {
        const s = x.current, v = i.nativeEvent, C = A.select("open");
        if (i.button !== 0 || t === "click" || Ne(s, !0) && l) return;
        const S = g(C, i.currentTarget, (V) => V === "click" || V === "mousedown"), K = ee(v);
        if (ot(K)) {
          E(S, v, K, s);
          return;
        }
        const P = i.currentTarget;
        h.request(() => {
          E(S, v, P, s);
        });
      },
      onClick(i) {
        if (t === "mousedown-only") return;
        const s = x.current;
        if (t === "mousedown" && s) {
          x.current = void 0;
          return;
        }
        Ne(s, !0) && l || E(g(A.select("open"), i.currentTarget, (v) => v === "click" || v === "mousedown" || v === "keydown" || v === "keyup"), i.nativeEvent, i.currentTarget, s);
      },
      onKeyDown() {
        x.current = void 0;
      }
    };
  }, [
    M,
    t,
    l,
    T,
    A,
    u,
    o,
    h,
    R,
    m
  ]);
  return y.useMemo(() => r ? { reference: W } : gt, [r, W]);
}
function Dt(e) {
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
function Gt(e, n) {
  const { onClick: r, onPointerDown: t } = Dt(ie((o, l) => {
    (typeof e == "function" ? e() : e) || n(l || (rt ? "touch" : ""));
  }));
  return y.useMemo(() => ({
    onClick: r,
    onPointerDown: t
  }), [r, t]);
}
function pr(e) {
  const [n, r] = y.useState(null), t = Gt(e, r);
  return It(e, (o) => {
    o && !e && r(null);
  }), y.useMemo(() => ({
    openMethod: n,
    triggerProps: t
  }), [n, t]);
}
var mr = /* @__PURE__ */ y.forwardRef(function(n, r) {
  const { cutout: t, ...o } = n;
  let l;
  if (t) {
    const u = t.getBoundingClientRect();
    l = `polygon(0% 0%,100% 0%,100% 100%,0% 100%,0% 0%,${u.left}px ${u.top}px,${u.left}px ${u.bottom}px,${u.right}px ${u.bottom}px,${u.right}px ${u.top}px,${u.left}px ${u.top}px)`;
  }
  return /* @__PURE__ */ (0, le.jsx)("div", {
    ref: r,
    role: "presentation",
    "data-base-ui-inert": "",
    ...o,
    style: {
      position: "fixed",
      inset: 0,
      userSelect: "none",
      WebkitUserSelect: "none",
      clipPath: l
    }
  });
}), Ue = {}, Je = {}, Qe = "";
function Yt(e) {
  if (typeof document > "u") return !1;
  const n = L(e);
  return ue(n).innerWidth - n.documentElement.clientWidth > 0;
}
function Nt(e) {
  if (!(typeof CSS < "u" && CSS.supports && CSS.supports("scrollbar-gutter", "stable")) || typeof document > "u") return !1;
  const n = L(e), r = n.documentElement, t = n.body, o = Re(r) ? r : t, l = o.style.overflowY, u = r.style.scrollbarGutter;
  r.style.scrollbarGutter = "stable", o.style.overflowY = "scroll";
  const m = o.offsetWidth;
  o.style.overflowY = "hidden";
  const T = o.offsetWidth;
  return o.style.overflowY = l, r.style.scrollbarGutter = u, m === T;
}
function qt(e) {
  const n = L(e), r = n.documentElement, t = n.body, o = Re(r) ? r : t, l = {
    overflowY: o.style.overflowY,
    overflowX: o.style.overflowX
  };
  return Object.assign(o.style, {
    overflowY: "hidden",
    overflowX: "hidden"
  }), () => {
    Object.assign(o.style, l);
  };
}
function Bt(e) {
  const n = L(e), r = n.documentElement, t = n.body, o = ue(r);
  let l = 0, u = 0, m = !1;
  const T = Et.create();
  if (nt && (o.visualViewport?.scale ?? 1) !== 1) return () => {
  };
  function A() {
    const R = o.getComputedStyle(r), W = o.getComputedStyle(t), E = (R.scrollbarGutter || "").includes("both-edges") ? "stable both-edges" : "stable";
    l = r.scrollTop, u = r.scrollLeft, Ue = {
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
    const g = r.scrollHeight > r.clientHeight, i = r.scrollWidth > r.clientWidth, s = R.overflowY === "scroll" || W.overflowY === "scroll", v = R.overflowX === "scroll" || W.overflowX === "scroll", C = Math.max(0, o.innerWidth - t.clientWidth), S = Math.max(0, o.innerHeight - t.clientHeight), K = parseFloat(W.marginTop) + parseFloat(W.marginBottom), P = parseFloat(W.marginLeft) + parseFloat(W.marginRight), V = Re(r) ? r : t;
    if (m = Nt(e), m) {
      r.style.scrollbarGutter = E, V.style.overflowY = "hidden", V.style.overflowX = "hidden";
      return;
    }
    Object.assign(r.style, {
      scrollbarGutter: E,
      overflowY: "hidden",
      overflowX: "hidden"
    }), (g || s) && (r.style.overflowY = "scroll"), (i || v) && (r.style.overflowX = "scroll"), Object.assign(t.style, {
      position: "relative",
      height: K || S ? `calc(100dvh - ${K + S}px)` : "100dvh",
      width: P || C ? `calc(100vw - ${P + C}px)` : "100vw",
      boxSizing: "border-box",
      overflow: "hidden",
      scrollBehavior: "unset"
    }), t.scrollTop = l, t.scrollLeft = u, r.setAttribute("data-base-ui-scroll-locked", ""), r.style.scrollBehavior = "unset";
  }
  function M() {
    Object.assign(r.style, Ue), Object.assign(t.style, Je), m || (r.scrollTop = l, r.scrollLeft = u, r.removeAttribute("data-base-ui-scroll-locked"), r.style.scrollBehavior = Qe);
  }
  function x() {
    M(), T.request(A);
  }
  A();
  const h = q(o, "resize", x);
  return () => {
    T.cancel(), M(), typeof o.removeEventListener == "function" && h();
  };
}
var Ht = class {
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
    const n = L(e).documentElement, r = ue(n).getComputedStyle(n).overflowY;
    if (r === "hidden" || r === "clip") {
      this.restore = Ze;
      return;
    }
    const t = rt || !Yt(e);
    this.restore = t ? qt(e) : Bt(e);
  }
}, Vt = new Ht();
function br(e = !0, n = null) {
  J(() => {
    if (e)
      return Vt.acquire(n);
  }, [e, n]);
}
export {
  dr as a,
  Gt as i,
  mr as n,
  fr as o,
  pr as r,
  be as s,
  br as t
};

//# sourceMappingURL=useScrollLock.js.map