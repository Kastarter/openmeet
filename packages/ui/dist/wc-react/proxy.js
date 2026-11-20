import { a as Oi, n as ze, r as Fi } from "./rolldown-runtime.js";
import { A as Ui, B as Ne, Ct as Hi, Dt as Ge, Et as _e, G as Yt, H as Xe, I as S, J as X, K as mt, L as N, M as $e, N as ut, Ot as Rt, P as Ot, Q as Wi, R as zi, S as Ni, St as $, T as Ye, U as Gi, V as Ke, W as _i, X as Xi, Y as $i, Z as Yi, _ as U, _t as Ki, a as qi, at as ht, b as H, bt as kt, c as Zi, ct as qe, d as Ji, dt as C, f as Qi, ft as Pt, g as xt, h as Kt, ht as tn, i as en, it as w, j as Ze, k as Je, kt as nn, l as sn, lt as Z, m as on, n as rn, o as an, ot as ln, p as cn, pt as W, q as qt, r as un, s as hn, st as wt, t as Qe, u as Zt, ut as A, v as fn, vt as Jt, w as dn, wt as mn, x as pn, xt as ti, y as Qt, yt as vn, z as ei } from "./MotionConfigContext.js";
import { Component as yn, Fragment as ii, createContext as Q, createElement as gn, forwardRef as Pn, useCallback as ni, useContext as D, useEffect as Ft, useId as xn, useInsertionEffect as si, useLayoutEffect as wn, useMemo as pt, useRef as G } from "react";
import { jsx as oi, jsxs as Tn } from "react/jsx-runtime";
var ri = Q({}), Sn = typeof window < "u", An = Sn ? wn : Ft, Ut = /* @__PURE__ */ Q(null);
function ai(t, e, i, n = 0, o = 1) {
  const c = Array.from(t).sort((a, u) => a.sortNodePosition(u)).indexOf(e), s = t.size, r = (s - 1) * n;
  return typeof i == "function" ? i(c, s) : o === 1 ? c * n : r - c * n;
}
function Mt(t, e, i = {}) {
  const n = X(t, e, i.type === "exit" ? t.presenceContext?.custom : void 0);
  let { transition: o = t.getDefaultTransition() || {} } = n || {};
  i.transitionOverride && (o = i.transitionOverride);
  const c = n ? () => Promise.all(Xe(t, n, i)) : () => Promise.resolve(), s = t.variantChildren && t.variantChildren.size ? (a = 0) => {
    const { delayChildren: u = 0, staggerChildren: l, staggerDirection: h } = o;
    return En(t, e, a, u, l, h, i);
  } : () => Promise.resolve(), { when: r } = o;
  if (r) {
    const [a, u] = r === "beforeChildren" ? [c, s] : [s, c];
    return a().then(() => u());
  } else return Promise.all([c(), s(i.delay)]);
}
function En(t, e, i = 0, n = 0, o = 0, c = 1, s) {
  const r = [];
  for (const a of t.variantChildren)
    a.notify("AnimationStart", e), r.push(Mt(a, e, {
      ...s,
      delay: i + (typeof n == "function" ? 0 : n) + ai(t.variantChildren, a, n, o, c)
    }).then(() => a.notify("AnimationComplete", e)));
  return Promise.all(r);
}
function Dn(t, e, i = {}) {
  t.notify("AnimationStart", e);
  let n;
  if (Array.isArray(e)) {
    const o = e.map((c) => Mt(t, c, i));
    n = Promise.all(o);
  } else if (typeof e == "string") n = Mt(t, e, i);
  else {
    const o = typeof e == "function" ? X(t, e, i.custom) : e;
    n = Promise.all(Xe(t, o, i));
  }
  return n.then(() => {
    t.notify("AnimationComplete", e);
  });
}
function Cn(t) {
  return Hi(t) && "offsetHeight" in t && !("ownerSVGElement" in t);
}
var k = {
  x: !1,
  y: !1
};
function li() {
  return k.x || k.y;
}
function Ln(t) {
  return t === "x" || t === "y" ? k[t] ? null : (k[t] = !0, () => {
    k[t] = !1;
  }) : k.x || k.y ? null : (k.x = k.y = !0, () => {
    k.x = k.y = !1;
  });
}
function ci(t, e) {
  const i = Ke(t), n = new AbortController(), o = {
    passive: !0,
    ...e,
    signal: n.signal
  };
  return [
    i,
    o,
    () => n.abort()
  ];
}
function Vn(t) {
  return !(t.pointerType === "touch" || li());
}
function bn(t, e, i = {}) {
  const [n, o, c] = ci(t, i);
  return n.forEach((s) => {
    let r = !1, a = !1, u;
    const l = () => {
      s.removeEventListener("pointerleave", d);
    }, h = (v) => {
      u && (u(v), u = void 0), l();
    }, f = (v) => {
      r = !1, window.removeEventListener("pointerup", f), window.removeEventListener("pointercancel", f), a && (a = !1, h(v));
    }, m = () => {
      r = !0, window.addEventListener("pointerup", f, o), window.addEventListener("pointercancel", f, o);
    }, d = (v) => {
      if (v.pointerType !== "touch") {
        if (r) {
          a = !0;
          return;
        }
        h(v);
      }
    }, y = (v) => {
      if (!Vn(v)) return;
      a = !1;
      const P = e(s, v);
      typeof P == "function" && (u = P, s.addEventListener("pointerleave", d, o));
    };
    s.addEventListener("pointerenter", y, o), s.addEventListener("pointerdown", m, o);
  }), c;
}
var ui = (t, e) => e ? t === e ? !0 : ui(t, e.parentElement) : !1, Ht = (t) => t.pointerType === "mouse" ? typeof t.button != "number" || t.button <= 0 : t.isPrimary !== !1, Rn = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function kn(t) {
  return Rn.has(t.tagName) || t.isContentEditable === !0;
}
var Mn = /* @__PURE__ */ new Set([
  "INPUT",
  "SELECT",
  "TEXTAREA"
]);
function jn(t) {
  return Mn.has(t.tagName) || t.isContentEditable === !0;
}
var st = /* @__PURE__ */ new WeakSet();
function te(t) {
  return (e) => {
    e.key === "Enter" && t(e);
  };
}
function Tt(t, e) {
  t.dispatchEvent(new PointerEvent("pointer" + e, {
    isPrimary: !0,
    bubbles: !0
  }));
}
var Bn = (t, e) => {
  const i = t.currentTarget;
  if (!i) return;
  const n = te(() => {
    if (st.has(i)) return;
    Tt(i, "down");
    const o = te(() => {
      Tt(i, "up");
    }), c = () => Tt(i, "cancel");
    i.addEventListener("keyup", o, e), i.addEventListener("blur", c, e);
  });
  i.addEventListener("keydown", n, e), i.addEventListener("blur", () => i.removeEventListener("keydown", n), e);
};
function ee(t) {
  return Ht(t) && !li();
}
var ie = /* @__PURE__ */ new WeakSet();
function In(t, e, i = {}) {
  const [n, o, c] = ci(t, i), s = (r) => {
    const a = r.currentTarget;
    if (!ee(r) || ie.has(r)) return;
    st.add(a), i.stopPropagation && ie.add(r);
    const u = e(a, r), l = (m, d) => {
      window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", f), st.has(a) && st.delete(a), ee(m) && typeof u == "function" && u(m, { success: d });
    }, h = (m) => {
      l(m, a === window || a === document || i.useGlobalTarget || ui(a, m.target));
    }, f = (m) => {
      l(m, !1);
    };
    window.addEventListener("pointerup", h, o), window.addEventListener("pointercancel", f, o);
  };
  return n.forEach((r) => {
    (i.useGlobalTarget ? window : r).addEventListener("pointerdown", s, o), Cn(r) && (r.addEventListener("focus", (a) => Bn(a, o)), !kn(r) && !r.hasAttribute("tabindex") && (r.tabIndex = 0));
  }), c;
}
var ot = /* @__PURE__ */ new WeakMap(), rt, hi = (t, e, i) => (n, o) => o && o[0] ? o[0][t + "Size"] : ei(n) && "getBBox" in n ? n.getBBox()[e] : n[i], On = /* @__PURE__ */ hi("inline", "width", "offsetWidth"), Fn = /* @__PURE__ */ hi("block", "height", "offsetHeight");
function Un({ target: t, borderBoxSize: e }) {
  ot.get(t)?.forEach((i) => {
    i(t, {
      get width() {
        return On(t, e);
      },
      get height() {
        return Fn(t, e);
      }
    });
  });
}
function Hn(t) {
  t.forEach(Un);
}
function Wn() {
  typeof ResizeObserver > "u" || (rt = new ResizeObserver(Hn));
}
function zn(t, e) {
  rt || Wn();
  const i = Ke(t);
  return i.forEach((n) => {
    let o = ot.get(n);
    o || (o = /* @__PURE__ */ new Set(), ot.set(n, o)), o.add(e), rt?.observe(n);
  }), () => {
    i.forEach((n) => {
      const o = ot.get(n);
      o?.delete(e), o?.size || rt?.unobserve(n);
    });
  };
}
var at = /* @__PURE__ */ new Set(), _;
function Nn() {
  _ = () => {
    const t = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    at.forEach((e) => e(t));
  }, window.addEventListener("resize", _);
}
function Gn(t) {
  return at.add(t), _ || Nn(), () => {
    at.delete(t), !at.size && typeof _ == "function" && (window.removeEventListener("resize", _), _ = void 0);
  };
}
function ne(t, e) {
  return typeof t == "function" ? Gn(t) : zn(t, e);
}
var j = class {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}, _n = $e.length;
function fi(t) {
  if (!t) return;
  if (!t.isControllingVariants) {
    const i = t.parent ? fi(t.parent) || {} : {};
    return t.props.initial !== void 0 && (i.initial = t.props.initial), i;
  }
  const e = {};
  for (let i = 0; i < _n; i++) {
    const n = $e[i], o = t.props[n];
    (ut(o) || o === !1) && (e[n] = o);
  }
  return e;
}
function di(t, e) {
  if (!Array.isArray(e)) return !1;
  const i = e.length;
  if (i !== t.length) return !1;
  for (let n = 0; n < i; n++) if (e[n] !== t[n]) return !1;
  return !0;
}
var Xn = [...Ze].reverse(), $n = Ze.length;
function Yn(t) {
  return (e) => Promise.all(e.map(({ animation: i, options: n }) => Dn(t, i, n)));
}
function Kn(t) {
  let e = Yn(t), i = se(), n = !0, o = !1;
  const c = (u) => (l, h) => {
    const f = X(t, h, u === "exit" ? t.presenceContext?.custom : void 0);
    if (f) {
      const { transition: m, transitionEnd: d, ...y } = f;
      l = {
        ...l,
        ...y,
        ...d
      };
    }
    return l;
  };
  function s(u) {
    e = u(t);
  }
  function r(u) {
    const { props: l } = t, h = fi(t.parent) || {}, f = [], m = /* @__PURE__ */ new Set();
    let d = {}, y = 1 / 0;
    for (let P = 0; P < $n; P++) {
      const p = Xn[P], g = i[p], x = l[p] !== void 0 ? l[p] : h[p], L = ut(x), b = p === u ? g.isActive : null;
      b === !1 && (y = P);
      let et = x === h[p] && x !== l[p] && L;
      if (et && (n || o) && t.manuallyAnimateOnMount && (et = !1), g.protectedKeys = { ...d }, !g.isActive && b === null || !x && !g.prevProp || Ot(x) || typeof x == "boolean") continue;
      if (p === "exit" && g.isActive && b !== !0) {
        g.prevResolvedValues && (d = {
          ...d,
          ...g.prevResolvedValues
        });
        continue;
      }
      const yt = qn(g.prevProp, x);
      let gt = yt || p === u && g.isActive && !et && L || P > y && L, Nt = !1;
      const Gt = Array.isArray(x) ? x : [x];
      let Y = Gt.reduce(c(p), {});
      b === !1 && (Y = {});
      const { prevResolvedValues: _t = {} } = g, Bi = {
        ..._t,
        ...Y
      }, Xt = (T) => {
        gt = !0, m.has(T) && (Nt = !0, m.delete(T)), g.needsAnimating[T] = !0;
        const V = t.getValue(T);
        V && (V.liveStyle = !1);
      };
      for (const T in Bi) {
        const V = Y[T], B = _t[T];
        if (d.hasOwnProperty(T)) continue;
        let F = !1;
        qt(V) && qt(B) ? F = !di(V, B) || yt : F = V !== B, F ? V != null ? Xt(T) : m.add(T) : V !== void 0 && m.has(T) ? Xt(T) : g.protectedKeys[T] = !0;
      }
      g.prevProp = x, g.prevResolvedValues = Y, g.isActive && (d = {
        ...d,
        ...Y
      }), (n || o) && t.blockInitialAnimation && (gt = !1);
      const $t = et && yt;
      gt && (!$t || Nt) && f.push(...Gt.map((T) => {
        const V = { type: p };
        if (typeof T == "string" && (n || o) && !$t && t.manuallyAnimateOnMount && t.parent) {
          const { parent: B } = t, F = X(B, T);
          if (B.enteringChildren && F) {
            const { delayChildren: Ii } = F.transition || {};
            V.delay = ai(B.enteringChildren, t, Ii);
          }
        }
        return {
          animation: T,
          options: V
        };
      }));
    }
    if (m.size) {
      const P = {};
      if (typeof l.initial != "boolean") {
        const p = X(t, Array.isArray(l.initial) ? l.initial[0] : l.initial);
        p && p.transition && (P.transition = p.transition);
      }
      m.forEach((p) => {
        const g = t.getBaseTarget(p), x = t.getValue(p);
        x && (x.liveStyle = !0), P[p] = g ?? null;
      }), f.push({ animation: P });
    }
    let v = !!f.length;
    return n && (l.initial === !1 || l.initial === l.animate) && !t.manuallyAnimateOnMount && (v = !1), n = !1, o = !1, v ? e(f) : Promise.resolve();
  }
  function a(u, l) {
    if (i[u].isActive === l) return Promise.resolve();
    t.variantChildren?.forEach((f) => f.animationState?.setActive(u, l)), i[u].isActive = l;
    const h = r(u);
    for (const f in i) i[f].protectedKeys = {};
    return h;
  }
  return {
    animateChanges: r,
    setActive: a,
    setAnimateFunction: s,
    getState: () => i,
    reset: () => {
      i = se(), o = !0;
    }
  };
}
function qn(t, e) {
  return typeof e == "string" ? e !== t : Array.isArray(e) ? !di(e, t) : !1;
}
function I(t = !1) {
  return {
    isActive: t,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function se() {
  return {
    animate: I(!0),
    whileInView: I(),
    whileHover: I(),
    whileTap: I(),
    whileDrag: I(),
    whileFocus: I(),
    exit: I()
  };
}
function jt(t, e) {
  t.min = e.min, t.max = e.max;
}
function R(t, e) {
  jt(t.x, e.x), jt(t.y, e.y);
}
function oe(t, e) {
  t.translate = e.translate, t.scale = e.scale, t.originPoint = e.originPoint, t.origin = e.origin;
}
var Zn = 0.9999, Jn = 1.0001, Qn = -0.01, ts = 0.01;
function E(t) {
  return t.max - t.min;
}
function es(t, e, i) {
  return Math.abs(t - e) <= i;
}
function re(t, e, i, n = 0.5) {
  t.origin = n, t.originPoint = w(e.min, e.max, t.origin), t.scale = E(i) / E(e), t.translate = w(i.min, i.max, t.origin) - t.originPoint, (t.scale >= Zn && t.scale <= Jn || isNaN(t.scale)) && (t.scale = 1), (t.translate >= Qn && t.translate <= ts || isNaN(t.translate)) && (t.translate = 0);
}
function K(t, e, i, n) {
  re(t.x, e.x, i.x, n ? n.originX : void 0), re(t.y, e.y, i.y, n ? n.originY : void 0);
}
function ae(t, e, i, n = 0) {
  t.min = (n ? w(i.min, i.max, n) : i.min) + e.min, t.max = t.min + E(e);
}
function is(t, e, i, n) {
  ae(t.x, e.x, i.x, n?.x), ae(t.y, e.y, i.y, n?.y);
}
function le(t, e, i, n = 0) {
  const o = n ? w(i.min, i.max, n) : i.min;
  t.min = e.min - o, t.max = t.min + E(e);
}
function ft(t, e, i, n) {
  le(t.x, e.x, i.x, n?.x), le(t.y, e.y, i.y, n?.y);
}
function ce(t, e, i, n, o) {
  return t -= e, t = Kt(t, 1 / i, n), o !== void 0 && (t = Kt(t, 1 / o, n)), t;
}
function ns(t, e = 0, i = 1, n = 0.5, o, c = t, s = t) {
  if (ht.test(e) && (e = parseFloat(e), e = w(s.min, s.max, e / 100) - s.min), typeof e != "number") return;
  let r = w(c.min, c.max, n);
  t === c && (r -= e), t.min = ce(t.min, e, i, r, o), t.max = ce(t.max, e, i, r, o);
}
function ue(t, e, [i, n, o], c, s) {
  ns(t, e[i], e[n], e[o], e.scale, c, s);
}
var ss = [
  "x",
  "scaleX",
  "originX"
], os = [
  "y",
  "scaleY",
  "originY"
];
function he(t, e, i, n) {
  ue(t.x, e, ss, i ? i.x : void 0, n ? n.x : void 0), ue(t.y, e, os, i ? i.y : void 0, n ? n.y : void 0);
}
function fe(t) {
  return t.translate === 0 && t.scale === 1;
}
function mi(t) {
  return fe(t.x) && fe(t.y);
}
function de(t, e) {
  return t.min === e.min && t.max === e.max;
}
function rs(t, e) {
  return de(t.x, e.x) && de(t.y, e.y);
}
function me(t, e) {
  return Math.round(t.min) === Math.round(e.min) && Math.round(t.max) === Math.round(e.max);
}
function pi(t, e) {
  return me(t.x, e.x) && me(t.y, e.y);
}
function pe(t) {
  return E(t.x) / E(t.y);
}
function ve(t, e) {
  return t.translate === e.translate && t.scale === e.scale && t.originPoint === e.originPoint;
}
function M(t) {
  return [t("x"), t("y")];
}
function as(t, e, i) {
  let n = "";
  const o = t.x.translate / e.x, c = t.y.translate / e.y, s = i?.z || 0;
  if ((o || c || s) && (n = `translate3d(${o}px, ${c}px, ${s}px) `), (e.x !== 1 || e.y !== 1) && (n += `scale(${1 / e.x}, ${1 / e.y}) `), i) {
    const { transformPerspective: u, rotate: l, pathRotation: h, rotateX: f, rotateY: m, skewX: d, skewY: y } = i;
    u && (n = `perspective(${u}px) ${n}`), l && (n += `rotate(${l}deg) `), h && (n += `rotate(${h}deg) `), f && (n += `rotateX(${f}deg) `), m && (n += `rotateY(${m}deg) `), d && (n += `skewX(${d}deg) `), y && (n += `skewY(${y}deg) `);
  }
  const r = t.x.scale * e.x, a = t.y.scale * e.y;
  return (r !== 1 || a !== 1) && (n += `scale(${r}, ${a})`), n || "none";
}
var vi = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomLeftRadius",
  "borderBottomRightRadius"
], ls = vi.length, ye = (t) => typeof t == "string" ? parseFloat(t) : t, ge = (t) => typeof t == "number" || ln.test(t);
function cs(t, e, i, n, o, c) {
  o ? (t.opacity = w(0, i.opacity ?? 1, us(n)), t.opacityExit = w(e.opacity ?? 1, 0, hs(n))) : c && (t.opacity = w(e.opacity ?? 1, i.opacity ?? 1, n));
  for (let s = 0; s < ls; s++) {
    const r = vi[s];
    let a = Pe(e, r), u = Pe(i, r);
    a === void 0 && u === void 0 || (a || (a = 0), u || (u = 0), a === 0 || u === 0 || ge(a) === ge(u) ? (t[r] = Math.max(w(ye(a), ye(u), n), 0), (ht.test(u) || ht.test(a)) && (t[r] += "%")) : t[r] = u);
  }
  (e.rotate || i.rotate) && (t.rotate = w(e.rotate || 0, i.rotate || 0, n));
}
function Pe(t, e) {
  return t[e] !== void 0 ? t[e] : t.borderRadius;
}
var us = /* @__PURE__ */ yi(0, 0.5, tn), hs = /* @__PURE__ */ yi(0.5, 0.95, $);
function yi(t, e, i) {
  return (n) => n < t ? 0 : n > e ? 1 : i(kt(t, e, n));
}
function J(t, e, i, n = { passive: !0 }) {
  return t.addEventListener(e, i, n), () => t.removeEventListener(e, i);
}
var fs = (t, e) => t.depth - e.depth, ds = class {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    Ge(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    Rt(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(fs), this.isDirty = !1, this.children.forEach(t);
  }
};
function ms(t, e) {
  const i = qe.now(), n = ({ timestamp: o }) => {
    const c = o - i;
    c >= e && (Z(n), t(c - e));
  };
  return A.setup(n, !0), () => Z(n);
}
function lt(t) {
  return mt(t) ? t.get() : t;
}
var ps = class {
  constructor() {
    this.members = [];
  }
  add(t) {
    Ge(this.members, t);
    for (let e = this.members.length - 1; e >= 0; e--) {
      const i = this.members[e];
      if (i === t || i === this.lead || i === this.prevLead) continue;
      const n = i.instance;
      (!n || n.isConnected === !1) && !i.snapshot && (Rt(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (Rt(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
      const e = this.members[this.members.length - 1];
      e && this.promote(e);
    }
  }
  relegate(t) {
    for (let e = this.members.indexOf(t) - 1; e >= 0; e--) {
      const i = this.members[e];
      if (i.isPresent !== !1 && i.instance?.isConnected !== !1)
        return this.promote(i), !0;
    }
    return !1;
  }
  promote(t, e) {
    const i = this.lead;
    if (t !== i && (this.prevLead = i, this.lead = t, t.show(), i)) {
      i.updateSnapshot(), t.scheduleRender();
      const { layoutDependency: n } = i.options, { layoutDependency: o } = t.options;
      (n === void 0 || n !== o) && (t.resumeFrom = i, e && (i.preserveOpacity = !0), i.snapshot && (t.snapshot = i.snapshot, t.snapshot.latestValues = i.animationValues || i.latestValues), t.root?.isUpdating && (t.isLayoutDirty = !0)), t.options.crossfade === !1 && i.hide();
    }
  }
  exitAnimationComplete() {
    this.members.forEach((t) => {
      t.options.onExitComplete?.(), t.resumingFrom?.options.onExitComplete?.();
    });
  }
  scheduleRender() {
    this.members.forEach((t) => t.instance && t.scheduleRender(!1));
  }
  removeLeadSnapshot() {
    this.lead?.snapshot && (this.lead.snapshot = void 0);
  }
}, ct = {
  hasAnimatedSinceResize: !0,
  hasEverUpdated: !1
}, O = {
  nodes: 0,
  calculatedTargetDeltas: 0,
  calculatedProjections: 0
}, St = [
  "",
  "X",
  "Y",
  "Z"
], vs = 1e3, ys = 0;
function At(t, e, i, n) {
  const { latestValues: o } = e;
  o[t] && (i[t] = o[t], e.setStaticValue(t, 0), n && (n[t] = 0));
}
function gi(t) {
  if (t.hasCheckedOptimisedAppear = !0, t.root === t) return;
  const { visualElement: e } = t.options;
  if (!e) return;
  const i = Gi(e);
  if (window.MotionHasOptimisedAnimation(i, "transform")) {
    const { layout: o, layoutId: c } = t.options;
    window.MotionCancelOptimisedAnimation(i, "transform", A, !(o || c));
  }
  const { parent: n } = t;
  n && !n.hasCheckedOptimisedAppear && gi(n);
}
function Pi({ attachResizeListener: t, defaultParent: e, measureScroll: i, checkIsScrollRoot: n, resetTransform: o }) {
  return class {
    constructor(s = {}, r = e?.()) {
      this.id = ys++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = {
        x: 1,
        y: 1
      }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, W.value && (O.nodes = O.calculatedTargetDeltas = O.calculatedProjections = 0), this.nodes.forEach(xs), this.nodes.forEach(Ds), this.nodes.forEach(Cs), this.nodes.forEach(ws), W.addProjectionMetrics && W.addProjectionMetrics(O);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = r ? r.root || r : this, this.path = r ? [...r.path, r] : [], this.parent = r, this.depth = r ? r.depth + 1 : 0;
      for (let a = 0; a < this.path.length; a++) this.path[a].shouldResetTransform = !0;
      this.root === this && (this.nodes = new ds());
    }
    addEventListener(s, r) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new vn()), this.eventHandlers.get(s).add(r);
    }
    notifyListeners(s, ...r) {
      const a = this.eventHandlers.get(s);
      a && a.notify(...r);
    }
    hasListeners(s) {
      return this.eventHandlers.has(s);
    }
    mount(s) {
      if (this.instance) return;
      this.isSVG = ei(s) && !zi(s), this.instance = s;
      const { layoutId: r, layout: a, visualElement: u } = this.options;
      if (u && !u.current && u.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (a || r) && (this.isLayoutDirty = !0), t) {
        let l, h = 0;
        const f = () => this.root.updateBlockedByResize = !1;
        A.read(() => {
          h = window.innerWidth;
        }), t(s, () => {
          const m = window.innerWidth;
          m !== h && (h = m, this.root.updateBlockedByResize = !0, l && l(), l = ms(f, 250), ct.hasAnimatedSinceResize && (ct.hasAnimatedSinceResize = !1, this.nodes.forEach(Te)));
        });
      }
      r && this.root.registerSharedNode(r, this), this.options.animate !== !1 && u && (r || a) && this.addEventListener("didUpdate", ({ delta: l, hasLayoutChanged: h, hasRelativeLayoutChanged: f, layout: m }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const d = this.options.transition || u.getDefaultTransition() || ks, { onLayoutAnimationStart: y, onLayoutAnimationComplete: v } = u.getProps(), P = !this.targetLayout || !pi(this.targetLayout, m), p = !h && f;
        if (this.options.layoutRoot || this.resumeFrom || p || h && (P || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const g = {
            ...Yi(d, "layout"),
            onPlay: y,
            onComplete: v
          };
          (u.shouldReduceMotion || this.options.layoutRoot) && (g.delay = 0, g.type = !1), this.startAnimation(g), this.setAnimationOrigin(l, p, g.path);
        } else
          h || Te(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = m;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), Z(this.updateProjection);
    }
    blockUpdate() {
      this.updateManuallyBlocked = !0;
    }
    unblockUpdate() {
      this.updateManuallyBlocked = !1;
    }
    isUpdateBlocked() {
      return this.updateManuallyBlocked || this.updateBlockedByResize;
    }
    isTreeAnimationBlocked() {
      return this.isAnimationBlocked || this.parent && this.parent.isTreeAnimationBlocked() || !1;
    }
    startUpdate() {
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(Ls), this.animationId++);
    }
    getTransformTemplate() {
      const { visualElement: s } = this.options;
      return s && s.getProps().transformTemplate;
    }
    willUpdate(s = !0) {
      if (this.root.hasTreeAnimated = !0, this.root.isUpdateBlocked()) {
        this.options.onExitComplete && this.options.onExitComplete();
        return;
      }
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && gi(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty) return;
      this.isLayoutDirty = !0;
      for (let l = 0; l < this.path.length; l++) {
        const h = this.path[l];
        h.shouldResetTransform = !0, (typeof h.latestValues.x == "string" || typeof h.latestValues.y == "string") && (h.isLayoutDirty = !0), h.updateScroll("snapshot"), h.options.layoutRoot && h.willUpdate(!1);
      }
      const { layoutId: r, layout: a } = this.options;
      if (r === void 0 && !a) return;
      const u = this.getTransformTemplate();
      this.prevTransformTemplateValue = u ? u(this.latestValues, "") : void 0, this.updateSnapshot(), s && this.notifyListeners("willUpdate");
    }
    update() {
      if (this.updateScheduled = !1, this.isUpdateBlocked()) {
        const r = this.updateBlockedByResize;
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), r && this.nodes.forEach(Ss), this.nodes.forEach(xe);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(we);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(As), this.nodes.forEach(Es), this.nodes.forEach(gs), this.nodes.forEach(Ps)) : this.nodes.forEach(we), this.clearAllSnapshots();
      const s = qe.now();
      C.delta = _e(0, 1e3 / 60, s - C.timestamp), C.timestamp = s, C.isProcessing = !0, Pt.update.process(C), Pt.preRender.process(C), Pt.render.process(C), C.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Ne.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(Ts), this.sharedNodes.forEach(Vs);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, A.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      A.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !E(this.snapshot.measuredBox.x) && !E(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty)) return;
      if (this.resumeFrom && !this.resumeFrom.instance) for (let a = 0; a < this.path.length; a++) this.path[a].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = S()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
      const { visualElement: r } = this.options;
      r && r.notify("LayoutMeasure", this.layout.layoutBox, s ? s.layoutBox : void 0);
    }
    updateScroll(s = "measure") {
      let r = !!(this.options.layoutScroll && this.instance);
      if (this.scroll && this.scroll.animationId === this.root.animationId && this.scroll.phase === s && (r = !1), r && this.instance) {
        const a = n(this.instance);
        this.scroll = {
          animationId: this.root.animationId,
          phase: s,
          isRoot: a,
          offset: i(this.instance),
          wasRoot: this.scroll ? this.scroll.isRoot : a
        };
      }
    }
    resetTransform() {
      if (!o) return;
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, r = this.projectionDelta && !mi(this.projectionDelta), a = this.getTransformTemplate(), u = a ? a(this.latestValues, "") : void 0, l = u !== this.prevTransformTemplateValue;
      s && this.instance && (r || H(this.latestValues) || l) && (o(this.instance, u), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const r = this.measurePageBox();
      let a = this.removeElementScroll(r);
      return s && (a = this.removeTransform(a)), Ms(a), {
        animationId: this.root.animationId,
        measuredBox: r,
        layoutBox: a,
        latestValues: {},
        source: this.id
      };
    }
    measurePageBox() {
      const { visualElement: s } = this.options;
      if (!s) return S();
      const r = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(js))) {
        const { scroll: a } = this.root;
        a && (U(r.x, a.offset.x), U(r.y, a.offset.y));
      }
      return r;
    }
    removeElementScroll(s) {
      const r = S();
      if (R(r, s), this.scroll?.wasRoot) return r;
      for (let a = 0; a < this.path.length; a++) {
        const u = this.path[a], { scroll: l, options: h } = u;
        u !== this.root && l && h.layoutScroll && (l.wasRoot && R(r, s), U(r.x, l.offset.x), U(r.y, l.offset.y));
      }
      return r;
    }
    applyTransform(s, r = !1, a) {
      const u = a || S();
      R(u, s);
      for (let l = 0; l < this.path.length; l++) {
        const h = this.path[l];
        !r && h.options.layoutScroll && h.scroll && h !== h.root && (U(u.x, -h.scroll.offset.x), U(u.y, -h.scroll.offset.y)), H(h.latestValues) && xt(u, h.latestValues, h.layout?.layoutBox);
      }
      return H(this.latestValues) && xt(u, this.latestValues, this.layout?.layoutBox), u;
    }
    removeTransform(s) {
      const r = S();
      R(r, s);
      for (let a = 0; a < this.path.length; a++) {
        const u = this.path[a];
        if (!H(u.latestValues)) continue;
        let l;
        u.instance && (Qt(u.latestValues) && u.updateSnapshot(), l = S(), R(l, u.measurePageBox())), he(r, u.latestValues, u.snapshot?.layoutBox, l);
      }
      return H(this.latestValues) && he(r, this.latestValues), r;
    }
    setTargetDelta(s) {
      this.targetDelta = s, this.root.scheduleUpdateProjection(), this.isProjectionDirty = !0;
    }
    setOptions(s) {
      this.options = {
        ...this.options,
        ...s,
        crossfade: s.crossfade !== void 0 ? s.crossfade : !0
      };
    }
    clearMeasurements() {
      this.scroll = void 0, this.layout = void 0, this.snapshot = void 0, this.prevTransformTemplateValue = void 0, this.targetDelta = void 0, this.target = void 0, this.isLayoutDirty = !1;
    }
    forceRelativeParentToResolveTarget() {
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== C.timestamp && this.relativeParent.resolveTargetDelta(!0);
    }
    resolveTargetDelta(s = !1) {
      const r = this.getLead();
      this.isProjectionDirty || (this.isProjectionDirty = r.isProjectionDirty), this.isTransformDirty || (this.isTransformDirty = r.isTransformDirty), this.isSharedProjectionDirty || (this.isSharedProjectionDirty = r.isSharedProjectionDirty);
      const a = !!this.resumingFrom || this !== r;
      if (!(s || a && this.isSharedProjectionDirty || this.isProjectionDirty || this.parent?.isProjectionDirty || this.attemptToResolveRelativeTarget || this.root.updateBlockedByResize)) return;
      const { layout: u, layoutId: l } = this.options;
      if (!this.layout || !(u || l)) return;
      this.resolvedRelativeTargetAt = C.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = S(), this.targetWithTransforms = S()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), is(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : R(this.target, this.layout.layoutBox), cn(this.target, this.targetDelta)) : R(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0), W.value && O.calculatedTargetDeltas++);
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Qt(this.parent.latestValues) || fn(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, r, a) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = S(), this.relativeTargetOrigin = S(), ft(this.relativeTargetOrigin, r, a, this.options.layoutAnchor || void 0), R(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), r = !!this.resumingFrom || this !== s;
      let a = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (a = !1), r && (this.isSharedProjectionDirty || this.isTransformDirty) && (a = !1), this.resolvedRelativeTargetAt === C.timestamp && (a = !1), a) return;
      const { layout: u, layoutId: l } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(u || l)) return;
      R(this.layoutCorrected, this.layout.layoutBox);
      const h = this.treeScale.x, f = this.treeScale.y;
      on(this.layoutCorrected, this.treeScale, this.path, r), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = S());
      const { target: m } = s;
      if (!m) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (oe(this.prevProjectionDelta.x, this.projectionDelta.x), oe(this.prevProjectionDelta.y, this.projectionDelta.y)), K(this.projectionDelta, this.layoutCorrected, m, this.latestValues), (this.treeScale.x !== h || this.treeScale.y !== f || !ve(this.projectionDelta.x, this.prevProjectionDelta.x) || !ve(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", m)), W.value && O.calculatedProjections++;
    }
    hide() {
      this.isVisible = !1;
    }
    show() {
      this.isVisible = !0;
    }
    scheduleRender(s = !0) {
      if (this.options.visualElement?.scheduleRender(), s) {
        const r = this.getStack();
        r && r.scheduleRender();
      }
      this.resumingFrom && !this.resumingFrom.instance && (this.resumingFrom = void 0);
    }
    createProjectionDeltas() {
      this.prevProjectionDelta = N(), this.projectionDelta = N(), this.projectionDeltaWithTransform = N();
    }
    setAnimationOrigin(s, r = !1, a) {
      const u = this.snapshot, l = u ? u.latestValues : {}, h = { ...this.latestValues }, f = N();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !r;
      const m = S(), d = (u ? u.source : void 0) !== (this.layout ? this.layout.source : void 0), y = this.getStack(), v = !y || y.members.length <= 1, P = !!(d && !v && this.options.crossfade === !0 && !this.path.some(Rs));
      this.animationProgress = 0;
      let p;
      const g = a?.interpolateProjection(s);
      this.mixTargetDelta = (x) => {
        const L = x / 1e3, b = g?.(L);
        b ? (f.x.translate = b.x, f.x.scale = w(s.x.scale, 1, L), f.x.origin = s.x.origin, f.x.originPoint = s.x.originPoint, f.y.translate = b.y, f.y.scale = w(s.y.scale, 1, L), f.y.origin = s.y.origin, f.y.originPoint = s.y.originPoint) : (Se(f.x, s.x, L), Se(f.y, s.y, L)), this.setTargetDelta(f), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (ft(m, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), bs(this.relativeTarget, this.relativeTargetOrigin, m, L), p && rs(this.relativeTarget, p) && (this.isProjectionDirty = !1), p || (p = S()), R(p, this.relativeTarget)), d && (this.animationValues = h, cs(h, l, this.latestValues, L, P, v)), b && b.rotate !== void 0 && (this.animationValues || (this.animationValues = h), this.animationValues.pathRotation = b.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = L;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Z(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = A.update(() => {
        ct.hasAnimatedSinceResize = !0, wt.layout++, this.motionValue || (this.motionValue = Wi(0)), this.motionValue.jump(0, !1), this.currentAnimation = rn(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (r) => {
            this.mixTargetDelta(r), s.onUpdate && s.onUpdate(r);
          },
          onStop: () => {
            wt.layout--;
          },
          onComplete: () => {
            wt.layout--, s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(vs), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead();
      let { targetWithTransforms: r, target: a, layout: u, latestValues: l } = s;
      if (!(!r || !a || !u)) {
        if (this !== s && this.layout && u && xi(this.options.animationType, this.layout.layoutBox, u.layoutBox)) {
          a = this.target || S();
          const h = E(this.layout.layoutBox.x);
          a.x.min = s.target.x.min, a.x.max = a.x.min + h;
          const f = E(this.layout.layoutBox.y);
          a.y.min = s.target.y.min, a.y.max = a.y.min + f;
        }
        R(r, a), xt(r, l), K(this.projectionDeltaWithTransform, this.layoutCorrected, r, l);
      }
    }
    registerSharedNode(s, r) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new ps()), this.sharedNodes.get(s).add(r);
      const a = r.options.initialPromotionConfig;
      r.promote({
        transition: a ? a.transition : void 0,
        preserveFollowOpacity: a && a.shouldPreserveFollowOpacity ? a.shouldPreserveFollowOpacity(r) : void 0
      });
    }
    isLead() {
      const s = this.getStack();
      return s ? s.lead === this : !0;
    }
    getLead() {
      const { layoutId: s } = this.options;
      return s ? this.getStack()?.lead || this : this;
    }
    getPrevLead() {
      const { layoutId: s } = this.options;
      return s ? this.getStack()?.prevLead : void 0;
    }
    getStack() {
      const { layoutId: s } = this.options;
      if (s) return this.root.sharedNodes.get(s);
    }
    promote({ needsReset: s, transition: r, preserveFollowOpacity: a } = {}) {
      const u = this.getStack();
      u && u.promote(this, a), s && (this.projectionDelta = void 0, this.needsReset = !0), r && this.setOptions({ transition: r });
    }
    relegate() {
      const s = this.getStack();
      return s ? s.relegate(this) : !1;
    }
    resetSkewAndRotation() {
      const { visualElement: s } = this.options;
      if (!s) return;
      let r = !1;
      const { latestValues: a } = s;
      if ((a.z || a.rotate || a.rotateX || a.rotateY || a.rotateZ || a.skewX || a.skewY) && (r = !0), !r) return;
      const u = {};
      a.z && At("z", s, u, this.animationValues);
      for (let l = 0; l < St.length; l++)
        At(`rotate${St[l]}`, s, u, this.animationValues), At(`skew${St[l]}`, s, u, this.animationValues);
      s.render();
      for (const l in u)
        s.setStaticValue(l, u[l]), this.animationValues && (this.animationValues[l] = u[l]);
      s.scheduleRender();
    }
    applyProjectionStyles(s, r) {
      if (!this.instance || this.isSVG) return;
      if (!this.isVisible) {
        s.visibility = "hidden";
        return;
      }
      const a = this.getTransformTemplate();
      if (this.needsReset) {
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = lt(r?.pointerEvents) || "", s.transform = a ? a(this.latestValues, "") : "none";
        return;
      }
      const u = this.getLead();
      if (!this.projectionDelta || !this.layout || !u.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = lt(r?.pointerEvents) || ""), this.hasProjected && !H(this.latestValues) && (s.transform = a ? a({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const l = u.animationValues || u.latestValues;
      this.applyTransformsToTarget();
      let h = as(this.projectionDeltaWithTransform, this.treeScale, l);
      a && (h = a(l, h)), s.transform = h;
      const { x: f, y: m } = this.projectionDelta;
      s.transformOrigin = `${f.origin * 100}% ${m.origin * 100}% 0`, u.animationValues ? s.opacity = u === this ? l.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : l.opacityExit : s.opacity = u === this ? l.opacity !== void 0 ? l.opacity : "" : l.opacityExit !== void 0 ? l.opacityExit : 0;
      for (const d in Zt) {
        if (l[d] === void 0) continue;
        const { correct: y, applyTo: v, isCSSVariable: P } = Zt[d], p = h === "none" ? l[d] : y(l[d], u);
        if (v) {
          const g = v.length;
          for (let x = 0; x < g; x++) s[v[x]] = p;
        } else P ? this.options.visualElement.renderState.vars[d] = p : s[d] = p;
      }
      this.options.layoutId && (s.pointerEvents = u === this ? lt(r?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(xe), this.root.sharedNodes.clear();
    }
  };
}
function gs(t) {
  t.updateLayout();
}
function Ps(t) {
  const e = t.resumeFrom?.snapshot || t.snapshot;
  if (t.isLead() && t.layout && e && t.hasListeners("didUpdate")) {
    const { layoutBox: i, measuredBox: n } = t.layout, { animationType: o } = t.options, c = e.source !== t.layout.source;
    if (o === "size") M((l) => {
      const h = c ? e.measuredBox[l] : e.layoutBox[l], f = E(h);
      h.min = i[l].min, h.max = h.min + f;
    });
    else if (o === "x" || o === "y") {
      const l = o === "x" ? "y" : "x";
      jt(c ? e.measuredBox[l] : e.layoutBox[l], i[l]);
    } else xi(o, e.layoutBox, i) && M((l) => {
      const h = c ? e.measuredBox[l] : e.layoutBox[l], f = E(i[l]);
      h.max = h.min + f, t.relativeTarget && !t.currentAnimation && (t.isProjectionDirty = !0, t.relativeTarget[l].max = t.relativeTarget[l].min + f);
    });
    const s = N();
    K(s, i, e.layoutBox);
    const r = N();
    c ? K(r, t.applyTransform(n, !0), e.measuredBox) : K(r, i, e.layoutBox);
    const a = !mi(s);
    let u = !1;
    if (!t.resumeFrom) {
      const l = t.getClosestProjectingParent();
      if (l && !l.resumeFrom) {
        const { snapshot: h, layout: f } = l;
        if (h && f) {
          const m = t.options.layoutAnchor || void 0, d = S();
          ft(d, e.layoutBox, h.layoutBox, m);
          const y = S();
          ft(y, i, f.layoutBox, m), pi(d, y) || (u = !0), l.options.layoutRoot && (t.relativeTarget = y, t.relativeTargetOrigin = d, t.relativeParent = l);
        }
      }
    }
    t.notifyListeners("didUpdate", {
      layout: i,
      snapshot: e,
      delta: r,
      layoutDelta: s,
      hasLayoutChanged: a,
      hasRelativeLayoutChanged: u
    });
  } else if (t.isLead()) {
    const { onExitComplete: i } = t.options;
    i && i();
  }
  t.options.transition = void 0;
}
function xs(t) {
  W.value && O.nodes++, t.parent && (t.isProjecting() || (t.isProjectionDirty = t.parent.isProjectionDirty), t.isSharedProjectionDirty || (t.isSharedProjectionDirty = !!(t.isProjectionDirty || t.parent.isProjectionDirty || t.parent.isSharedProjectionDirty)), t.isTransformDirty || (t.isTransformDirty = t.parent.isTransformDirty));
}
function ws(t) {
  t.isProjectionDirty = t.isSharedProjectionDirty = t.isTransformDirty = !1;
}
function Ts(t) {
  t.clearSnapshot();
}
function xe(t) {
  t.clearMeasurements();
}
function Ss(t) {
  t.isLayoutDirty = !0, t.updateLayout();
}
function we(t) {
  t.isLayoutDirty = !1;
}
function As(t) {
  t.isAnimationBlocked && t.layout && !t.isLayoutDirty && (t.snapshot = t.layout, t.isLayoutDirty = !0);
}
function Es(t) {
  const { visualElement: e } = t.options;
  e && e.getProps().onBeforeLayoutMeasure && e.notify("BeforeLayoutMeasure"), t.resetTransform();
}
function Te(t) {
  t.finishAnimation(), t.targetDelta = t.relativeTarget = t.target = void 0, t.isProjectionDirty = !0;
}
function Ds(t) {
  t.resolveTargetDelta();
}
function Cs(t) {
  t.calcProjection();
}
function Ls(t) {
  t.resetSkewAndRotation();
}
function Vs(t) {
  t.removeLeadSnapshot();
}
function Se(t, e, i) {
  t.translate = w(e.translate, 0, i), t.scale = w(e.scale, 1, i), t.origin = e.origin, t.originPoint = e.originPoint;
}
function Ae(t, e, i, n) {
  t.min = w(e.min, i.min, n), t.max = w(e.max, i.max, n);
}
function bs(t, e, i, n) {
  Ae(t.x, e.x, i.x, n), Ae(t.y, e.y, i.y, n);
}
function Rs(t) {
  return t.animationValues && t.animationValues.opacityExit !== void 0;
}
var ks = {
  duration: 0.45,
  ease: [
    0.4,
    0,
    0.1,
    1
  ]
}, Ee = (t) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(t), De = Ee("applewebkit/") && !Ee("chrome/") ? Math.round : $;
function Ce(t) {
  t.min = De(t.min), t.max = De(t.max);
}
function Ms(t) {
  Ce(t.x), Ce(t.y);
}
function xi(t, e, i) {
  return t === "position" || t === "preserve-aspect" && !es(pe(e), pe(i), 0.2);
}
function js(t) {
  return t !== t.root && t.scroll?.wasRoot;
}
var Bs = Pi({
  attachResizeListener: (t, e) => J(t, "resize", e),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Et = { current: void 0 }, wi = Pi({
  measureScroll: (t) => ({
    x: t.scrollLeft,
    y: t.scrollTop
  }),
  defaultParent: () => {
    if (!Et.current) {
      const t = new Bs({});
      t.mount(window), t.setOptions({ layoutScroll: !0 }), Et.current = t;
    }
    return Et.current;
  },
  resetTransform: (t, e) => {
    t.style.transform = e !== void 0 ? e : "none";
  },
  checkIsScrollRoot: (t) => window.getComputedStyle(t).position === "fixed"
});
function Is(t = !0) {
  const e = D(Ut);
  if (e === null) return [!0, null];
  const { isPresent: i, onExitComplete: n, register: o } = e, c = xn();
  Ft(() => {
    if (t) return o(c);
  }, [t]);
  const s = ni(() => t && n && n(c), [
    c,
    n,
    t
  ]);
  return !i && n ? [!1, s] : [!0];
}
var Ti = Q({ strict: !1 }), Le = {
  animation: [
    "animate",
    "variants",
    "whileHover",
    "whileTap",
    "exit",
    "whileInView",
    "whileFocus",
    "whileDrag"
  ],
  exit: ["exit"],
  drag: ["drag", "dragControls"],
  focus: ["whileFocus"],
  hover: [
    "whileHover",
    "onHoverStart",
    "onHoverEnd"
  ],
  tap: [
    "whileTap",
    "onTap",
    "onTapStart",
    "onTapCancel"
  ],
  pan: [
    "onPan",
    "onPanStart",
    "onPanSessionStart",
    "onPanEnd"
  ],
  inView: [
    "whileInView",
    "onViewportEnter",
    "onViewportLeave"
  ],
  layout: ["layout", "layoutId"]
}, Ve = !1;
function Os() {
  if (Ve) return;
  const t = {};
  for (const e in Le) t[e] = { isEnabled: (i) => Le[e].some((n) => !!i[n]) };
  Ye(t), Ve = !0;
}
function Si() {
  return Os(), dn();
}
function Fs(t) {
  const e = Si();
  for (const i in t) e[i] = {
    ...e[i],
    ...t[i]
  };
  Ye(e);
}
var Us = /* @__PURE__ */ new Set([
  "animate",
  "exit",
  "variants",
  "initial",
  "style",
  "values",
  "variants",
  "transition",
  "transformTemplate",
  "custom",
  "inherit",
  "onBeforeLayoutMeasure",
  "onAnimationStart",
  "onAnimationComplete",
  "onUpdate",
  "onDragStart",
  "onDrag",
  "onDragEnd",
  "onMeasureDragConstraints",
  "onDirectionLock",
  "onDragTransitionEnd",
  "_dragX",
  "_dragY",
  "onHoverStart",
  "onHoverEnd",
  "onViewportEnter",
  "onViewportLeave",
  "globalTapTarget",
  "propagate",
  "ignoreStrict",
  "viewport"
]);
function dt(t) {
  return t.startsWith("while") || t.startsWith("drag") && t !== "draggable" || t.startsWith("layout") || t.startsWith("onTap") || t.startsWith("onPan") || t.startsWith("onLayout") || Us.has(t);
}
function Hs(t) {
  var e = /* @__PURE__ */ Object.create(null);
  return function(i) {
    return e[i] === void 0 && (e[i] = t(i)), e[i];
  };
}
var Ws = ze((() => {
})), zs = /* @__PURE__ */ Fi({ default: () => Ai }), be, Ai, Ns = ze((() => {
  Ws(), be = /^((children|dangerouslySetInnerHTML|key|ref|autoFocus|defaultValue|defaultChecked|innerHTML|suppressContentEditableWarning|suppressHydrationWarning|valueLink|abbr|accept|acceptCharset|accessKey|action|allow|allowUserMedia|allowPaymentRequest|allowFullScreen|allowTransparency|alt|async|autoComplete|autoPlay|capture|cellPadding|cellSpacing|challenge|charSet|checked|cite|classID|className|cols|colSpan|content|contentEditable|contextMenu|controls|controlsList|coords|crossOrigin|data|dateTime|decoding|default|defer|dir|disabled|disablePictureInPicture|disableRemotePlayback|download|draggable|encType|enterKeyHint|fetchpriority|fetchPriority|form|formAction|formEncType|formMethod|formNoValidate|formTarget|frameBorder|headers|height|hidden|high|href|hrefLang|htmlFor|httpEquiv|id|inputMode|integrity|is|keyParams|keyType|kind|label|lang|list|loading|loop|low|marginHeight|marginWidth|max|maxLength|media|mediaGroup|method|min|minLength|multiple|muted|name|nonce|noValidate|open|optimum|pattern|placeholder|playsInline|popover|popoverTarget|popoverTargetAction|poster|preload|profile|radioGroup|readOnly|referrerPolicy|rel|required|reversed|role|rows|rowSpan|sandbox|scope|scoped|scrolling|seamless|selected|shape|size|sizes|slot|span|spellCheck|src|srcDoc|srcLang|srcSet|start|step|style|summary|tabIndex|target|title|translate|type|useMap|value|width|wmode|wrap|about|datatype|inlist|prefix|property|resource|typeof|vocab|autoCapitalize|autoCorrect|autoSave|color|incremental|fallback|inert|itemProp|itemScope|itemType|itemID|itemRef|on|option|results|security|unselectable|accentHeight|accumulate|additive|alignmentBaseline|allowReorder|alphabetic|amplitude|arabicForm|ascent|attributeName|attributeType|autoReverse|azimuth|baseFrequency|baselineShift|baseProfile|bbox|begin|bias|by|calcMode|capHeight|clip|clipPathUnits|clipPath|clipRule|colorInterpolation|colorInterpolationFilters|colorProfile|colorRendering|contentScriptType|contentStyleType|cursor|cx|cy|d|decelerate|descent|diffuseConstant|direction|display|divisor|dominantBaseline|dur|dx|dy|edgeMode|elevation|enableBackground|end|exponent|externalResourcesRequired|fill|fillOpacity|fillRule|filter|filterRes|filterUnits|floodColor|floodOpacity|focusable|fontFamily|fontSize|fontSizeAdjust|fontStretch|fontStyle|fontVariant|fontWeight|format|from|fr|fx|fy|g1|g2|glyphName|glyphOrientationHorizontal|glyphOrientationVertical|glyphRef|gradientTransform|gradientUnits|hanging|horizAdvX|horizOriginX|ideographic|imageRendering|in|in2|intercept|k|k1|k2|k3|k4|kernelMatrix|kernelUnitLength|kerning|keyPoints|keySplines|keyTimes|lengthAdjust|letterSpacing|lightingColor|limitingConeAngle|local|markerEnd|markerMid|markerStart|markerHeight|markerUnits|markerWidth|mask|maskContentUnits|maskUnits|mathematical|mode|numOctaves|offset|opacity|operator|order|orient|orientation|origin|overflow|overlinePosition|overlineThickness|panose1|paintOrder|pathLength|patternContentUnits|patternTransform|patternUnits|pointerEvents|points|pointsAtX|pointsAtY|pointsAtZ|preserveAlpha|preserveAspectRatio|primitiveUnits|r|radius|refX|refY|renderingIntent|repeatCount|repeatDur|requiredExtensions|requiredFeatures|restart|result|rotate|rx|ry|scale|seed|shapeRendering|slope|spacing|specularConstant|specularExponent|speed|spreadMethod|startOffset|stdDeviation|stemh|stemv|stitchTiles|stopColor|stopOpacity|strikethroughPosition|strikethroughThickness|string|stroke|strokeDasharray|strokeDashoffset|strokeLinecap|strokeLinejoin|strokeMiterlimit|strokeOpacity|strokeWidth|surfaceScale|systemLanguage|tableValues|targetX|targetY|textAnchor|textDecoration|textRendering|textLength|to|transform|u1|u2|underlinePosition|underlineThickness|unicode|unicodeBidi|unicodeRange|unitsPerEm|vAlphabetic|vHanging|vIdeographic|vMathematical|values|vectorEffect|version|vertAdvY|vertOriginX|vertOriginY|viewBox|viewTarget|visibility|widths|wordSpacing|writingMode|x|xHeight|x1|x2|xChannelSelector|xlinkActuate|xlinkArcrole|xlinkHref|xlinkRole|xlinkShow|xlinkTitle|xlinkType|xmlBase|xmlns|xmlnsXlink|xmlLang|xmlSpace|y|y1|y2|yChannelSelector|z|zoomAndPan|for|class|autofocus)|(([Dd][Aa][Tt][Aa]|[Aa][Rr][Ii][Aa]|x)-.*))$/, Ai = /* @__PURE__ */ Hs(function(t) {
    return be.test(t) || t.charCodeAt(0) === 111 && t.charCodeAt(1) === 110 && t.charCodeAt(2) < 91;
  });
})), Ei = (t) => !dt(t);
function Gs(t) {
  typeof t == "function" && (Ei = (e) => e.startsWith("on") ? !dt(e) : t(e));
}
try {
  Gs((Ns(), Oi(zs)).default);
} catch {
}
function _s(t, e, i) {
  const n = {};
  for (const o in t)
    o === "values" && typeof t.values == "object" || mt(t[o]) || (Ei(o) || i === !0 && dt(o) || !e && !dt(o) || t.draggable && o.startsWith("onDrag")) && (n[o] = t[o]);
  return n;
}
var vt = /* @__PURE__ */ Q({});
function Xs(t, e) {
  if (Je(t)) {
    const { initial: i, animate: n } = t;
    return {
      initial: i === !1 || ut(i) ? i : void 0,
      animate: ut(n) ? n : void 0
    };
  }
  return t.inherit !== !1 ? e : {};
}
function $s(t) {
  const { initial: e, animate: i } = Xs(t, D(vt));
  return pt(() => ({
    initial: e,
    animate: i
  }), [Re(e), Re(i)]);
}
function Re(t) {
  return Array.isArray(t) ? t.join(" ") : t;
}
var Wt = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function Di(t, e, i) {
  for (const n in e) !mt(e[n]) && !sn(n, i) && (t[n] = e[n]);
}
function Ys({ transformTemplate: t }, e) {
  return pt(() => {
    const i = Wt();
    return Ji(i, e, t), Object.assign({}, i.vars, i.style);
  }, [e]);
}
function Ks(t, e) {
  const i = t.style || {}, n = {};
  return Di(n, i, t), Object.assign(n, Ys(t, e)), n;
}
function qs(t, e) {
  const i = {}, n = Ks(t, e);
  return t.drag && t.dragListener !== !1 && (i.draggable = !1, n.userSelect = n.WebkitUserSelect = n.WebkitTouchCallout = "none", n.touchAction = t.drag === !0 ? "none" : `pan-${t.drag === "x" ? "y" : "x"}`), t.tabIndex === void 0 && (t.onTap || t.onTapStart || t.whileTap) && (i.tabIndex = 0), i.style = n, i;
}
var Ci = () => ({
  ...Wt(),
  attrs: {}
});
function Zs(t, e, i, n) {
  const o = pt(() => {
    const c = Ci();
    return an(c, e, qi(n), t.transformTemplate, t.style), {
      ...c.attrs,
      style: { ...c.style }
    };
  }, [e]);
  if (t.style) {
    const c = {};
    Di(c, t.style, t), o.style = {
      ...c,
      ...o.style
    };
  }
  return o;
}
var Js = [
  "animate",
  "circle",
  "defs",
  "desc",
  "ellipse",
  "g",
  "image",
  "line",
  "filter",
  "marker",
  "mask",
  "metadata",
  "path",
  "pattern",
  "polygon",
  "polyline",
  "rect",
  "stop",
  "switch",
  "symbol",
  "svg",
  "text",
  "tspan",
  "use",
  "view"
];
function zt(t) {
  return typeof t != "string" || t.includes("-") ? !1 : !!(Js.indexOf(t) > -1 || /[A-Z]/u.test(t));
}
function Qs(t, e, i, { latestValues: n }, o, c = !1, s) {
  const r = (s ?? zt(t) ? Zs : qs)(e, n, o, t), a = _s(e, typeof t == "string", c), u = t !== ii ? {
    ...a,
    ...r,
    ref: i
  } : {}, { children: l } = e, h = pt(() => mt(l) ? l.get() : l, [l]);
  return gn(t, {
    ...u,
    children: h
  });
}
function to({ scrapeMotionValuesFromProps: t, createRenderState: e }, i, n, o) {
  return {
    latestValues: eo(i, n, o, t),
    renderState: e()
  };
}
function eo(t, e, i, n) {
  const o = {}, c = n(t, {});
  for (const f in c) o[f] = lt(c[f]);
  let { initial: s, animate: r } = t;
  const a = Je(t), u = Ui(t);
  e && u && !a && t.inherit !== !1 && (s === void 0 && (s = e.initial), r === void 0 && (r = e.animate));
  let l = i ? i.initial === !1 : !1;
  l = l || s === !1;
  const h = l ? r : s;
  if (h && typeof h != "boolean" && !Ot(h)) {
    const f = Array.isArray(h) ? h : [h];
    for (let m = 0; m < f.length; m++) {
      const d = $i(t, f[m]);
      if (d) {
        const { transitionEnd: y, transition: v, ...P } = d;
        for (const p in P) {
          let g = P[p];
          if (Array.isArray(g)) {
            const x = l ? g.length - 1 : 0;
            g = g[x];
          }
          g !== null && (o[p] = g);
        }
        for (const p in y) o[p] = y[p];
      }
    }
  }
  return o;
}
var Li = (t) => (e, i) => {
  const n = D(vt), o = D(Ut), c = () => to(t, e, n, o);
  return i ? c() : nn(c);
}, io = /* @__PURE__ */ Li({
  scrapeMotionValuesFromProps: Zi,
  createRenderState: Wt
}), no = /* @__PURE__ */ Li({
  scrapeMotionValuesFromProps: en,
  createRenderState: Ci
}), so = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function oo(t, e, i) {
  const n = G(i);
  si(() => {
    n.current = i;
  });
  const o = G(null);
  return ni((c) => {
    c && t.onMount?.(c), e && (c ? e.mount(c) : e.unmount());
    const s = n.current;
    if (typeof s == "function") if (c) {
      const r = s(c);
      typeof r == "function" && (o.current = r);
    } else o.current ? (o.current(), o.current = null) : s(c);
    else s && (s.current = c);
  }, [e]);
}
var Vi = Q({});
function z(t) {
  return t && typeof t == "object" && Object.prototype.hasOwnProperty.call(t, "current");
}
function ro(t, e, i, n, o, c) {
  const { visualElement: s } = D(vt), r = D(Ti), a = D(Ut), u = D(Qe), l = u.reducedMotion, h = u.skipAnimations, f = G(null), m = G(!1);
  n = n || r.renderer, !f.current && n && (f.current = n(t, {
    visualState: e,
    parent: s,
    props: i,
    presenceContext: a,
    blockInitialAnimation: a ? a.initial === !1 : !1,
    reducedMotionConfig: l,
    skipAnimations: h,
    isSVG: c
  }), m.current && f.current && (f.current.manuallyAnimateOnMount = !0));
  const d = f.current, y = D(Vi);
  d && !d.projection && o && (d.type === "html" || d.type === "svg") && ao(f.current, i, o, y);
  const v = G(!1);
  si(() => {
    d && v.current && d.update(i, a);
  });
  const P = i[_i], p = G(!!P && typeof window < "u" && !window.MotionHandoffIsComplete?.(P) && window.MotionHasOptimisedAnimation?.(P));
  return An(() => {
    m.current = !0, d && (v.current = !0, window.MotionIsMounted = !0, d.updateFeatures(), d.scheduleRenderMicrotask(), p.current && d.animationState && d.animationState.animateChanges());
  }), Ft(() => {
    d && (!p.current && d.animationState && d.animationState.animateChanges(), p.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(P);
    }), p.current = !1), d.enteringChildren = void 0);
  }), d;
}
function ao(t, e, i, n) {
  const { layoutId: o, layout: c, drag: s, dragConstraints: r, layoutScroll: a, layoutRoot: u, layoutAnchor: l, layoutCrossfade: h } = e;
  t.projection = new i(t.latestValues, e["data-framer-portal-id"] ? void 0 : bi(t.parent)), t.projection.setOptions({
    layoutId: o,
    layout: c,
    alwaysMeasureLayout: !!s || r && z(r),
    visualElement: t,
    animationType: typeof c == "string" ? c : "both",
    initialPromotionConfig: n,
    crossfade: h,
    layoutScroll: a,
    layoutRoot: u,
    layoutAnchor: l
  });
}
function bi(t) {
  if (t)
    return t.options.allowProjection !== !1 ? t.projection : bi(t.parent);
}
function Dt(t, { forwardMotionProps: e = !1, type: i } = {}, n, o) {
  n && Fs(n);
  const c = i ? i === "svg" : zt(t), s = c ? no : io;
  function r(u, l) {
    let h;
    const f = {
      ...D(Qe),
      ...u,
      layoutId: lo(u)
    }, { isStatic: m } = f, d = $s(u), y = s(u, m);
    if (!m && typeof window < "u") {
      co(f, n);
      const v = uo(f);
      h = v.MeasureLayout, d.visualElement = ro(t, y, f, o, v.ProjectionNode, c);
    }
    return Tn(vt.Provider, {
      value: d,
      children: [h && d.visualElement ? oi(h, {
        visualElement: d.visualElement,
        ...f
      }) : null, Qs(t, u, oo(y, d.visualElement, l), y, m, e, c)]
    });
  }
  r.displayName = `motion.${typeof t == "string" ? t : `create(${t.displayName ?? t.name ?? ""})`}`;
  const a = Pn(r);
  return a[so] = t, a;
}
function lo({ layoutId: t }) {
  const e = D(ri).id;
  return e && t !== void 0 ? e + "-" + t : t;
}
function co(t, e) {
  D(Ti).strict;
}
function uo(t) {
  const { drag: e, layout: i } = Si();
  if (!e && !i) return {};
  const n = {
    ...e,
    ...i
  };
  return {
    MeasureLayout: e?.isEnabled(t) || i?.isEnabled(t) ? n.MeasureLayout : void 0,
    ProjectionNode: n.ProjectionNode
  };
}
function ho(t, e) {
  if (typeof Proxy > "u") return Dt;
  const i = /* @__PURE__ */ new Map(), n = (c, s) => Dt(c, s, t, e), o = (c, s) => n(c, s);
  return new Proxy(o, { get: (c, s) => s === "create" ? n : (i.has(s) || i.set(s, Dt(s, void 0, t, e)), i.get(s)) });
}
var fo = (t, e) => e.isSVG ?? zt(t) ? new un(e) : new hn(e, { allowProjection: t !== ii }), mo = class extends j {
  constructor(t) {
    super(t), t.animationState || (t.animationState = Kn(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    Ot(t) && (this.unmountControls = t.subscribe(this.node));
  }
  mount() {
    this.updateAnimationControlsSubscription();
  }
  update() {
    const { animate: t } = this.node.getProps(), { animate: e } = this.node.prevProps || {};
    t !== e && this.updateAnimationControlsSubscription();
  }
  unmount() {
    this.node.animationState.reset(), this.unmountControls?.();
  }
}, po = 0, vo = class extends j {
  constructor() {
    super(...arguments), this.id = po++, this.isExitComplete = !1;
  }
  update() {
    if (!this.node.presenceContext) return;
    const { isPresent: t, onExitComplete: e } = this.node.presenceContext, { isPresent: i } = this.node.prevPresenceContext || {};
    if (!this.node.animationState || t === i) return;
    if (t && i === !1) {
      if (this.isExitComplete) {
        const { initial: o, custom: c } = this.node.getProps();
        if (typeof o == "string" || typeof o == "object" && o !== null && !Array.isArray(o)) {
          const s = X(this.node, o, c);
          if (s) {
            const { transition: r, transitionEnd: a, ...u } = s;
            for (const l in u) this.node.getValue(l)?.jump(u[l]);
          }
        }
        this.node.animationState.reset(), this.node.animationState.animateChanges();
      } else this.node.animationState.setActive("exit", !1);
      this.isExitComplete = !1;
      return;
    }
    const n = this.node.animationState.setActive("exit", !t);
    e && !t && n.then(() => {
      this.isExitComplete = !0, e(this.id);
    });
  }
  mount() {
    const { register: t, onExitComplete: e } = this.node.presenceContext || {};
    e && e(this.id), t && (this.unmount = t(this.id));
  }
  unmount() {
  }
}, yo = {
  animation: { Feature: mo },
  exit: { Feature: vo }
};
function tt(t) {
  return { point: {
    x: t.pageX,
    y: t.pageY
  } };
}
var go = (t) => (e) => Ht(e) && t(e, tt(e));
function q(t, e, i, n) {
  return J(t, e, go(i), n);
}
var Ri = ({ current: t }) => t ? t.ownerDocument.defaultView : null, ke = (t, e) => Math.abs(t - e);
function Po(t, e) {
  const i = ke(t.x, e.x), n = ke(t.y, e.y);
  return Math.sqrt(i ** 2 + n ** 2);
}
var Me = /* @__PURE__ */ new Set(["auto", "scroll"]), ki = class {
  constructor(t, e, { transformPagePoint: i, contextWindow: n = window, dragSnapToOrigin: o = !1, distanceThreshold: c = 3, element: s } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (h) => {
      this.handleScroll(h.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo)) return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = it(this.lastRawMoveEventInfo, this.transformPagePoint));
      const h = Ct(this.lastMoveEventInfo, this.history), f = this.startEvent !== null, m = Po(h.offset, {
        x: 0,
        y: 0
      }) >= this.distanceThreshold;
      if (!f && !m) return;
      const { point: d } = h, { timestamp: y } = C;
      this.history.push({
        ...d,
        timestamp: y
      });
      const { onStart: v, onMove: P } = this.handlers;
      f || (v && v(this.lastMoveEvent, h), this.startEvent = this.lastMoveEvent), P && P(this.lastMoveEvent, h);
    }, this.handlePointerMove = (h, f) => {
      this.lastMoveEvent = h, this.lastRawMoveEventInfo = f, this.lastMoveEventInfo = it(f, this.transformPagePoint), A.update(this.updatePoint, !0);
    }, this.handlePointerUp = (h, f) => {
      this.end();
      const { onEnd: m, onSessionEnd: d, resumeAnimation: y } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && y && y(), !(this.lastMoveEvent && this.lastMoveEventInfo)) return;
      const v = Ct(h.type === "pointercancel" ? this.lastMoveEventInfo : it(f, this.transformPagePoint), this.history);
      this.startEvent && m && m(h, v), d && d(h, v);
    }, !Ht(t)) return;
    this.dragSnapToOrigin = o, this.handlers = e, this.transformPagePoint = i, this.distanceThreshold = c, this.contextWindow = n || window;
    const r = it(tt(t), this.transformPagePoint), { point: a } = r, { timestamp: u } = C;
    this.history = [{
      ...a,
      timestamp: u
    }];
    const { onSessionStart: l } = e;
    l && l(t, Ct(r, this.history)), this.removeListeners = ti(q(this.contextWindow, "pointermove", this.handlePointerMove), q(this.contextWindow, "pointerup", this.handlePointerUp), q(this.contextWindow, "pointercancel", this.handlePointerUp)), s && this.startScrollTracking(s);
  }
  startScrollTracking(t) {
    let e = t.parentElement;
    for (; e; ) {
      const i = getComputedStyle(e);
      (Me.has(i.overflowX) || Me.has(i.overflowY)) && this.scrollPositions.set(e, {
        x: e.scrollLeft,
        y: e.scrollTop
      }), e = e.parentElement;
    }
    this.scrollPositions.set(window, {
      x: window.scrollX,
      y: window.scrollY
    }), window.addEventListener("scroll", this.onElementScroll, { capture: !0 }), window.addEventListener("scroll", this.onWindowScroll), this.removeScrollListeners = () => {
      window.removeEventListener("scroll", this.onElementScroll, { capture: !0 }), window.removeEventListener("scroll", this.onWindowScroll);
    };
  }
  handleScroll(t) {
    const e = this.scrollPositions.get(t);
    if (!e) return;
    const i = t === window, n = i ? {
      x: window.scrollX,
      y: window.scrollY
    } : {
      x: t.scrollLeft,
      y: t.scrollTop
    }, o = {
      x: n.x - e.x,
      y: n.y - e.y
    };
    o.x === 0 && o.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += o.x, this.lastMoveEventInfo.point.y += o.y) : this.history.length > 0 && (this.history[0].x -= o.x, this.history[0].y -= o.y), this.scrollPositions.set(t, n), A.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), Z(this.updatePoint);
  }
};
function it(t, e) {
  return e ? { point: e(t.point) } : t;
}
function je(t, e) {
  return {
    x: t.x - e.x,
    y: t.y - e.y
  };
}
function Ct({ point: t }, e) {
  return {
    point: t,
    delta: je(t, Mi(e)),
    offset: je(t, xo(e)),
    velocity: wo(e, 0.1)
  };
}
function xo(t) {
  return t[0];
}
function Mi(t) {
  return t[t.length - 1];
}
function wo(t, e) {
  if (t.length < 2) return {
    x: 0,
    y: 0
  };
  let i = t.length - 1, n = null;
  const o = Mi(t);
  for (; i >= 0 && (n = t[i], !(o.timestamp - n.timestamp > Jt(e))); )
    i--;
  if (!n) return {
    x: 0,
    y: 0
  };
  n === t[0] && t.length > 2 && o.timestamp - n.timestamp > Jt(e) * 2 && (n = t[1]);
  const c = Ki(o.timestamp - n.timestamp);
  if (c === 0) return {
    x: 0,
    y: 0
  };
  const s = {
    x: (o.x - n.x) / c,
    y: (o.y - n.y) / c
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function To(t, { min: e, max: i }, n) {
  return e !== void 0 && t < e ? t = n ? w(e, t, n.min) : Math.max(t, e) : i !== void 0 && t > i && (t = n ? w(i, t, n.max) : Math.min(t, i)), t;
}
function Be(t, e, i) {
  return {
    min: e !== void 0 ? t.min + e : void 0,
    max: i !== void 0 ? t.max + i - (t.max - t.min) : void 0
  };
}
function So(t, { top: e, left: i, bottom: n, right: o }) {
  return {
    x: Be(t.x, i, o),
    y: Be(t.y, e, n)
  };
}
function Ie(t, e) {
  let i = e.min - t.min, n = e.max - t.max;
  return e.max - e.min < t.max - t.min && ([i, n] = [n, i]), {
    min: i,
    max: n
  };
}
function Ao(t, e) {
  return {
    x: Ie(t.x, e.x),
    y: Ie(t.y, e.y)
  };
}
function Eo(t, e) {
  let i = 0.5;
  const n = E(t), o = E(e);
  return o > n ? i = kt(e.min, e.max - n, t.min) : n > o && (i = kt(t.min, t.max - o, e.min)), _e(0, 1, i);
}
function Do(t, e) {
  const i = {};
  return e.min !== void 0 && (i.min = e.min - t.min), e.max !== void 0 && (i.max = e.max - t.min), i;
}
var Bt = 0.35;
function Co(t = Bt) {
  return t === !1 ? t = 0 : t === !0 && (t = Bt), {
    x: Oe(t, "left", "right"),
    y: Oe(t, "top", "bottom")
  };
}
function Oe(t, e, i) {
  return {
    min: Fe(t, e),
    max: Fe(t, i)
  };
}
function Fe(t, e) {
  return typeof t == "number" ? t : t[e] || 0;
}
var Lo = /* @__PURE__ */ new WeakMap(), Vo = class {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = {
      x: 0,
      y: 0
    }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = S(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: e = !1, distanceThreshold: i } = {}) {
    const { presenceContext: n } = this.visualElement;
    if (n && n.isPresent === !1) return;
    const o = (l) => {
      e && this.snapToCursor(tt(l).point), this.stopAnimation();
    }, c = (l, h) => {
      const { drag: f, dragPropagation: m, onDragStart: d } = this.getProps();
      if (f && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = Ln(f), !this.openDragLock))
        return;
      this.latestPointerEvent = l, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), M((v) => {
        let P = this.getAxisMotionValue(v).get() || 0;
        if (ht.test(P)) {
          const { projection: p } = this.visualElement;
          if (p && p.layout) {
            const g = p.layout.layoutBox[v];
            g && (P = E(g) * (parseFloat(P) / 100));
          }
        }
        this.originPoint[v] = P;
      }), d && A.update(() => d(l, h), !1, !0), Yt(this.visualElement, "transform");
      const { animationState: y } = this.visualElement;
      y && y.setActive("whileDrag", !0);
    }, s = (l, h) => {
      this.latestPointerEvent = l, this.latestPanInfo = h;
      const { dragPropagation: f, dragDirectionLock: m, onDirectionLock: d, onDrag: y } = this.getProps();
      if (!f && !this.openDragLock) return;
      const { offset: v } = h;
      if (m && this.currentDirection === null) {
        this.currentDirection = Ro(v), this.currentDirection !== null && d && d(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, v), this.updateAxis("y", h.point, v), this.visualElement.render(), y && A.update(() => y(l, h), !1, !0);
    }, r = (l, h) => {
      this.latestPointerEvent = l, this.latestPanInfo = h, this.stop(l, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, a = () => {
      const { dragSnapToOrigin: l } = this.getProps();
      (l || this.constraints) && this.startAnimation({
        x: 0,
        y: 0
      });
    }, { dragSnapToOrigin: u } = this.getProps();
    this.panSession = new ki(t, {
      onSessionStart: o,
      onStart: c,
      onMove: s,
      onSessionEnd: r,
      resumeAnimation: a
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: u,
      distanceThreshold: i,
      contextWindow: Ri(this.visualElement),
      element: this.visualElement.current
    });
  }
  stop(t, e) {
    const i = t || this.latestPointerEvent, n = e || this.latestPanInfo, o = this.isDragging;
    if (this.cancel(), !o || !n || !i) return;
    const { velocity: c } = n;
    this.startAnimation(c);
    const { onDragEnd: s } = this.getProps();
    s && A.postRender(() => s(i, n));
  }
  cancel() {
    this.isDragging = !1;
    const { projection: t, animationState: e } = this.visualElement;
    t && (t.isAnimationBlocked = !1), this.endPanSession();
    const { dragPropagation: i } = this.getProps();
    !i && this.openDragLock && (this.openDragLock(), this.openDragLock = null), e && e.setActive("whileDrag", !1);
  }
  endPanSession() {
    this.panSession && this.panSession.end(), this.panSession = void 0;
  }
  updateAxis(t, e, i) {
    const { drag: n } = this.getProps();
    if (!i || !nt(t, n, this.currentDirection)) return;
    const o = this.getAxisMotionValue(t);
    let c = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (c = To(c, this.constraints[t], this.elastic[t])), o.set(c);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: e } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, n = this.constraints;
    t && z(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = So(i.layoutBox, t) : this.constraints = !1, this.elastic = Co(e), n !== this.constraints && !z(t) && i && this.constraints && !this.hasMutatedConstraints && M((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = Do(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: e } = this.getProps();
    if (!t || !z(t)) return !1;
    const i = t.current;
    mn(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: n } = this.visualElement;
    if (!n || !n.layout) return !1;
    n.root && (n.root.scroll = void 0, n.root.updateScroll());
    const o = Qi(i, n.root, this.visualElement.getTransformPagePoint());
    let c = Ao(n.layout.layoutBox, o);
    if (e) {
      const s = e(Ni(c));
      this.hasMutatedConstraints = !!s, s && (c = pn(s));
    }
    return c;
  }
  startAnimation(t) {
    const { drag: e, dragMomentum: i, dragElastic: n, dragTransition: o, dragSnapToOrigin: c, onDragTransitionEnd: s } = this.getProps(), r = this.constraints || {}, a = M((u) => {
      if (!nt(u, e, this.currentDirection)) return;
      let l = r && r[u] || {};
      (c === !0 || c === u) && (l = {
        min: 0,
        max: 0
      });
      const h = n ? 200 : 1e6, f = n ? 40 : 1e7, m = {
        type: "inertia",
        velocity: i ? t[u] : 0,
        bounceStiffness: h,
        bounceDamping: f,
        timeConstant: 750,
        restDelta: 1,
        restSpeed: 10,
        ...o,
        ...l
      };
      return this.startAxisValueAnimation(u, m);
    });
    return Promise.all(a).then(s);
  }
  startAxisValueAnimation(t, e) {
    const i = this.getAxisMotionValue(t);
    return Yt(this.visualElement, t), i.start(Xi(t, i, 0, e, this.visualElement, !1));
  }
  stopAnimation() {
    M((t) => this.getAxisMotionValue(t).stop());
  }
  getAxisMotionValue(t) {
    const e = `_drag${t.toUpperCase()}`, i = this.visualElement.getProps()[e];
    return i || this.visualElement.getValue(t, this.visualElement.latestValues[t] ?? 0);
  }
  snapToCursor(t) {
    M((e) => {
      const { drag: i } = this.getProps();
      if (!nt(e, i, this.currentDirection)) return;
      const { projection: n } = this.visualElement, o = this.getAxisMotionValue(e);
      if (n && n.layout) {
        const { min: c, max: s } = n.layout.layoutBox[e], r = o.get() || 0;
        o.set(t[e] - w(c, s, 0.5) + r);
      }
    });
  }
  scalePositionWithinConstraints() {
    if (!this.visualElement.current) return;
    const { drag: t, dragConstraints: e } = this.getProps(), { projection: i } = this.visualElement;
    if (!z(e) || !i || !this.constraints) return;
    this.stopAnimation();
    const n = {
      x: 0,
      y: 0
    };
    M((c) => {
      const s = this.getAxisMotionValue(c);
      if (s && this.constraints !== !1) {
        const r = s.get();
        n[c] = Eo({
          min: r,
          max: r
        }, this.constraints[c]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), M((c) => {
      if (!nt(c, t, null)) return;
      const s = this.getAxisMotionValue(c), { min: r, max: a } = this.constraints[c];
      s.set(w(r, a, n[c]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current) return;
    Lo.set(this.visualElement, this);
    const t = this.visualElement.current, e = q(t, "pointerdown", (a) => {
      const { drag: u, dragListener: l = !0 } = this.getProps(), h = a.target, f = h !== t && jn(h);
      u && l && !f && this.start(a);
    });
    let i;
    const n = () => {
      const { dragConstraints: a } = this.getProps();
      z(a) && a.current && (this.constraints = this.resolveRefConstraints(), i || (i = bo(t, a.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, c = o.addEventListener("measure", n);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), A.read(n);
    const s = J(window, "resize", () => this.scalePositionWithinConstraints()), r = o.addEventListener("didUpdate", (({ delta: a, hasLayoutChanged: u }) => {
      this.isDragging && u && (M((l) => {
        const h = this.getAxisMotionValue(l);
        h && (this.originPoint[l] += a[l].translate, h.set(h.get() + a[l].translate));
      }), this.visualElement.render());
    }));
    return () => {
      s(), e(), c(), r && r(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: e = !1, dragDirectionLock: i = !1, dragPropagation: n = !1, dragConstraints: o = !1, dragElastic: c = Bt, dragMomentum: s = !0 } = t;
    return {
      ...t,
      drag: e,
      dragDirectionLock: i,
      dragPropagation: n,
      dragConstraints: o,
      dragElastic: c,
      dragMomentum: s
    };
  }
};
function Ue(t) {
  let e = !0;
  return () => {
    if (e) {
      e = !1;
      return;
    }
    t();
  };
}
function bo(t, e, i) {
  const n = ne(t, Ue(i)), o = ne(e, Ue(i));
  return () => {
    n(), o();
  };
}
function nt(t, e, i) {
  return (e === !0 || e === t) && (i === null || i === t);
}
function Ro(t, e = 10) {
  let i = null;
  return Math.abs(t.y) > e ? i = "y" : Math.abs(t.x) > e && (i = "x"), i;
}
var ko = class extends j {
  constructor(t) {
    super(t), this.removeGroupControls = $, this.removeListeners = $, this.controls = new Vo(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || $;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: e } = this.node.prevProps || {};
    t !== e && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}, Lt = (t) => (e, i) => {
  t && A.update(() => t(e, i), !1, !0);
}, Mo = class extends j {
  constructor() {
    super(...arguments), this.removePointerDownListener = $;
  }
  onPointerDown(t) {
    this.session = new ki(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Ri(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: e, onPan: i, onPanEnd: n } = this.node.getProps();
    return {
      onSessionStart: Lt(t),
      onStart: Lt(e),
      onMove: Lt(i),
      onEnd: (o, c) => {
        delete this.session, n && A.postRender(() => n(o, c));
      }
    };
  }
  mount() {
    this.removePointerDownListener = q(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}, Vt = !1, jo = class extends yn {
  componentDidMount() {
    const { visualElement: t, layoutGroup: e, switchLayoutGroup: i, layoutId: n } = this.props, { projection: o } = t;
    o && (e.group && e.group.add(o), i && i.register && n && i.register(o), Vt && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), ct.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: e, visualElement: i, drag: n, isPresent: o } = this.props, { projection: c } = i;
    return c && (c.isPresent = o, t.layoutDependency !== e && c.setOptions({
      ...c.options,
      layoutDependency: e
    }), Vt = !0, n || t.layoutDependency !== e || e === void 0 || t.isPresent !== o ? c.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? c.promote() : c.relegate() || A.postRender(() => {
      const s = c.getStack();
      (!s || !s.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: e } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = e, i.root.didUpdate(), Ne.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: e, switchLayoutGroup: i } = this.props, { projection: n } = t;
    Vt = !0, n && (n.scheduleCheckAfterUnmount(), e && e.group && e.group.remove(n), i && i.deregister && i.deregister(n));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
};
function ji(t) {
  const [e, i] = Is(), n = D(ri);
  return oi(jo, {
    ...t,
    layoutGroup: n,
    switchLayoutGroup: D(Vi),
    isPresent: e,
    safeToRemove: i
  });
}
var Bo = {
  pan: { Feature: Mo },
  drag: {
    Feature: ko,
    ProjectionNode: wi,
    MeasureLayout: ji
  }
};
function He(t, e, i) {
  const { props: n } = t;
  t.animationState && n.whileHover && t.animationState.setActive("whileHover", i === "Start");
  const o = n["onHover" + i];
  o && A.postRender(() => o(e, tt(e)));
}
var Io = class extends j {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = bn(t, (e, i) => (He(this.node, i, "Start"), (n) => He(this.node, n, "End"))));
  }
  unmount() {
  }
}, Oo = class extends j {
  constructor() {
    super(...arguments), this.isActive = !1;
  }
  onFocus() {
    let t = !1;
    try {
      t = this.node.current.matches(":focus-visible");
    } catch {
      t = !0;
    }
    !t || !this.node.animationState || (this.node.animationState.setActive("whileFocus", !0), this.isActive = !0);
  }
  onBlur() {
    !this.isActive || !this.node.animationState || (this.node.animationState.setActive("whileFocus", !1), this.isActive = !1);
  }
  mount() {
    this.unmount = ti(J(this.node.current, "focus", () => this.onFocus()), J(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
};
function We(t, e, i) {
  const { props: n } = t;
  if (t.current instanceof HTMLButtonElement && t.current.disabled) return;
  t.animationState && n.whileTap && t.animationState.setActive("whileTap", i === "Start");
  const o = n["onTap" + (i === "End" ? "" : i)];
  o && A.postRender(() => o(e, tt(e)));
}
var Fo = class extends j {
  mount() {
    const { current: t } = this.node;
    if (!t) return;
    const { globalTapTarget: e, propagate: i } = this.node.props;
    this.unmount = In(t, (n, o) => (We(this.node, o, "Start"), (c, { success: s }) => We(this.node, c, s ? "End" : "Cancel")), {
      useGlobalTarget: e,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}, It = /* @__PURE__ */ new WeakMap(), bt = /* @__PURE__ */ new WeakMap(), Uo = (t) => {
  const e = It.get(t.target);
  e && e(t);
}, Ho = (t) => {
  t.forEach(Uo);
};
function Wo({ root: t, ...e }) {
  const i = t || document;
  bt.has(i) || bt.set(i, {});
  const n = bt.get(i), o = JSON.stringify(e);
  return n[o] || (n[o] = new IntersectionObserver(Ho, {
    root: t,
    ...e
  })), n[o];
}
function zo(t, e, i) {
  const n = Wo(e);
  return It.set(t, i), n.observe(t), () => {
    It.delete(t), n.unobserve(t);
  };
}
var No = {
  some: 0,
  all: 1
}, Go = class extends j {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: e, margin: i, amount: n = "some", once: o } = t, c = {
      root: e ? e.current : void 0,
      rootMargin: i,
      threshold: typeof n == "number" ? n : No[n]
    }, s = (r) => {
      const { isIntersecting: a } = r;
      if (this.isInView === a || (this.isInView = a, o && !a && this.hasEnteredView)) return;
      a && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", a);
      const { onViewportEnter: u, onViewportLeave: l } = this.node.getProps(), h = a ? u : l;
      h && h(r);
    };
    this.stopObserver = zo(this.node.current, c, s);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u") return;
    const { props: t, prevProps: e } = this.node;
    [
      "amount",
      "margin",
      "root"
    ].some(_o(t, e)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
};
function _o({ viewport: t = {} }, { viewport: e = {} } = {}) {
  return (i) => t[i] !== e[i];
}
var Xo = {
  inView: { Feature: Go },
  tap: { Feature: Fo },
  focus: { Feature: Oo },
  hover: { Feature: Io }
}, $o = { layout: {
  ProjectionNode: wi,
  MeasureLayout: ji
} }, Yo = {
  ...yo,
  ...Xo,
  ...Bo,
  ...$o
}, tr = /* @__PURE__ */ ho(Yo, fo);
export {
  An as a,
  Ut as i,
  Is as n,
  ri as o,
  Cn as r,
  tr as t
};

//# sourceMappingURL=proxy.js.map