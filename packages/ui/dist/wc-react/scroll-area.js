import { n as St, t as Xt } from "./useIsoLayoutEffect.js";
import { c as _t, t as yt } from "./useRenderElement.js";
import { f as jt } from "./_shared.js";
import { t as le } from "./addEventListener.js";
import { n as Yt } from "./useTimeout.js";
import { n as se } from "./engine.js";
import { n as Kt, r as ce } from "./shadowDom.js";
import { t as ae } from "./useBaseUiId.js";
import { t as xt } from "./clamp.js";
import { r as Dt, t as qt } from "./styles.js";
import { n as Gt } from "./DirectionContext.js";
import { t as ie } from "./CSPContext.js";
import * as e from "react";
import { jsx as lt, jsxs as Zt } from "react/jsx-runtime";
var Jt = /* @__PURE__ */ e.createContext(void 0);
function Tt() {
  const t = e.useContext(Jt);
  if (t === void 0) throw new Error(_t(53));
  return t;
}
var Ot = /* @__PURE__ */ (function(t) {
  return t.scrollAreaCornerHeight = "--scroll-area-corner-height", t.scrollAreaCornerWidth = "--scroll-area-corner-width", t;
})({});
function C(t, r, d) {
  if (!t) return 0;
  const _ = getComputedStyle(t), J = d === "x" ? "Inline" : "Block";
  return d === "x" && r === "margin" ? parseFloat(_[`${r}InlineStart`]) * 2 : parseFloat(_[`${r}${J}Start`]) + parseFloat(_[`${r}${J}End`]);
}
var fe = /* @__PURE__ */ (function(t) {
  return t.orientation = "data-orientation", t.hovering = "data-hovering", t.scrolling = "data-scrolling", t.hasOverflowX = "data-has-overflow-x", t.hasOverflowY = "data-has-overflow-y", t.overflowXStart = "data-overflow-x-start", t.overflowXEnd = "data-overflow-x-end", t.overflowYStart = "data-overflow-y-start", t.overflowYEnd = "data-overflow-y-end", t;
})({}), ut = /* @__PURE__ */ (function(t) {
  return t.scrolling = "data-scrolling", t.hasOverflowX = "data-has-overflow-x", t.hasOverflowY = "data-has-overflow-y", t.overflowXStart = "data-overflow-x-start", t.overflowXEnd = "data-overflow-x-end", t.overflowYStart = "data-overflow-y-start", t.overflowYEnd = "data-overflow-y-end", t;
})({}), At = {
  hasOverflowX: (t) => t ? { [ut.hasOverflowX]: "" } : null,
  hasOverflowY: (t) => t ? { [ut.hasOverflowY]: "" } : null,
  overflowXStart: (t) => t ? { [ut.overflowXStart]: "" } : null,
  overflowXEnd: (t) => t ? { [ut.overflowXEnd]: "" } : null,
  overflowYStart: (t) => t ? { [ut.overflowYStart]: "" } : null,
  overflowYEnd: (t) => t ? { [ut.overflowYEnd]: "" } : null,
  cornerHidden: () => null
}, ue = {
  x: 0,
  y: 0
}, Vt = {
  width: 0,
  height: 0
}, de = {
  xStart: !1,
  xEnd: !1,
  yStart: !1,
  yEnd: !1
}, he = {
  x: !0,
  y: !0,
  corner: !0
}, ve = /* @__PURE__ */ e.forwardRef(function(r, d) {
  const { render: _, className: J, overflowEdgeThreshold: h, style: k, ...m } = r, { xStart: W, xEnd: L, yStart: I, yEnd: j } = me(h), Y = ae(), O = Yt(), x = Yt(), { nonce: y, disableStyleElements: v } = ie(), [w, f] = e.useState(!1), [P, E] = e.useState(!1), [N, z] = e.useState(!1), [A, H] = e.useState(!1), [Q, D] = e.useState(!1), [$, tt] = e.useState(Vt), [V, dt] = e.useState(Vt), [b, T] = e.useState(de), [l, B] = e.useState(he), F = e.useRef(null), i = e.useRef(null), g = e.useRef(null), o = e.useRef(null), s = e.useRef(null), c = e.useRef(null), u = e.useRef(null), p = e.useRef(!1), R = e.useRef(0), S = e.useRef(0), K = e.useRef(0), q = e.useRef(0), X = e.useRef("vertical"), st = e.useRef(ue), ct = St((n) => {
    const et = n.x - st.current.x, mt = n.y - st.current.y;
    st.current = n, mt !== 0 && (z(!0), O.start(500, () => {
      z(!1);
    })), et !== 0 && (E(!0), x.start(500, () => {
      E(!1);
    }));
  }), G = St((n) => {
    n.button === 0 && (p.current = !0, R.current = n.clientY, S.current = n.clientX, X.current = n.currentTarget.getAttribute(fe.orientation), i.current && (K.current = i.current.scrollTop, q.current = i.current.scrollLeft), s.current && X.current === "vertical" && s.current.setPointerCapture(n.pointerId), c.current && X.current === "horizontal" && c.current.setPointerCapture(n.pointerId));
  }), Et = St((n) => {
    if (!p.current) return;
    const et = n.clientY - R.current, mt = n.clientX - S.current;
    if (i.current) {
      const gt = i.current.scrollHeight, bt = i.current.clientHeight, Ct = i.current.scrollWidth, Wt = i.current.clientWidth;
      if (s.current && g.current && X.current === "vertical") {
        const rt = C(g.current, "padding", "y"), ot = C(s.current, "margin", "y"), ft = s.current.offsetHeight, wt = et / (g.current.offsetHeight - ft - rt - ot);
        i.current.scrollTop = K.current + wt * (gt - bt), n.preventDefault(), z(!0), O.start(500, () => {
          z(!1);
        });
      }
      if (c.current && o.current && X.current === "horizontal") {
        const rt = C(o.current, "padding", "x"), ot = C(c.current, "margin", "x"), ft = c.current.offsetWidth, wt = mt / (o.current.offsetWidth - ft - rt - ot);
        i.current.scrollLeft = q.current + wt * (Ct - Wt), n.preventDefault(), E(!0), x.start(500, () => {
          E(!1);
        });
      }
    }
  }), at = St((n) => {
    p.current = !1, s.current && X.current === "vertical" && s.current.hasPointerCapture(n.pointerId) && s.current.releasePointerCapture(n.pointerId), c.current && X.current === "horizontal" && c.current.hasPointerCapture(n.pointerId) && c.current.releasePointerCapture(n.pointerId);
  });
  function M(n) {
    H(n.pointerType === "touch");
  }
  function U(n) {
    M(n), n.pointerType !== "touch" && f(Kt(F.current, n.target));
  }
  const ht = e.useMemo(() => ({
    scrolling: P || N,
    hasOverflowX: !l.x,
    hasOverflowY: !l.y,
    overflowXStart: b.xStart,
    overflowXEnd: b.xEnd,
    overflowYStart: b.yStart,
    overflowYEnd: b.yEnd,
    cornerHidden: l.corner
  }), [
    P,
    N,
    l.x,
    l.y,
    l.corner,
    b
  ]), Mt = {
    role: "presentation",
    onPointerEnter: U,
    onPointerMove: U,
    onPointerDown: M,
    onPointerLeave() {
      f(!1);
    },
    style: {
      position: "relative",
      [Ot.scrollAreaCornerHeight]: `${$.height}px`,
      [Ot.scrollAreaCornerWidth]: `${$.width}px`
    }
  }, it = yt("div", r, {
    state: ht,
    ref: [d, F],
    props: [Mt, m],
    stateAttributesMapping: At
  }), vt = e.useMemo(() => ({
    handlePointerDown: G,
    handlePointerMove: Et,
    handlePointerUp: at,
    handleScroll: ct,
    cornerSize: $,
    setCornerSize: tt,
    thumbSize: V,
    setThumbSize: dt,
    hasMeasuredScrollbar: Q,
    setHasMeasuredScrollbar: D,
    touchModality: A,
    cornerRef: u,
    scrollingX: P,
    setScrollingX: E,
    scrollingY: N,
    setScrollingY: z,
    hovering: w,
    setHovering: f,
    viewportRef: i,
    rootRef: F,
    scrollbarYRef: g,
    scrollbarXRef: o,
    thumbYRef: s,
    thumbXRef: c,
    rootId: Y,
    hiddenState: l,
    setHiddenState: B,
    overflowEdges: b,
    setOverflowEdges: T,
    viewportState: ht,
    overflowEdgeThreshold: {
      xStart: W,
      xEnd: L,
      yStart: I,
      yEnd: j
    }
  }), [
    G,
    Et,
    at,
    ct,
    $,
    V,
    Q,
    A,
    P,
    E,
    N,
    z,
    w,
    f,
    Y,
    l,
    b,
    ht,
    W,
    L,
    I,
    j
  ]);
  return /* @__PURE__ */ Zt(Jt.Provider, {
    value: vt,
    children: [!v && qt.getElement(y), it]
  });
});
function me(t) {
  if (typeof t == "number") {
    const r = Math.max(0, t);
    return {
      xStart: r,
      xEnd: r,
      yStart: r,
      yEnd: r
    };
  }
  return {
    xStart: Math.max(0, t?.xStart || 0),
    xEnd: Math.max(0, t?.xEnd || 0),
    yStart: Math.max(0, t?.yStart || 0),
    yEnd: Math.max(0, t?.yEnd || 0)
  };
}
var ge = /* @__PURE__ */ e.createContext(void 0), Z = /* @__PURE__ */ (function(t) {
  return t.scrollAreaOverflowXStart = "--scroll-area-overflow-x-start", t.scrollAreaOverflowXEnd = "--scroll-area-overflow-x-end", t.scrollAreaOverflowYStart = "--scroll-area-overflow-y-start", t.scrollAreaOverflowYEnd = "--scroll-area-overflow-y-end", t;
})({}), Bt = !1;
function we() {
  Bt || se || (typeof CSS < "u" && "registerProperty" in CSS && [
    Z.scrollAreaOverflowXStart,
    Z.scrollAreaOverflowXEnd,
    Z.scrollAreaOverflowYStart,
    Z.scrollAreaOverflowYEnd
  ].forEach((t) => {
    try {
      CSS.registerProperty({
        name: t,
        syntax: "<length>",
        inherits: !1,
        initialValue: "0px"
      });
    } catch {
    }
  }), Bt = !0);
}
var pe = /* @__PURE__ */ e.forwardRef(function(r, d) {
  const { render: _, className: J, style: h, ...k } = r, { viewportRef: m, scrollbarYRef: W, scrollbarXRef: L, thumbYRef: I, thumbXRef: j, cornerRef: Y, cornerSize: O, setCornerSize: x, setThumbSize: y, rootId: v, setHiddenState: w, hiddenState: f, setHasMeasuredScrollbar: P, handleScroll: E, setHovering: N, setOverflowEdges: z, overflowEdges: A, overflowEdgeThreshold: H, scrollingX: Q, scrollingY: D } = Tt(), $ = Gt(), tt = e.useRef(!0), V = e.useRef([
    NaN,
    NaN,
    NaN,
    NaN
  ]), dt = Yt(), b = Yt(), T = St(() => {
    const o = m.current, s = W.current, c = L.current, u = I.current, p = j.current, R = Y.current;
    if (!o) return;
    const S = o.scrollHeight, K = o.scrollWidth, q = o.clientHeight, X = o.clientWidth, st = o.scrollTop, ct = o.scrollLeft, G = V.current, Et = Number.isNaN(G[0]);
    if (G[0] = q, G[1] = S, G[2] = X, G[3] = K, Et && P(!0), S === 0 || K === 0) return;
    const at = xe(o), M = at.y, U = at.x, ht = X / K, Mt = q / S, it = Math.max(0, K - X), vt = Math.max(0, S - q);
    let n = 0, et = 0;
    if (!U) {
      let a = 0;
      $ === "rtl" ? a = xt(-ct, 0, it) : a = xt(ct, 0, it), n = Dt(a, it), et = it - n;
    }
    const mt = M ? 0 : xt(st, 0, vt), gt = M ? 0 : Dt(mt, vt), bt = M ? 0 : vt - gt, Ct = U ? 0 : X, Wt = M ? 0 : q;
    let rt = 0, ot = 0;
    !U && !M && (rt = s?.offsetWidth || 0, ot = c?.offsetHeight || 0);
    const ft = O.width === 0 && O.height === 0, wt = ft ? rt : 0, ee = ft ? ot : 0, Lt = C(c, "padding", "x"), It = C(s, "padding", "y"), $t = C(p, "margin", "x"), Ft = C(u, "margin", "y"), Ut = Ct - Lt - $t, kt = Wt - It - Ft, re = c ? Math.min(c.offsetWidth - wt, Ut) : Ut, oe = s ? Math.min(s.offsetHeight - ee, kt) : kt, Pt = Math.max(16, re * ht), Nt = Math.max(16, oe * Mt);
    if (y((a) => a.height === Nt && a.width === Pt ? a : {
      width: Pt,
      height: Nt
    }), s && u) {
      const a = s.offsetHeight - Nt - It - Ft, nt = S - q, Rt = nt === 0 ? 0 : st / nt, zt = Math.min(a, Math.max(0, Rt * a));
      u.style.transform = `translate3d(0,${zt}px,0)`;
    }
    if (c && p) {
      const a = c.offsetWidth - Pt - Lt - $t, nt = K - X, Rt = nt === 0 ? 0 : ct / nt, zt = $ === "rtl" ? xt(Rt * a, -a, 0) : xt(Rt * a, 0, a);
      p.style.transform = `translate3d(${zt}px,0,0)`;
    }
    const ne = [
      [Z.scrollAreaOverflowXStart, n],
      [Z.scrollAreaOverflowXEnd, et],
      [Z.scrollAreaOverflowYStart, gt],
      [Z.scrollAreaOverflowYEnd, bt]
    ];
    for (const [a, nt] of ne) o.style.setProperty(a, `${nt}px`);
    R && (U || M ? x({
      width: 0,
      height: 0
    }) : !U && !M && x({
      width: rt,
      height: ot
    })), w((a) => Se(a, at));
    const pt = {
      xStart: !U && n > H.xStart,
      xEnd: !U && et > H.xEnd,
      yStart: !M && gt > H.yStart,
      yEnd: !M && bt > H.yEnd
    };
    z((a) => a.xStart === pt.xStart && a.xEnd === pt.xEnd && a.yStart === pt.yStart && a.yEnd === pt.yEnd ? a : pt);
  });
  Xt(() => {
    m.current && we();
  }, [m]), Xt(() => {
    queueMicrotask(T);
  }, [
    T,
    f,
    $,
    H.xStart,
    H.xEnd,
    H.yStart,
    H.yEnd
  ]), Xt(() => {
    m.current?.matches(":hover") && N(!0);
  }, [m, N]), Xt(() => {
    const o = m.current;
    if (typeof ResizeObserver > "u" || !o) return;
    let s = !1;
    const c = new ResizeObserver(() => {
      if (!s) {
        s = !0;
        const u = V.current;
        if (u[0] === o.clientHeight && u[1] === o.scrollHeight && u[2] === o.clientWidth && u[3] === o.scrollWidth) return;
      }
      T();
    });
    return c.observe(o), b.start(0, () => {
      const u = o.getAnimations({ subtree: !0 });
      u.length !== 0 && Promise.allSettled(u.map((p) => p.finished)).then(T).catch(() => {
      });
    }), () => {
      c.disconnect(), b.clear();
    };
  }, [
    T,
    m,
    b
  ]);
  function l() {
    tt.current = !1;
  }
  const B = {
    role: "presentation",
    ...v && { "data-id": `${v}-viewport` },
    tabIndex: f.x && f.y ? -1 : 0,
    className: qt.className,
    style: { overflow: "scroll" },
    onScroll() {
      m.current && (T(), tt.current || E({
        x: m.current.scrollLeft,
        y: m.current.scrollTop
      }), dt.start(100, () => {
        tt.current = !0;
      }));
    },
    onWheel: l,
    onTouchMove: l,
    onPointerMove: l,
    onPointerEnter: l,
    onKeyDown: l
  }, F = e.useMemo(() => ({
    scrolling: Q || D,
    hasOverflowX: !f.x,
    hasOverflowY: !f.y,
    overflowXStart: A.xStart,
    overflowXEnd: A.xEnd,
    overflowYStart: A.yStart,
    overflowYEnd: A.yEnd,
    cornerHidden: f.corner
  }), [
    Q,
    D,
    f.x,
    f.y,
    f.corner,
    A
  ]), i = yt("div", r, {
    ref: [d, m],
    state: F,
    props: [B, k],
    stateAttributesMapping: At
  }), g = e.useMemo(() => ({ computeThumbPosition: T }), [T]);
  return /* @__PURE__ */ lt(ge.Provider, {
    value: g,
    children: i
  });
});
function xe(t) {
  const r = t.clientHeight >= t.scrollHeight, d = t.clientWidth >= t.scrollWidth;
  return {
    y: r,
    x: d,
    corner: r || d
  };
}
function Se(t, r) {
  return t.y === r.y && t.x === r.x && t.corner === r.corner ? t : r;
}
var Qt = /* @__PURE__ */ e.createContext(void 0);
function ye() {
  const t = e.useContext(Qt);
  if (t === void 0) throw new Error(_t(54));
  return t;
}
var Ht = /* @__PURE__ */ (function(t) {
  return t.scrollAreaThumbHeight = "--scroll-area-thumb-height", t.scrollAreaThumbWidth = "--scroll-area-thumb-width", t;
})({}), Ee = /* @__PURE__ */ e.forwardRef(function(r, d) {
  const { render: _, className: J, orientation: h = "vertical", keepMounted: k = !1, style: m, ...W } = r, { hovering: L, scrollingX: I, scrollingY: j, hiddenState: Y, overflowEdges: O, scrollbarYRef: x, scrollbarXRef: y, viewportRef: v, thumbYRef: w, thumbXRef: f, handlePointerDown: P, handlePointerUp: E, handleScroll: N, rootId: z, thumbSize: A, hasMeasuredScrollbar: H } = Tt(), Q = {
    hovering: L,
    scrolling: {
      horizontal: I,
      vertical: j
    }[h],
    orientation: h,
    hasOverflowX: !Y.x,
    hasOverflowY: !Y.y,
    overflowXStart: O.xStart,
    overflowXEnd: O.xEnd,
    overflowYStart: O.yStart,
    overflowYEnd: O.yEnd,
    cornerHidden: Y.corner
  }, D = Gt(), $ = !H && !k, tt = h === "vertical" ? Y.y : Y.x, V = k || !tt;
  e.useEffect(() => {
    if (!V) return;
    const l = v.current, B = h === "vertical" ? x.current : y.current;
    if (!B) return;
    function F(i) {
      if (!l || !B || i.ctrlKey) return;
      const g = h === "horizontal", o = g ? "scrollLeft" : "scrollTop", s = g ? i.deltaX : i.deltaY;
      if (s === 0) return;
      const c = g ? l.scrollWidth - l.clientWidth : l.scrollHeight - l.clientHeight, u = g && D === "rtl" ? -c : 0, p = g && D === "rtl" ? 0 : c, R = l[o];
      R <= u && s < 0 || R >= p && s > 0 || (i.preventDefault(), l[o] = Math.min(p, Math.max(u, R + s)), N({
        x: l.scrollLeft,
        y: l.scrollTop
      }));
    }
    return le(B, "wheel", F, { passive: !1 });
  }, [
    D,
    N,
    h,
    y,
    x,
    V,
    v
  ]);
  const dt = {
    ...z && { "data-id": `${z}-scrollbar` },
    onPointerDown(l) {
      if (l.button !== 0) return;
      const B = ce(l.nativeEvent), F = h === "vertical" ? w.current : f.current;
      if (!(F && Kt(F, B)) && v.current) {
        if (w.current && x.current && h === "vertical") {
          const i = C(w.current, "margin", "y"), g = C(x.current, "padding", "y"), o = w.current.offsetHeight, s = x.current.getBoundingClientRect(), c = l.clientY - s.top - o / 2 - g + i / 2, u = v.current.scrollHeight, p = v.current.clientHeight, R = c / (x.current.offsetHeight - o - g - i) * (u - p);
          v.current.scrollTop = R;
        }
        if (f.current && y.current && h === "horizontal") {
          const i = C(f.current, "margin", "x"), g = C(y.current, "padding", "x"), o = f.current.offsetWidth, s = y.current.getBoundingClientRect(), c = l.clientX - s.left - o / 2 - g + i / 2, u = v.current.scrollWidth, p = v.current.clientWidth, R = c / (y.current.offsetWidth - o - g - i);
          let S;
          D === "rtl" ? (S = (1 - R) * (u - p), v.current.scrollLeft <= 0 && (S = -S)) : S = R * (u - p), v.current.scrollLeft = S;
        }
        N({
          x: v.current.scrollLeft,
          y: v.current.scrollTop
        }), P(l);
      }
    },
    onPointerUp: E,
    onPointerCancel: E,
    style: {
      position: "absolute",
      touchAction: "none",
      WebkitUserSelect: "none",
      userSelect: "none",
      visibility: $ ? "hidden" : void 0,
      ...h === "vertical" && {
        top: 0,
        bottom: `var(${Ot.scrollAreaCornerHeight})`,
        insetInlineEnd: 0,
        [Ht.scrollAreaThumbHeight]: `${A.height}px`
      },
      ...h === "horizontal" && {
        insetInlineStart: 0,
        insetInlineEnd: `var(${Ot.scrollAreaCornerWidth})`,
        bottom: 0,
        [Ht.scrollAreaThumbWidth]: `${A.width}px`
      }
    }
  }, b = yt("div", r, {
    ref: [d, h === "vertical" ? x : y],
    state: Q,
    props: [dt, W],
    stateAttributesMapping: At
  }), T = e.useMemo(() => ({ orientation: h }), [h]);
  return V ? /* @__PURE__ */ lt(Qt.Provider, {
    value: T,
    children: b
  }) : null;
}), be = /* @__PURE__ */ e.forwardRef(function(r, d) {
  const { render: _, className: J, style: h, ...k } = r, { thumbYRef: m, thumbXRef: W, handlePointerDown: L, handlePointerMove: I, handlePointerUp: j, setScrollingX: Y, setScrollingY: O, scrollingX: x, scrollingY: y, hasMeasuredScrollbar: v } = Tt(), { orientation: w } = ye(), f = {
    scrolling: w === "horizontal" ? x : y,
    orientation: w
  };
  function P(E) {
    w === "vertical" && O(!1), w === "horizontal" && Y(!1), j(E);
  }
  return yt("div", r, {
    ref: [d, w === "vertical" ? m : W],
    state: f,
    props: [{
      onPointerDown: L,
      onPointerMove: I,
      onPointerUp: P,
      onPointerCancel: P,
      style: {
        visibility: v ? void 0 : "hidden",
        ...w === "vertical" && { height: `var(${Ht.scrollAreaThumbHeight})` },
        ...w === "horizontal" && { width: `var(${Ht.scrollAreaThumbWidth})` }
      }
    }, k]
  });
}), Re = /* @__PURE__ */ e.forwardRef(function(r, d) {
  const { render: _, className: J, style: h, ...k } = r, { cornerRef: m, cornerSize: W, hiddenState: L } = Tt(), I = yt("div", r, {
    ref: [d, m],
    props: [{ style: {
      position: "absolute",
      bottom: 0,
      insetInlineEnd: 0,
      width: W.width,
      height: W.height
    } }, k]
  });
  return L.corner ? null : I;
});
function Xe({ className: t, children: r, ...d }) {
  return /* @__PURE__ */ Zt(ve, {
    "data-slot": "scroll-area",
    className: jt("group/scroll relative overflow-hidden", t),
    ...d,
    children: [
      /* @__PURE__ */ lt(pe, {
        "data-slot": "scroll-area-viewport",
        className: "focus-visible:ring-ring/50 size-full rounded-[inherit] transition-[color,box-shadow] motion-reduce:transition-none outline-none focus-visible:ring-[3px] focus-visible:outline-1",
        children: r
      }),
      /* @__PURE__ */ lt(te, {}),
      /* @__PURE__ */ lt(Re, {})
    ]
  });
}
function te({ className: t, orientation: r = "vertical", ...d }) {
  return /* @__PURE__ */ lt(Ee, {
    "data-slot": "scroll-area-scrollbar",
    "data-orientation": r,
    orientation: r,
    className: jt("data-[orientation=horizontal]:h-4 data-[orientation=horizontal]:flex-col data-[orientation=vertical]:h-full data-[orientation=vertical]:w-4 flex touch-none p-1 transition-opacity motion-reduce:transition-none select-none opacity-0 hover:opacity-100 group-hover/scroll:opacity-100", t),
    ...d,
    children: /* @__PURE__ */ lt(be, {
      "data-slot": "scroll-area-thumb",
      className: "rounded-full bg-border hover:bg-muted-foreground relative flex-1 transition-colors motion-reduce:transition-none"
    })
  });
}
Xe.displayName = "ScrollArea";
te.displayName = "ScrollBar";
export {
  Xe as t
};

//# sourceMappingURL=scroll-area.js.map