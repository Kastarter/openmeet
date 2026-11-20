import { a as ne } from "./rolldown-runtime.js";
import { i as le, t as se } from "./vendor/react.js";
import { n as St, t as Xt } from "./useIsoLayoutEffect.js";
import { c as Vt, t as yt } from "./useRenderElement.js";
import { n as Bt } from "./utils.js";
import { t as ce } from "./addEventListener.js";
import { n as Yt } from "./useTimeout.js";
import { n as ae } from "./engine.js";
import { n as qt, r as ie } from "./shadowDom.js";
import { t as fe } from "./useBaseUiId.js";
import { t as pt } from "./clamp.js";
import { r as jt, t as Kt } from "./styles.js";
import { n as Gt } from "./DirectionContext.js";
import { t as ue } from "./CSPContext.js";
var e = /* @__PURE__ */ ne(le(), 1), Zt = /* @__PURE__ */ e.createContext(void 0);
function Mt() {
  const t = e.useContext(Zt);
  if (t === void 0) throw new Error(Vt(53));
  return t;
}
var Ot = /* @__PURE__ */ (function(t) {
  return t.scrollAreaCornerHeight = "--scroll-area-corner-height", t.scrollAreaCornerWidth = "--scroll-area-corner-width", t;
})({});
function C(t, r, d) {
  if (!t) return 0;
  const B = getComputedStyle(t), Q = d === "x" ? "Inline" : "Block";
  return d === "x" && r === "margin" ? parseFloat(B[`${r}InlineStart`]) * 2 : parseFloat(B[`${r}${Q}Start`]) + parseFloat(B[`${r}${Q}End`]);
}
var de = /* @__PURE__ */ (function(t) {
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
}, V = se(), he = {
  x: 0,
  y: 0
}, kt = {
  width: 0,
  height: 0
}, me = {
  xStart: !1,
  xEnd: !1,
  yStart: !1,
  yEnd: !1
}, ve = {
  x: !0,
  y: !0,
  corner: !0
}, ge = /* @__PURE__ */ e.forwardRef(function(r, d) {
  const { render: B, className: Q, overflowEdgeThreshold: h, style: U, ...v } = r, { xStart: W, xEnd: L, yStart: I, yEnd: q } = we(h), Y = fe(), O = Yt(), p = Yt(), { nonce: y, disableStyleElements: m } = ue(), [w, f] = e.useState(!1), [P, E] = e.useState(!1), [N, z] = e.useState(!1), [A, H] = e.useState(!1), [tt, j] = e.useState(!1), [$, et] = e.useState(kt), [k, dt] = e.useState(kt), [b, M] = e.useState(me), [l, D] = e.useState(ve), F = e.useRef(null), i = e.useRef(null), g = e.useRef(null), o = e.useRef(null), s = e.useRef(null), c = e.useRef(null), u = e.useRef(null), x = e.useRef(!1), R = e.useRef(0), S = e.useRef(0), K = e.useRef(0), G = e.useRef(0), X = e.useRef("vertical"), st = e.useRef(he), ct = St((n) => {
    const rt = n.x - st.current.x, vt = n.y - st.current.y;
    st.current = n, vt !== 0 && (z(!0), O.start(500, () => {
      z(!1);
    })), rt !== 0 && (E(!0), p.start(500, () => {
      E(!1);
    }));
  }), Z = St((n) => {
    n.button === 0 && (x.current = !0, R.current = n.clientY, S.current = n.clientX, X.current = n.currentTarget.getAttribute(de.orientation), i.current && (K.current = i.current.scrollTop, G.current = i.current.scrollLeft), s.current && X.current === "vertical" && s.current.setPointerCapture(n.pointerId), c.current && X.current === "horizontal" && c.current.setPointerCapture(n.pointerId));
  }), Et = St((n) => {
    if (!x.current) return;
    const rt = n.clientY - R.current, vt = n.clientX - S.current;
    if (i.current) {
      const gt = i.current.scrollHeight, bt = i.current.clientHeight, Ct = i.current.scrollWidth, Wt = i.current.clientWidth;
      if (s.current && g.current && X.current === "vertical") {
        const ot = C(g.current, "padding", "y"), nt = C(s.current, "margin", "y"), ft = s.current.offsetHeight, wt = rt / (g.current.offsetHeight - ft - ot - nt);
        i.current.scrollTop = K.current + wt * (gt - bt), n.preventDefault(), z(!0), O.start(500, () => {
          z(!1);
        });
      }
      if (c.current && o.current && X.current === "horizontal") {
        const ot = C(o.current, "padding", "x"), nt = C(c.current, "margin", "x"), ft = c.current.offsetWidth, wt = vt / (o.current.offsetWidth - ft - ot - nt);
        i.current.scrollLeft = G.current + wt * (Ct - Wt), n.preventDefault(), E(!0), p.start(500, () => {
          E(!1);
        });
      }
    }
  }), at = St((n) => {
    x.current = !1, s.current && X.current === "vertical" && s.current.hasPointerCapture(n.pointerId) && s.current.releasePointerCapture(n.pointerId), c.current && X.current === "horizontal" && c.current.hasPointerCapture(n.pointerId) && c.current.releasePointerCapture(n.pointerId);
  });
  function T(n) {
    H(n.pointerType === "touch");
  }
  function _(n) {
    T(n), n.pointerType !== "touch" && f(qt(F.current, n.target));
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
  ]), Tt = {
    role: "presentation",
    onPointerEnter: _,
    onPointerMove: _,
    onPointerDown: T,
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
    props: [Tt, v],
    stateAttributesMapping: At
  }), mt = e.useMemo(() => ({
    handlePointerDown: Z,
    handlePointerMove: Et,
    handlePointerUp: at,
    handleScroll: ct,
    cornerSize: $,
    setCornerSize: et,
    thumbSize: k,
    setThumbSize: dt,
    hasMeasuredScrollbar: tt,
    setHasMeasuredScrollbar: j,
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
    setHiddenState: D,
    overflowEdges: b,
    setOverflowEdges: M,
    viewportState: ht,
    overflowEdgeThreshold: {
      xStart: W,
      xEnd: L,
      yStart: I,
      yEnd: q
    }
  }), [
    Z,
    Et,
    at,
    ct,
    $,
    k,
    tt,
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
    q
  ]);
  return /* @__PURE__ */ (0, V.jsxs)(Zt.Provider, {
    value: mt,
    children: [!m && Kt.getElement(y), it]
  });
});
function we(t) {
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
var xe = /* @__PURE__ */ e.createContext(void 0), J = /* @__PURE__ */ (function(t) {
  return t.scrollAreaOverflowXStart = "--scroll-area-overflow-x-start", t.scrollAreaOverflowXEnd = "--scroll-area-overflow-x-end", t.scrollAreaOverflowYStart = "--scroll-area-overflow-y-start", t.scrollAreaOverflowYEnd = "--scroll-area-overflow-y-end", t;
})({}), Dt = !1;
function pe() {
  Dt || ae || (typeof CSS < "u" && "registerProperty" in CSS && [
    J.scrollAreaOverflowXStart,
    J.scrollAreaOverflowXEnd,
    J.scrollAreaOverflowYStart,
    J.scrollAreaOverflowYEnd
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
  }), Dt = !0);
}
var Se = /* @__PURE__ */ e.forwardRef(function(r, d) {
  const { render: B, className: Q, style: h, ...U } = r, { viewportRef: v, scrollbarYRef: W, scrollbarXRef: L, thumbYRef: I, thumbXRef: q, cornerRef: Y, cornerSize: O, setCornerSize: p, setThumbSize: y, rootId: m, setHiddenState: w, hiddenState: f, setHasMeasuredScrollbar: P, handleScroll: E, setHovering: N, setOverflowEdges: z, overflowEdges: A, overflowEdgeThreshold: H, scrollingX: tt, scrollingY: j } = Mt(), $ = Gt(), et = e.useRef(!0), k = e.useRef([
    NaN,
    NaN,
    NaN,
    NaN
  ]), dt = Yt(), b = Yt(), M = St(() => {
    const o = v.current, s = W.current, c = L.current, u = I.current, x = q.current, R = Y.current;
    if (!o) return;
    const S = o.scrollHeight, K = o.scrollWidth, G = o.clientHeight, X = o.clientWidth, st = o.scrollTop, ct = o.scrollLeft, Z = k.current, Et = Number.isNaN(Z[0]);
    if (Z[0] = G, Z[1] = S, Z[2] = X, Z[3] = K, Et && P(!0), S === 0 || K === 0) return;
    const at = ye(o), T = at.y, _ = at.x, ht = X / K, Tt = G / S, it = Math.max(0, K - X), mt = Math.max(0, S - G);
    let n = 0, rt = 0;
    if (!_) {
      let a = 0;
      $ === "rtl" ? a = pt(-ct, 0, it) : a = pt(ct, 0, it), n = jt(a, it), rt = it - n;
    }
    const vt = T ? 0 : pt(st, 0, mt), gt = T ? 0 : jt(vt, mt), bt = T ? 0 : mt - gt, Ct = _ ? 0 : X, Wt = T ? 0 : G;
    let ot = 0, nt = 0;
    !_ && !T && (ot = s?.offsetWidth || 0, nt = c?.offsetHeight || 0);
    const ft = O.width === 0 && O.height === 0, wt = ft ? ot : 0, te = ft ? nt : 0, Lt = C(c, "padding", "x"), It = C(s, "padding", "y"), $t = C(x, "margin", "x"), Ft = C(u, "margin", "y"), _t = Ct - Lt - $t, Ut = Wt - It - Ft, ee = c ? Math.min(c.offsetWidth - wt, _t) : _t, re = s ? Math.min(s.offsetHeight - te, Ut) : Ut, Pt = Math.max(16, ee * ht), Nt = Math.max(16, re * Tt);
    if (y((a) => a.height === Nt && a.width === Pt ? a : {
      width: Pt,
      height: Nt
    }), s && u) {
      const a = s.offsetHeight - Nt - It - Ft, lt = S - G, Rt = lt === 0 ? 0 : st / lt, zt = Math.min(a, Math.max(0, Rt * a));
      u.style.transform = `translate3d(0,${zt}px,0)`;
    }
    if (c && x) {
      const a = c.offsetWidth - Pt - Lt - $t, lt = K - X, Rt = lt === 0 ? 0 : ct / lt, zt = $ === "rtl" ? pt(Rt * a, -a, 0) : pt(Rt * a, 0, a);
      x.style.transform = `translate3d(${zt}px,0,0)`;
    }
    const oe = [
      [J.scrollAreaOverflowXStart, n],
      [J.scrollAreaOverflowXEnd, rt],
      [J.scrollAreaOverflowYStart, gt],
      [J.scrollAreaOverflowYEnd, bt]
    ];
    for (const [a, lt] of oe) o.style.setProperty(a, `${lt}px`);
    R && (_ || T ? p({
      width: 0,
      height: 0
    }) : !_ && !T && p({
      width: ot,
      height: nt
    })), w((a) => Ee(a, at));
    const xt = {
      xStart: !_ && n > H.xStart,
      xEnd: !_ && rt > H.xEnd,
      yStart: !T && gt > H.yStart,
      yEnd: !T && bt > H.yEnd
    };
    z((a) => a.xStart === xt.xStart && a.xEnd === xt.xEnd && a.yStart === xt.yStart && a.yEnd === xt.yEnd ? a : xt);
  });
  Xt(() => {
    v.current && pe();
  }, [v]), Xt(() => {
    queueMicrotask(M);
  }, [
    M,
    f,
    $,
    H.xStart,
    H.xEnd,
    H.yStart,
    H.yEnd
  ]), Xt(() => {
    v.current?.matches(":hover") && N(!0);
  }, [v, N]), Xt(() => {
    const o = v.current;
    if (typeof ResizeObserver > "u" || !o) return;
    let s = !1;
    const c = new ResizeObserver(() => {
      if (!s) {
        s = !0;
        const u = k.current;
        if (u[0] === o.clientHeight && u[1] === o.scrollHeight && u[2] === o.clientWidth && u[3] === o.scrollWidth) return;
      }
      M();
    });
    return c.observe(o), b.start(0, () => {
      const u = o.getAnimations({ subtree: !0 });
      u.length !== 0 && Promise.allSettled(u.map((x) => x.finished)).then(M).catch(() => {
      });
    }), () => {
      c.disconnect(), b.clear();
    };
  }, [
    M,
    v,
    b
  ]);
  function l() {
    et.current = !1;
  }
  const D = {
    role: "presentation",
    ...m && { "data-id": `${m}-viewport` },
    tabIndex: f.x && f.y ? -1 : 0,
    className: Kt.className,
    style: { overflow: "scroll" },
    onScroll() {
      v.current && (M(), et.current || E({
        x: v.current.scrollLeft,
        y: v.current.scrollTop
      }), dt.start(100, () => {
        et.current = !0;
      }));
    },
    onWheel: l,
    onTouchMove: l,
    onPointerMove: l,
    onPointerEnter: l,
    onKeyDown: l
  }, F = e.useMemo(() => ({
    scrolling: tt || j,
    hasOverflowX: !f.x,
    hasOverflowY: !f.y,
    overflowXStart: A.xStart,
    overflowXEnd: A.xEnd,
    overflowYStart: A.yStart,
    overflowYEnd: A.yEnd,
    cornerHidden: f.corner
  }), [
    tt,
    j,
    f.x,
    f.y,
    f.corner,
    A
  ]), i = yt("div", r, {
    ref: [d, v],
    state: F,
    props: [D, U],
    stateAttributesMapping: At
  }), g = e.useMemo(() => ({ computeThumbPosition: M }), [M]);
  return /* @__PURE__ */ (0, V.jsx)(xe.Provider, {
    value: g,
    children: i
  });
});
function ye(t) {
  const r = t.clientHeight >= t.scrollHeight, d = t.clientWidth >= t.scrollWidth;
  return {
    y: r,
    x: d,
    corner: r || d
  };
}
function Ee(t, r) {
  return t.y === r.y && t.x === r.x && t.corner === r.corner ? t : r;
}
var Jt = /* @__PURE__ */ e.createContext(void 0);
function be() {
  const t = e.useContext(Jt);
  if (t === void 0) throw new Error(Vt(54));
  return t;
}
var Ht = /* @__PURE__ */ (function(t) {
  return t.scrollAreaThumbHeight = "--scroll-area-thumb-height", t.scrollAreaThumbWidth = "--scroll-area-thumb-width", t;
})({}), Re = /* @__PURE__ */ e.forwardRef(function(r, d) {
  const { render: B, className: Q, orientation: h = "vertical", keepMounted: U = !1, style: v, ...W } = r, { hovering: L, scrollingX: I, scrollingY: q, hiddenState: Y, overflowEdges: O, scrollbarYRef: p, scrollbarXRef: y, viewportRef: m, thumbYRef: w, thumbXRef: f, handlePointerDown: P, handlePointerUp: E, handleScroll: N, rootId: z, thumbSize: A, hasMeasuredScrollbar: H } = Mt(), tt = {
    hovering: L,
    scrolling: {
      horizontal: I,
      vertical: q
    }[h],
    orientation: h,
    hasOverflowX: !Y.x,
    hasOverflowY: !Y.y,
    overflowXStart: O.xStart,
    overflowXEnd: O.xEnd,
    overflowYStart: O.yStart,
    overflowYEnd: O.yEnd,
    cornerHidden: Y.corner
  }, j = Gt(), $ = !H && !U, et = h === "vertical" ? Y.y : Y.x, k = U || !et;
  e.useEffect(() => {
    if (!k) return;
    const l = m.current, D = h === "vertical" ? p.current : y.current;
    if (!D) return;
    function F(i) {
      if (!l || !D || i.ctrlKey) return;
      const g = h === "horizontal", o = g ? "scrollLeft" : "scrollTop", s = g ? i.deltaX : i.deltaY;
      if (s === 0) return;
      const c = g ? l.scrollWidth - l.clientWidth : l.scrollHeight - l.clientHeight, u = g && j === "rtl" ? -c : 0, x = g && j === "rtl" ? 0 : c, R = l[o];
      R <= u && s < 0 || R >= x && s > 0 || (i.preventDefault(), l[o] = Math.min(x, Math.max(u, R + s)), N({
        x: l.scrollLeft,
        y: l.scrollTop
      }));
    }
    return ce(D, "wheel", F, { passive: !1 });
  }, [
    j,
    N,
    h,
    y,
    p,
    k,
    m
  ]);
  const dt = {
    ...z && { "data-id": `${z}-scrollbar` },
    onPointerDown(l) {
      if (l.button !== 0) return;
      const D = ie(l.nativeEvent), F = h === "vertical" ? w.current : f.current;
      if (!(F && qt(F, D)) && m.current) {
        if (w.current && p.current && h === "vertical") {
          const i = C(w.current, "margin", "y"), g = C(p.current, "padding", "y"), o = w.current.offsetHeight, s = p.current.getBoundingClientRect(), c = l.clientY - s.top - o / 2 - g + i / 2, u = m.current.scrollHeight, x = m.current.clientHeight, R = c / (p.current.offsetHeight - o - g - i) * (u - x);
          m.current.scrollTop = R;
        }
        if (f.current && y.current && h === "horizontal") {
          const i = C(f.current, "margin", "x"), g = C(y.current, "padding", "x"), o = f.current.offsetWidth, s = y.current.getBoundingClientRect(), c = l.clientX - s.left - o / 2 - g + i / 2, u = m.current.scrollWidth, x = m.current.clientWidth, R = c / (y.current.offsetWidth - o - g - i);
          let S;
          j === "rtl" ? (S = (1 - R) * (u - x), m.current.scrollLeft <= 0 && (S = -S)) : S = R * (u - x), m.current.scrollLeft = S;
        }
        N({
          x: m.current.scrollLeft,
          y: m.current.scrollTop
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
    ref: [d, h === "vertical" ? p : y],
    state: tt,
    props: [dt, W],
    stateAttributesMapping: At
  }), M = e.useMemo(() => ({ orientation: h }), [h]);
  return k ? /* @__PURE__ */ (0, V.jsx)(Jt.Provider, {
    value: M,
    children: b
  }) : null;
}), Xe = /* @__PURE__ */ e.forwardRef(function(r, d) {
  const { render: B, className: Q, style: h, ...U } = r, { thumbYRef: v, thumbXRef: W, handlePointerDown: L, handlePointerMove: I, handlePointerUp: q, setScrollingX: Y, setScrollingY: O, scrollingX: p, scrollingY: y, hasMeasuredScrollbar: m } = Mt(), { orientation: w } = be(), f = {
    scrolling: w === "horizontal" ? p : y,
    orientation: w
  };
  function P(E) {
    w === "vertical" && O(!1), w === "horizontal" && Y(!1), q(E);
  }
  return yt("div", r, {
    ref: [d, w === "vertical" ? v : W],
    state: f,
    props: [{
      onPointerDown: L,
      onPointerMove: I,
      onPointerUp: P,
      onPointerCancel: P,
      style: {
        visibility: m ? void 0 : "hidden",
        ...w === "vertical" && { height: `var(${Ht.scrollAreaThumbHeight})` },
        ...w === "horizontal" && { width: `var(${Ht.scrollAreaThumbWidth})` }
      }
    }, U]
  });
}), Ye = /* @__PURE__ */ e.forwardRef(function(r, d) {
  const { render: B, className: Q, style: h, ...U } = r, { cornerRef: v, cornerSize: W, hiddenState: L } = Mt(), I = yt("div", r, {
    ref: [d, v],
    props: [{ style: {
      position: "absolute",
      bottom: 0,
      insetInlineEnd: 0,
      width: W.width,
      height: W.height
    } }, U]
  });
  return L.corner ? null : I;
});
function Oe({ className: t, children: r, ...d }) {
  return /* @__PURE__ */ (0, V.jsxs)(ge, {
    "data-slot": "scroll-area",
    className: Bt("group/scroll relative overflow-hidden", t),
    ...d,
    children: [
      /* @__PURE__ */ (0, V.jsx)(Se, {
        "data-slot": "scroll-area-viewport",
        className: "focus-visible:ring-ring/50 size-full rounded-[inherit] transition-[color,box-shadow] motion-reduce:transition-none outline-none focus-visible:ring-[3px] focus-visible:outline-1",
        children: r
      }),
      /* @__PURE__ */ (0, V.jsx)(Qt, {}),
      /* @__PURE__ */ (0, V.jsx)(Ye, {})
    ]
  });
}
function Qt({ className: t, orientation: r = "vertical", ...d }) {
  return /* @__PURE__ */ (0, V.jsx)(Re, {
    "data-slot": "scroll-area-scrollbar",
    "data-orientation": r,
    orientation: r,
    className: Bt("data-[orientation=horizontal]:h-4 data-[orientation=horizontal]:flex-col data-[orientation=vertical]:h-full data-[orientation=vertical]:w-4 flex touch-none p-1 transition-opacity motion-reduce:transition-none select-none opacity-0 hover:opacity-100 group-hover/scroll:opacity-100", t),
    ...d,
    children: /* @__PURE__ */ (0, V.jsx)(Xe, {
      "data-slot": "scroll-area-thumb",
      className: "rounded-full bg-border hover:bg-muted-foreground relative flex-1 transition-colors motion-reduce:transition-none"
    })
  });
}
Oe.displayName = "ScrollArea";
Qt.displayName = "ScrollBar";
export {
  Oe as t
};

//# sourceMappingURL=scroll-area.js.map