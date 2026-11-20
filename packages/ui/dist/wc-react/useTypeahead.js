import { f as Me } from "./floating-ui.utils.dom.js";
import { n as N, t as V } from "./useIsoLayoutEffect.js";
import { r as Ve } from "./useRenderElement.js";
import { D as We, E as _e } from "./popupStateMapping.js";
import { t as Q } from "./useValueAsRef.js";
import { t as be } from "./owner.js";
import { n as Ae } from "./useAnimationFrame.js";
import { n as qe } from "./useTimeout.js";
import { M as He, N as L, a as ze, i as le, j as Ge, o as Te, r as Pe, s as $e, t as oe } from "./composite.js";
import { i as ve, n as Se, r as Le, t as Be } from "./constants.js";
import { n as J, r as Ue, t as me } from "./shadowDom.js";
import { o as Ye, t as je } from "./element.js";
import { c as Qe, g as Fe, t as de } from "./createBaseUIEventDetails.js";
import { s as Je } from "./useScrollLock.js";
import * as i from "react";
var Xe = "Escape";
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
function Ze(u, g, o) {
  return ce(g, o ? u === Se : u === Le, u === Be);
}
function er(u, g, o, w) {
  const P = o ? u === Le : u === Se, x = u === ve;
  return g === "both" || g === "horizontal" && w ? u === Xe : ce(g, P, x);
}
function pr(u, g) {
  const { listRef: o, activeIndex: w, onNavigate: P = () => {
  }, enabled: x = !0, selectedIndex: C = null, allowEscape: F = !1, loopFocus: q = !1, nested: S = !1, rtl: p = !1, virtual: a = !1, focusItemOnOpen: y = "auto", focusItemOnHover: D = !0, openOnArrowKeyDown: f = !0, disabledIndices: I = void 0, orientation: c = "vertical", parentOrientation: X, id: $, resetOnPointerLeave: v = !0, externalTree: R, grid: K } = g, H = K != null, E = "rootStore" in u ? u.rootStore : u, l = E.useState("open"), O = E.useState("floatingElement"), M = E.useState("domReferenceElement"), z = E.context.dataRef, m = je(O), A = Ye(M), W = Q(m), B = _e(), k = We(R), b = i.useRef(y), t = i.useRef(C ?? -1), _ = i.useRef(null), G = i.useRef(!0), d = N((e) => {
    P(t.current === -1 ? null : t.current, e);
  }), U = i.useRef(!!O), pe = i.useRef(l), T = i.useRef(!1), Z = i.useRef(!1), se = i.useRef(null), Ce = Q(I), ee = Q(l), Y = Q(C), Re = Q(v), De = Ae(), Ee = Ae(), ie = N(() => {
    function e(r) {
      a ? k?.events.emit("virtualfocus", r) : se.current = Je(r, {
        sync: T.current,
        preventScroll: !0
      });
    }
    const n = o.current[t.current], s = Z.current;
    n && e(n), (T.current ? (r) => r() : (r) => De.request(r))(() => {
      const r = o.current[t.current] || n;
      r && (n || e(r), fe && (s || !G.current) && r.scrollIntoView?.({
        block: "nearest",
        inline: "nearest"
      }));
    });
  });
  V(() => {
    z.current.orientation = c;
  }, [z, c]), V(() => {
    x && (l && O ? (t.current = C ?? -1, b.current && C != null && (Z.current = !0, d())) : U.current && (t.current = -1, d()));
  }, [
    x,
    l,
    O,
    C,
    d
  ]), V(() => {
    if (x) {
      if (!l) {
        T.current = !1;
        return;
      }
      if (O)
        if (w == null) {
          if (T.current = !1, Y.current != null) return;
          if (U.current && (t.current = -1, ie()), (!pe.current || !U.current) && b.current && (_.current != null || b.current === !0 && _.current == null)) {
            let e = 0;
            const n = () => {
              o.current[0] == null ? (e < 2 && (e ? (s) => Ee.request(s) : queueMicrotask)(n), e += 1) : (t.current = _.current == null || ge(_.current, c, p) || S ? le(o) : Pe(o), _.current = null, d());
            };
            n();
          }
        } else Te(o.current, w) || (t.current = w, ie(), Z.current = !1);
    }
  }, [
    x,
    l,
    O,
    w,
    Y,
    S,
    o,
    c,
    p,
    d,
    ie,
    Ee
  ]), V(() => {
    if (!x || O || !k || a || !U.current) return;
    const e = k.nodesRef.current, n = e.find((h) => h.id === B)?.context?.elements.floating, s = me(be(M ?? n ?? null)), r = e.some((h) => h.context && J(h.context.elements.floating, s));
    n && !r && G.current && n.focus({ preventScroll: !0 });
  }, [
    x,
    O,
    M,
    k,
    B,
    a
  ]), V(() => {
    pe.current = l, U.current = !!O;
  }), V(() => {
    l || (_.current = null, b.current = y);
  }, [l, y]);
  const Ie = w != null, ae = N((e) => {
    if (!ee.current) return;
    const n = o.current.indexOf(e.currentTarget);
    n !== -1 && (t.current !== n || w !== n) && (t.current = n, d(e));
  }), re = N(() => X ?? k?.nodesRef.current.find((e) => e.id === B)?.context?.dataRef?.current.orientation), ye = N(() => le(o, Ce.current)), j = N((e) => {
    if (G.current = !1, T.current = !0, e.which === 229 || !ee.current && e.currentTarget === W.current) return;
    if (S && er(e.key, c, p, H)) {
      ue(e.key, re()) || L(e), E.setOpen(!1, de(Fe, e.nativeEvent)), Me(M) && (a ? k?.events.emit("virtualfocus", M) : M.focus());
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
      ge(e.key, c, p) ? q ? n >= r ? F && n !== o.current.length ? t.current = -1 : (T.current = !1, t.current = s) : t.current = oe(o.current, {
        startingIndex: n,
        disabledIndices: I
      }) : t.current = Math.min(r, oe(o.current, {
        startingIndex: n,
        disabledIndices: I
      })) : q ? n <= s ? F && n !== -1 ? t.current = o.current.length : (T.current = !1, t.current = r) : t.current = oe(o.current, {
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
      if (!ee.current || !G.current || e.pointerType === "touch") return;
      T.current = !0;
      const n = e.relatedTarget;
      if (!(!D || o.current.includes(n)) && Re.current && (se.current?.(), se.current = null, t.current = -1, d(e), !a)) {
        const s = W.current, r = me(be(s));
        s && J(s, r) && s.focus({ preventScroll: !0 });
      }
    }
  }), [
    ae,
    ee,
    W,
    D,
    o,
    d,
    Re,
    a
  ]), te = i.useMemo(() => a && l && Ie && { "aria-activedescendant": `${$}-${w}` }, [
    a,
    l,
    Ie,
    $,
    w
  ]), he = i.useMemo(() => ({
    "aria-orientation": c === "both" ? void 0 : c,
    ...A ? {} : te,
    onKeyDown(e) {
      if (e.key === "Tab" && e.shiftKey && l && !a) {
        const n = Ue(e.nativeEvent);
        if (n && !J(W.current, n)) return;
        L(e), E.setOpen(!1, de(Qe, e.nativeEvent)), Me(M) && M.focus();
        return;
      }
      j(e);
    },
    onPointerMove() {
      G.current = !0;
    }
  }), [
    te,
    j,
    W,
    c,
    A,
    E,
    l,
    a,
    M
  ]), ne = i.useMemo(() => {
    function e(r) {
      E.setOpen(!0, de(Fe, r.nativeEvent, r.currentTarget));
    }
    function n(r) {
      y === "auto" && Ge(r.nativeEvent) && (b.current = !a);
    }
    function s(r) {
      b.current = y, y === "auto" && He(r.nativeEvent) && (b.current = !0);
    }
    return {
      onKeyDown(r) {
        const h = E.select("open");
        G.current = !1;
        const Ke = r.key.startsWith("Arrow"), xe = Ze(r.key, re(), p), Oe = ue(r.key, c), ke = (S ? xe : Oe) || r.key === "Enter" || r.key.trim() === "";
        if (a && h) return j(r);
        if (!(!h && !f && Ke)) {
          if (ke) {
            const Ne = ue(r.key, re());
            _.current = S && Ne ? null : r.key;
          }
          if (S) {
            xe && (L(r), h ? (t.current = ye(), d(r)) : e(r));
            return;
          }
          Oe && (Y.current != null && (t.current = Y.current), L(r), !h && f ? e(r) : j(r), h && d(r));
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
    S,
    d,
    E,
    f,
    c,
    re,
    p,
    Y,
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
function Rr(u, g) {
  const { listRef: o, elementsRef: w, activeIndex: P, onMatch: x, disabledIndices: C, onTyping: F, enabled: q = !0, resetMs: S = 750, selectedIndex: p = null } = g, a = "rootStore" in u ? u.rootStore : u, y = a.useState("open"), D = qe(), f = i.useRef(""), I = i.useRef(p ?? P ?? -1), c = i.useRef(null), X = N((R) => {
    function K(m) {
      const A = w?.current[m];
      return !A || ze(A);
    }
    function H(m) {
      return K(m) ? C == null || !$e(Ve, m, C) : !1;
    }
    function E(m, A, W = 0) {
      if (m.length === 0) return -1;
      const B = (W % m.length + m.length) % m.length, k = A.toLowerCase();
      for (let b = 0; b < m.length; b += 1) {
        const t = (B + b) % m.length;
        if (!(!m[t]?.toLowerCase().startsWith(k) || !H(t)))
          return t;
      }
      return -1;
    }
    const l = o.current;
    if (f.current.length > 0 && R.key === " " && (L(R), F?.(!0)), f.current.length > 0 && f.current[0] !== " " && E(l, f.current) === -1 && R.key !== " " && F?.(!1), l == null || R.key.length !== 1 || R.ctrlKey || R.metaKey || R.altKey) return;
    y && R.key !== " " && (L(R), F?.(!0));
    const O = f.current === "";
    O && (I.current = p ?? P ?? -1), l.every((m, A) => m && H(A) ? m[0]?.toLowerCase() !== m[1]?.toLowerCase() : !0) && f.current === R.key && (f.current = "", I.current = c.current), f.current += R.key, D.start(S, () => {
      f.current = "", I.current = c.current, F?.(!1);
    });
    const M = ((O ? p ?? P ?? -1 : I.current) ?? 0) + 1, z = E(l, f.current, M);
    z !== -1 ? (x?.(z), c.current = z) : R.key !== " " && (f.current = "", F?.(!1));
  }), $ = N((R) => {
    const K = R.relatedTarget, H = a.select("domReferenceElement"), E = a.select("floatingElement");
    J(H, K) || J(E, K) || (D.clear(), f.current = "", I.current = c.current, F?.(!1));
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
  const v = i.useMemo(() => ({
    onKeyDown: X,
    onBlur: $
  }), [X, $]);
  return i.useMemo(() => q ? {
    reference: v,
    floating: v
  } : {}, [q, v]);
}
export {
  pr as n,
  Rr as t
};

//# sourceMappingURL=useTypeahead.js.map