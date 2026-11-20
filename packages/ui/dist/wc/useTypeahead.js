import { a as Ve } from "./rolldown-runtime.js";
import { i as _e } from "./vendor/react.js";
import { f as Oe } from "./floating-ui.utils.dom.js";
import { n as N, t as V } from "./useIsoLayoutEffect.js";
import { r as We } from "./useRenderElement.js";
import { D as qe, E as He } from "./popupStateMapping.js";
import { t as Q } from "./useValueAsRef.js";
import { t as be } from "./owner.js";
import { n as Ae } from "./useAnimationFrame.js";
import { n as ve } from "./useTimeout.js";
import { M as ze, N as L, a as Ge, i as le, j as Be, o as Te, r as Pe, s as Ue, t as oe } from "./composite.js";
import { i as Ye, n as Fe, r as Le, t as $e } from "./constants.js";
import { n as J, r as je, t as me } from "./shadowDom.js";
import { o as Qe, t as Je } from "./element.js";
import { c as Xe, g as Se, t as de } from "./createBaseUIEventDetails.js";
import { s as Ze } from "./useScrollLock.js";
var i = /* @__PURE__ */ Ve(_e(), 1), er = "Escape";
function ce(u, g, o) {
  switch (u) {
    case "vertical":
      return g;
    case "horizontal":
      return o;
    default:
      return g || o;
  }
}
function ue(u, g) {
  return ce(g, u === "ArrowUp" || u === "ArrowDown", u === "ArrowLeft" || u === "ArrowRight");
}
function ge(u, g, o) {
  return ce(g, u === "ArrowDown", o ? u === "ArrowLeft" : u === "ArrowRight") || u === "Enter" || u === " " || u === "";
}
function rr(u, g, o) {
  return ce(g, o ? u === Fe : u === Le, u === $e);
}
function tr(u, g, o, w) {
  const P = o ? u === Le : u === Fe, x = u === Ye;
  return g === "both" || g === "horizontal" && w ? u === er : ce(g, P, x);
}
function yr(u, g) {
  const { listRef: o, activeIndex: w, onNavigate: P = () => {
  }, enabled: x = !0, selectedIndex: C = null, allowEscape: S = !1, loopFocus: q = !1, nested: F = !1, rtl: p = !1, virtual: a = !1, focusItemOnOpen: y = "auto", focusItemOnHover: D = !0, openOnArrowKeyDown: f = !0, disabledIndices: I = void 0, orientation: c = "vertical", parentOrientation: X, id: G, resetOnPointerLeave: B = !0, externalTree: R, grid: K } = g, H = K != null, E = "rootStore" in u ? u.rootStore : u, l = E.useState("open"), M = E.useState("floatingElement"), O = E.useState("domReferenceElement"), v = E.context.dataRef, m = Je(M), A = Qe(O), _ = Q(m), U = He(), k = qe(R), b = i.useRef(y), t = i.useRef(C ?? -1), W = i.useRef(null), z = i.useRef(!0), d = N((e) => {
    P(t.current === -1 ? null : t.current, e);
  }), Y = i.useRef(!!M), pe = i.useRef(l), T = i.useRef(!1), Z = i.useRef(!1), se = i.useRef(null), Ce = Q(I), ee = Q(l), $ = Q(C), Re = Q(B), De = Ae(), Ee = Ae(), ie = N(() => {
    function e(r) {
      a ? k?.events.emit("virtualfocus", r) : se.current = Ze(r, {
        sync: T.current,
        preventScroll: !0
      });
    }
    const n = o.current[t.current], s = Z.current;
    n && e(n), (T.current ? (r) => r() : (r) => De.request(r))(() => {
      const r = o.current[t.current] || n;
      r && (n || e(r), fe && (s || !z.current) && r.scrollIntoView?.({
        block: "nearest",
        inline: "nearest"
      }));
    });
  });
  V(() => {
    v.current.orientation = c;
  }, [v, c]), V(() => {
    x && (l && M ? (t.current = C ?? -1, b.current && C != null && (Z.current = !0, d())) : Y.current && (t.current = -1, d()));
  }, [
    x,
    l,
    M,
    C,
    d
  ]), V(() => {
    if (x) {
      if (!l) {
        T.current = !1;
        return;
      }
      if (M)
        if (w == null) {
          if (T.current = !1, $.current != null) return;
          if (Y.current && (t.current = -1, ie()), (!pe.current || !Y.current) && b.current && (W.current != null || b.current === !0 && W.current == null)) {
            let e = 0;
            const n = () => {
              o.current[0] == null ? (e < 2 && (e ? (s) => Ee.request(s) : queueMicrotask)(n), e += 1) : (t.current = W.current == null || ge(W.current, c, p) || F ? le(o) : Pe(o), W.current = null, d());
            };
            n();
          }
        } else Te(o.current, w) || (t.current = w, ie(), Z.current = !1);
    }
  }, [
    x,
    l,
    M,
    w,
    $,
    F,
    o,
    c,
    p,
    d,
    ie,
    Ee
  ]), V(() => {
    if (!x || M || !k || a || !Y.current) return;
    const e = k.nodesRef.current, n = e.find((h) => h.id === U)?.context?.elements.floating, s = me(be(O ?? n ?? null)), r = e.some((h) => h.context && J(h.context.elements.floating, s));
    n && !r && z.current && n.focus({ preventScroll: !0 });
  }, [
    x,
    M,
    O,
    k,
    U,
    a
  ]), V(() => {
    pe.current = l, Y.current = !!M;
  }), V(() => {
    l || (W.current = null, b.current = y);
  }, [l, y]);
  const Ie = w != null, ae = N((e) => {
    if (!ee.current) return;
    const n = o.current.indexOf(e.currentTarget);
    n !== -1 && (t.current !== n || w !== n) && (t.current = n, d(e));
  }), re = N(() => X ?? k?.nodesRef.current.find((e) => e.id === U)?.context?.dataRef?.current.orientation), ye = N(() => le(o, Ce.current)), j = N((e) => {
    if (z.current = !1, T.current = !0, e.which === 229 || !ee.current && e.currentTarget === _.current) return;
    if (F && tr(e.key, c, p, H)) {
      ue(e.key, re()) || L(e), E.setOpen(!1, de(Se, e.nativeEvent)), Oe(O) && (a ? k?.events.emit("virtualfocus", O) : O.focus());
      return;
    }
    const n = t.current, s = le(o, I), r = Pe(o, I);
    if (A || (e.key === "Home" && (L(e), t.current = s, d(e)), e.key === "End" && (L(e), t.current = r, d(e))), K != null) {
      const h = K(e, t.current, o, c, q, p, I, s, r);
      if (h != null && (t.current = h, d(e)), c === "both") return;
    }
    if (ue(e.key, c)) {
      if (L(e), l && !a && me(e.currentTarget.ownerDocument) === e.currentTarget) {
        t.current = ge(e.key, c, p) ? s : r, d(e);
        return;
      }
      ge(e.key, c, p) ? q ? n >= r ? S && n !== o.current.length ? t.current = -1 : (T.current = !1, t.current = s) : t.current = oe(o.current, {
        startingIndex: n,
        disabledIndices: I
      }) : t.current = Math.min(r, oe(o.current, {
        startingIndex: n,
        disabledIndices: I
      })) : q ? n <= s ? S && n !== -1 ? t.current = o.current.length : (T.current = !1, t.current = r) : t.current = oe(o.current, {
        startingIndex: n,
        decrement: !0,
        disabledIndices: I
      }) : t.current = Math.max(s, oe(o.current, {
        startingIndex: n,
        decrement: !0,
        disabledIndices: I
      })), Te(o.current, t.current) && (t.current = -1), d(e);
    }
  }), fe = i.useMemo(() => ({
    onFocus(e) {
      T.current = !0, ae(e);
    },
    onClick: ({ currentTarget: e }) => e.focus({ preventScroll: !0 }),
    onMouseMove(e) {
      T.current = !0, Z.current = !1, D && ae(e);
    },
    onPointerLeave(e) {
      if (!ee.current || !z.current || e.pointerType === "touch") return;
      T.current = !0;
      const n = e.relatedTarget;
      if (!(!D || o.current.includes(n)) && Re.current && (se.current?.(), se.current = null, t.current = -1, d(e), !a)) {
        const s = _.current, r = me(be(s));
        s && J(s, r) && s.focus({ preventScroll: !0 });
      }
    }
  }), [
    ae,
    ee,
    _,
    D,
    o,
    d,
    Re,
    a
  ]), te = i.useMemo(() => a && l && Ie && { "aria-activedescendant": `${G}-${w}` }, [
    a,
    l,
    Ie,
    G,
    w
  ]), he = i.useMemo(() => ({
    "aria-orientation": c === "both" ? void 0 : c,
    ...A ? {} : te,
    onKeyDown(e) {
      if (e.key === "Tab" && e.shiftKey && l && !a) {
        const n = je(e.nativeEvent);
        if (n && !J(_.current, n)) return;
        L(e), E.setOpen(!1, de(Xe, e.nativeEvent)), Oe(O) && O.focus();
        return;
      }
      j(e);
    },
    onPointerMove() {
      z.current = !0;
    }
  }), [
    te,
    j,
    _,
    c,
    A,
    E,
    l,
    a,
    O
  ]), ne = i.useMemo(() => {
    function e(r) {
      E.setOpen(!0, de(Se, r.nativeEvent, r.currentTarget));
    }
    function n(r) {
      y === "auto" && Be(r.nativeEvent) && (b.current = !a);
    }
    function s(r) {
      b.current = y, y === "auto" && ze(r.nativeEvent) && (b.current = !0);
    }
    return {
      onKeyDown(r) {
        const h = E.select("open");
        z.current = !1;
        const Ke = r.key.startsWith("Arrow"), xe = rr(r.key, re(), p), Me = ue(r.key, c), ke = (F ? xe : Me) || r.key === "Enter" || r.key.trim() === "";
        if (a && h) return j(r);
        if (!(!h && !f && Ke)) {
          if (ke) {
            const Ne = ue(r.key, re());
            W.current = F && Ne ? null : r.key;
          }
          if (F) {
            xe && (L(r), h ? (t.current = ye(), d(r)) : e(r));
            return;
          }
          Me && ($.current != null && (t.current = $.current), L(r), !h && f ? e(r) : j(r), h && d(r));
        }
      },
      onFocus(r) {
        E.select("open") && !a && (t.current = -1, d(r));
      },
      onPointerDown: s,
      onPointerEnter: s,
      onMouseDown: n,
      onClick: n
    };
  }, [
    j,
    y,
    ye,
    F,
    d,
    E,
    f,
    c,
    re,
    p,
    $,
    a
  ]), we = i.useMemo(() => ({
    ...te,
    ...ne
  }), [te, ne]);
  return i.useMemo(() => x ? {
    reference: we,
    floating: he,
    item: fe,
    trigger: ne
  } : {}, [
    x,
    we,
    he,
    ne,
    fe
  ]);
}
function hr(u, g) {
  const { listRef: o, elementsRef: w, activeIndex: P, onMatch: x, disabledIndices: C, onTyping: S, enabled: q = !0, resetMs: F = 750, selectedIndex: p = null } = g, a = "rootStore" in u ? u.rootStore : u, y = a.useState("open"), D = ve(), f = i.useRef(""), I = i.useRef(p ?? P ?? -1), c = i.useRef(null), X = N((R) => {
    function K(m) {
      const A = w?.current[m];
      return !A || Ge(A);
    }
    function H(m) {
      return K(m) ? C == null || !Ue(We, m, C) : !1;
    }
    function E(m, A, _ = 0) {
      if (m.length === 0) return -1;
      const U = (_ % m.length + m.length) % m.length, k = A.toLowerCase();
      for (let b = 0; b < m.length; b += 1) {
        const t = (U + b) % m.length;
        if (!(!m[t]?.toLowerCase().startsWith(k) || !H(t)))
          return t;
      }
      return -1;
    }
    const l = o.current;
    if (f.current.length > 0 && R.key === " " && (L(R), S?.(!0)), f.current.length > 0 && f.current[0] !== " " && E(l, f.current) === -1 && R.key !== " " && S?.(!1), l == null || R.key.length !== 1 || R.ctrlKey || R.metaKey || R.altKey) return;
    y && R.key !== " " && (L(R), S?.(!0));
    const M = f.current === "";
    M && (I.current = p ?? P ?? -1), l.every((m, A) => m && H(A) ? m[0]?.toLowerCase() !== m[1]?.toLowerCase() : !0) && f.current === R.key && (f.current = "", I.current = c.current), f.current += R.key, D.start(F, () => {
      f.current = "", I.current = c.current, S?.(!1);
    });
    const O = ((M ? p ?? P ?? -1 : I.current) ?? 0) + 1, v = E(l, f.current, O);
    v !== -1 ? (x?.(v), c.current = v) : R.key !== " " && (f.current = "", S?.(!1));
  }), G = N((R) => {
    const K = R.relatedTarget, H = a.select("domReferenceElement"), E = a.select("floatingElement");
    J(H, K) || J(E, K) || (D.clear(), f.current = "", I.current = c.current, S?.(!1));
  });
  V(() => {
    !y && p !== null || (D.clear(), c.current = null, f.current !== "" && (f.current = ""));
  }, [
    y,
    p,
    D
  ]), V(() => {
    y && f.current === "" && (I.current = p ?? P ?? -1);
  }, [
    y,
    p,
    P
  ]);
  const B = i.useMemo(() => ({
    onKeyDown: X,
    onBlur: G
  }), [X, G]);
  return i.useMemo(() => q ? {
    reference: B,
    floating: B
  } : {}, [q, B]);
}
export {
  yr as n,
  hr as t
};

//# sourceMappingURL=useTypeahead.js.map