import { a as Ri, i as bi, n as Ue, r as ki } from "./rolldown-runtime.js";
import { i as Mi, t as ji } from "./vendor/react.js";
import { A as Bi, B as He, Ct as Ii, Dt as We, Et as ze, G as _t, H as Ne, I as A, J as _, K as ft, L as N, M as Ge, N as lt, Ot as Lt, P as Bt, Q as Oi, R as Fi, S as Ui, St as X, T as _e, U as Hi, V as Xe, W as Wi, X as zi, Y as Ni, Z as Gi, _ as U, _t as _i, a as Xi, at as ct, b as H, bt as Vt, c as $i, ct as $e, d as Yi, dt as C, f as qi, ft as vt, g as yt, h as Xt, ht as Ki, i as Zi, it as T, j as Ye, k as qe, kt as Ji, l as Qi, lt as K, m as tn, n as en, o as nn, ot as sn, p as on, pt as W, q as $t, r as rn, s as an, st as gt, t as Ke, u as Yt, ut as E, v as ln, vt as qt, w as cn, wt as un, x as hn, xt as Ze, y as Kt, yt as fn, z as Je } from "./MotionConfigContext.js";
var Rt = ji(), v = /* @__PURE__ */ Ri(Mi(), 1), Qe = (0, v.createContext)({}), dn = typeof window < "u", mn = dn ? v.useLayoutEffect : v.useEffect, It = /* @__PURE__ */ (0, v.createContext)(null);
function ti(t, e, i, n = 0, o = 1) {
  const c = Array.from(t).sort((a, u) => a.sortNodePosition(u)).indexOf(e), s = t.size, r = (s - 1) * n;
  return typeof i == "function" ? i(c, s) : o === 1 ? c * n : r - c * n;
}
function bt(t, e, i = {}) {
  const n = _(t, e, i.type === "exit" ? t.presenceContext?.custom : void 0);
  let { transition: o = t.getDefaultTransition() || {} } = n || {};
  i.transitionOverride && (o = i.transitionOverride);
  const c = n ? () => Promise.all(Ne(t, n, i)) : () => Promise.resolve(), s = t.variantChildren && t.variantChildren.size ? (a = 0) => {
    const { delayChildren: u = 0, staggerChildren: l, staggerDirection: h } = o;
    return pn(t, e, a, u, l, h, i);
  } : () => Promise.resolve(), { when: r } = o;
  if (r) {
    const [a, u] = r === "beforeChildren" ? [c, s] : [s, c];
    return a().then(() => u());
  } else return Promise.all([c(), s(i.delay)]);
}
function pn(t, e, i = 0, n = 0, o = 0, c = 1, s) {
  const r = [];
  for (const a of t.variantChildren)
    a.notify("AnimationStart", e), r.push(bt(a, e, {
      ...s,
      delay: i + (typeof n == "function" ? 0 : n) + ti(t.variantChildren, a, n, o, c)
    }).then(() => a.notify("AnimationComplete", e)));
  return Promise.all(r);
}
function vn(t, e, i = {}) {
  t.notify("AnimationStart", e);
  let n;
  if (Array.isArray(e)) {
    const o = e.map((c) => bt(t, c, i));
    n = Promise.all(o);
  } else if (typeof e == "string") n = bt(t, e, i);
  else {
    const o = typeof e == "function" ? _(t, e, i.custom) : e;
    n = Promise.all(Ne(t, o, i));
  }
  return n.then(() => {
    t.notify("AnimationComplete", e);
  });
}
function yn(t) {
  return Ii(t) && "offsetHeight" in t && !("ownerSVGElement" in t);
}
var k = {
  x: !1,
  y: !1
};
function ei() {
  return k.x || k.y;
}
function gn(t) {
  return t === "x" || t === "y" ? k[t] ? null : (k[t] = !0, () => {
    k[t] = !1;
  }) : k.x || k.y ? null : (k.x = k.y = !0, () => {
    k.x = k.y = !1;
  });
}
function ii(t, e) {
  const i = Xe(t), n = new AbortController(), o = {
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
function xn(t) {
  return !(t.pointerType === "touch" || ei());
}
function Pn(t, e, i = {}) {
  const [n, o, c] = ii(t, i);
  return n.forEach((s) => {
    let r = !1, a = !1, u;
    const l = () => {
      s.removeEventListener("pointerleave", d);
    }, h = (y) => {
      u && (u(y), u = void 0), l();
    }, f = (y) => {
      r = !1, window.removeEventListener("pointerup", f), window.removeEventListener("pointercancel", f), a && (a = !1, h(y));
    }, m = () => {
      r = !0, window.addEventListener("pointerup", f, o), window.addEventListener("pointercancel", f, o);
    }, d = (y) => {
      if (y.pointerType !== "touch") {
        if (r) {
          a = !0;
          return;
        }
        h(y);
      }
    }, g = (y) => {
      if (!xn(y)) return;
      a = !1;
      const P = e(s, y);
      typeof P == "function" && (u = P, s.addEventListener("pointerleave", d, o));
    };
    s.addEventListener("pointerenter", g, o), s.addEventListener("pointerdown", m, o);
  }), c;
}
var ni = (t, e) => e ? t === e ? !0 : ni(t, e.parentElement) : !1, Ot = (t) => t.pointerType === "mouse" ? typeof t.button != "number" || t.button <= 0 : t.isPrimary !== !1, wn = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function Tn(t) {
  return wn.has(t.tagName) || t.isContentEditable === !0;
}
var Sn = /* @__PURE__ */ new Set([
  "INPUT",
  "SELECT",
  "TEXTAREA"
]);
function An(t) {
  return Sn.has(t.tagName) || t.isContentEditable === !0;
}
var it = /* @__PURE__ */ new WeakSet();
function Zt(t) {
  return (e) => {
    e.key === "Enter" && t(e);
  };
}
function xt(t, e) {
  t.dispatchEvent(new PointerEvent("pointer" + e, {
    isPrimary: !0,
    bubbles: !0
  }));
}
var En = (t, e) => {
  const i = t.currentTarget;
  if (!i) return;
  const n = Zt(() => {
    if (it.has(i)) return;
    xt(i, "down");
    const o = Zt(() => {
      xt(i, "up");
    }), c = () => xt(i, "cancel");
    i.addEventListener("keyup", o, e), i.addEventListener("blur", c, e);
  });
  i.addEventListener("keydown", n, e), i.addEventListener("blur", () => i.removeEventListener("keydown", n), e);
};
function Jt(t) {
  return Ot(t) && !ei();
}
var Qt = /* @__PURE__ */ new WeakSet();
function Dn(t, e, i = {}) {
  const [n, o, c] = ii(t, i), s = (r) => {
    const a = r.currentTarget;
    if (!Jt(r) || Qt.has(r)) return;
    it.add(a), i.stopPropagation && Qt.add(r);
    const u = e(a, r), l = (m, d) => {
      window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", f), it.has(a) && it.delete(a), Jt(m) && typeof u == "function" && u(m, { success: d });
    }, h = (m) => {
      l(m, a === window || a === document || i.useGlobalTarget || ni(a, m.target));
    }, f = (m) => {
      l(m, !1);
    };
    window.addEventListener("pointerup", h, o), window.addEventListener("pointercancel", f, o);
  };
  return n.forEach((r) => {
    (i.useGlobalTarget ? window : r).addEventListener("pointerdown", s, o), yn(r) && (r.addEventListener("focus", (a) => En(a, o)), !Tn(r) && !r.hasAttribute("tabindex") && (r.tabIndex = 0));
  }), c;
}
var nt = /* @__PURE__ */ new WeakMap(), st, si = (t, e, i) => (n, o) => o && o[0] ? o[0][t + "Size"] : Je(n) && "getBBox" in n ? n.getBBox()[e] : n[i], Cn = /* @__PURE__ */ si("inline", "width", "offsetWidth"), Ln = /* @__PURE__ */ si("block", "height", "offsetHeight");
function Vn({ target: t, borderBoxSize: e }) {
  nt.get(t)?.forEach((i) => {
    i(t, {
      get width() {
        return Cn(t, e);
      },
      get height() {
        return Ln(t, e);
      }
    });
  });
}
function Rn(t) {
  t.forEach(Vn);
}
function bn() {
  typeof ResizeObserver > "u" || (st = new ResizeObserver(Rn));
}
function kn(t, e) {
  st || bn();
  const i = Xe(t);
  return i.forEach((n) => {
    let o = nt.get(n);
    o || (o = /* @__PURE__ */ new Set(), nt.set(n, o)), o.add(e), st?.observe(n);
  }), () => {
    i.forEach((n) => {
      const o = nt.get(n);
      o?.delete(e), o?.size || st?.unobserve(n);
    });
  };
}
var ot = /* @__PURE__ */ new Set(), G;
function Mn() {
  G = () => {
    const t = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    ot.forEach((e) => e(t));
  }, window.addEventListener("resize", G);
}
function jn(t) {
  return ot.add(t), G || Mn(), () => {
    ot.delete(t), !ot.size && typeof G == "function" && (window.removeEventListener("resize", G), G = void 0);
  };
}
function te(t, e) {
  return typeof t == "function" ? jn(t) : kn(t, e);
}
var j = class {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}, Bn = Ge.length;
function oi(t) {
  if (!t) return;
  if (!t.isControllingVariants) {
    const i = t.parent ? oi(t.parent) || {} : {};
    return t.props.initial !== void 0 && (i.initial = t.props.initial), i;
  }
  const e = {};
  for (let i = 0; i < Bn; i++) {
    const n = Ge[i], o = t.props[n];
    (lt(o) || o === !1) && (e[n] = o);
  }
  return e;
}
function ri(t, e) {
  if (!Array.isArray(e)) return !1;
  const i = e.length;
  if (i !== t.length) return !1;
  for (let n = 0; n < i; n++) if (e[n] !== t[n]) return !1;
  return !0;
}
var In = [...Ye].reverse(), On = Ye.length;
function Fn(t) {
  return (e) => Promise.all(e.map(({ animation: i, options: n }) => vn(t, i, n)));
}
function Un(t) {
  let e = Fn(t), i = ee(), n = !0, o = !1;
  const c = (u) => (l, h) => {
    const f = _(t, h, u === "exit" ? t.presenceContext?.custom : void 0);
    if (f) {
      const { transition: m, transitionEnd: d, ...g } = f;
      l = {
        ...l,
        ...g,
        ...d
      };
    }
    return l;
  };
  function s(u) {
    e = u(t);
  }
  function r(u) {
    const { props: l } = t, h = oi(t.parent) || {}, f = [], m = /* @__PURE__ */ new Set();
    let d = {}, g = 1 / 0;
    for (let P = 0; P < On; P++) {
      const p = In[P], x = i[p], w = l[p] !== void 0 ? l[p] : h[p], L = lt(w), R = p === u ? x.isActive : null;
      R === !1 && (g = P);
      let Q = w === h[p] && w !== l[p] && L;
      if (Q && (n || o) && t.manuallyAnimateOnMount && (Q = !1), x.protectedKeys = { ...d }, !x.isActive && R === null || !w && !x.prevProp || Bt(w) || typeof w == "boolean") continue;
      if (p === "exit" && x.isActive && R !== !0) {
        x.prevResolvedValues && (d = {
          ...d,
          ...x.prevResolvedValues
        });
        continue;
      }
      const mt = Hn(x.prevProp, w);
      let pt = mt || p === u && x.isActive && !Q && L || P > g && L, Ht = !1;
      const Wt = Array.isArray(w) ? w : [w];
      let $ = Wt.reduce(c(p), {});
      R === !1 && ($ = {});
      const { prevResolvedValues: zt = {} } = x, Li = {
        ...zt,
        ...$
      }, Nt = (S) => {
        pt = !0, m.has(S) && (Ht = !0, m.delete(S)), x.needsAnimating[S] = !0;
        const V = t.getValue(S);
        V && (V.liveStyle = !1);
      };
      for (const S in Li) {
        const V = $[S], B = zt[S];
        if (d.hasOwnProperty(S)) continue;
        let F = !1;
        $t(V) && $t(B) ? F = !ri(V, B) || mt : F = V !== B, F ? V != null ? Nt(S) : m.add(S) : V !== void 0 && m.has(S) ? Nt(S) : x.protectedKeys[S] = !0;
      }
      x.prevProp = w, x.prevResolvedValues = $, x.isActive && (d = {
        ...d,
        ...$
      }), (n || o) && t.blockInitialAnimation && (pt = !1);
      const Gt = Q && mt;
      pt && (!Gt || Ht) && f.push(...Wt.map((S) => {
        const V = { type: p };
        if (typeof S == "string" && (n || o) && !Gt && t.manuallyAnimateOnMount && t.parent) {
          const { parent: B } = t, F = _(B, S);
          if (B.enteringChildren && F) {
            const { delayChildren: Vi } = F.transition || {};
            V.delay = ti(B.enteringChildren, t, Vi);
          }
        }
        return {
          animation: S,
          options: V
        };
      }));
    }
    if (m.size) {
      const P = {};
      if (typeof l.initial != "boolean") {
        const p = _(t, Array.isArray(l.initial) ? l.initial[0] : l.initial);
        p && p.transition && (P.transition = p.transition);
      }
      m.forEach((p) => {
        const x = t.getBaseTarget(p), w = t.getValue(p);
        w && (w.liveStyle = !0), P[p] = x ?? null;
      }), f.push({ animation: P });
    }
    let y = !!f.length;
    return n && (l.initial === !1 || l.initial === l.animate) && !t.manuallyAnimateOnMount && (y = !1), n = !1, o = !1, y ? e(f) : Promise.resolve();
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
      i = ee(), o = !0;
    }
  };
}
function Hn(t, e) {
  return typeof e == "string" ? e !== t : Array.isArray(e) ? !ri(e, t) : !1;
}
function I(t = !1) {
  return {
    isActive: t,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function ee() {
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
function kt(t, e) {
  t.min = e.min, t.max = e.max;
}
function b(t, e) {
  kt(t.x, e.x), kt(t.y, e.y);
}
function ie(t, e) {
  t.translate = e.translate, t.scale = e.scale, t.originPoint = e.originPoint, t.origin = e.origin;
}
var Wn = 0.9999, zn = 1.0001, Nn = -0.01, Gn = 0.01;
function D(t) {
  return t.max - t.min;
}
function _n(t, e, i) {
  return Math.abs(t - e) <= i;
}
function ne(t, e, i, n = 0.5) {
  t.origin = n, t.originPoint = T(e.min, e.max, t.origin), t.scale = D(i) / D(e), t.translate = T(i.min, i.max, t.origin) - t.originPoint, (t.scale >= Wn && t.scale <= zn || isNaN(t.scale)) && (t.scale = 1), (t.translate >= Nn && t.translate <= Gn || isNaN(t.translate)) && (t.translate = 0);
}
function Y(t, e, i, n) {
  ne(t.x, e.x, i.x, n ? n.originX : void 0), ne(t.y, e.y, i.y, n ? n.originY : void 0);
}
function se(t, e, i, n = 0) {
  t.min = (n ? T(i.min, i.max, n) : i.min) + e.min, t.max = t.min + D(e);
}
function Xn(t, e, i, n) {
  se(t.x, e.x, i.x, n?.x), se(t.y, e.y, i.y, n?.y);
}
function oe(t, e, i, n = 0) {
  const o = n ? T(i.min, i.max, n) : i.min;
  t.min = e.min - o, t.max = t.min + D(e);
}
function ut(t, e, i, n) {
  oe(t.x, e.x, i.x, n?.x), oe(t.y, e.y, i.y, n?.y);
}
function re(t, e, i, n, o) {
  return t -= e, t = Xt(t, 1 / i, n), o !== void 0 && (t = Xt(t, 1 / o, n)), t;
}
function $n(t, e = 0, i = 1, n = 0.5, o, c = t, s = t) {
  if (ct.test(e) && (e = parseFloat(e), e = T(s.min, s.max, e / 100) - s.min), typeof e != "number") return;
  let r = T(c.min, c.max, n);
  t === c && (r -= e), t.min = re(t.min, e, i, r, o), t.max = re(t.max, e, i, r, o);
}
function ae(t, e, [i, n, o], c, s) {
  $n(t, e[i], e[n], e[o], e.scale, c, s);
}
var Yn = [
  "x",
  "scaleX",
  "originX"
], qn = [
  "y",
  "scaleY",
  "originY"
];
function le(t, e, i, n) {
  ae(t.x, e, Yn, i ? i.x : void 0, n ? n.x : void 0), ae(t.y, e, qn, i ? i.y : void 0, n ? n.y : void 0);
}
function ce(t) {
  return t.translate === 0 && t.scale === 1;
}
function ai(t) {
  return ce(t.x) && ce(t.y);
}
function ue(t, e) {
  return t.min === e.min && t.max === e.max;
}
function Kn(t, e) {
  return ue(t.x, e.x) && ue(t.y, e.y);
}
function he(t, e) {
  return Math.round(t.min) === Math.round(e.min) && Math.round(t.max) === Math.round(e.max);
}
function li(t, e) {
  return he(t.x, e.x) && he(t.y, e.y);
}
function fe(t) {
  return D(t.x) / D(t.y);
}
function de(t, e) {
  return t.translate === e.translate && t.scale === e.scale && t.originPoint === e.originPoint;
}
function M(t) {
  return [t("x"), t("y")];
}
function Zn(t, e, i) {
  let n = "";
  const o = t.x.translate / e.x, c = t.y.translate / e.y, s = i?.z || 0;
  if ((o || c || s) && (n = `translate3d(${o}px, ${c}px, ${s}px) `), (e.x !== 1 || e.y !== 1) && (n += `scale(${1 / e.x}, ${1 / e.y}) `), i) {
    const { transformPerspective: u, rotate: l, pathRotation: h, rotateX: f, rotateY: m, skewX: d, skewY: g } = i;
    u && (n = `perspective(${u}px) ${n}`), l && (n += `rotate(${l}deg) `), h && (n += `rotate(${h}deg) `), f && (n += `rotateX(${f}deg) `), m && (n += `rotateY(${m}deg) `), d && (n += `skewX(${d}deg) `), g && (n += `skewY(${g}deg) `);
  }
  const r = t.x.scale * e.x, a = t.y.scale * e.y;
  return (r !== 1 || a !== 1) && (n += `scale(${r}, ${a})`), n || "none";
}
var ci = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomLeftRadius",
  "borderBottomRightRadius"
], Jn = ci.length, me = (t) => typeof t == "string" ? parseFloat(t) : t, pe = (t) => typeof t == "number" || sn.test(t);
function Qn(t, e, i, n, o, c) {
  o ? (t.opacity = T(0, i.opacity ?? 1, ts(n)), t.opacityExit = T(e.opacity ?? 1, 0, es(n))) : c && (t.opacity = T(e.opacity ?? 1, i.opacity ?? 1, n));
  for (let s = 0; s < Jn; s++) {
    const r = ci[s];
    let a = ve(e, r), u = ve(i, r);
    a === void 0 && u === void 0 || (a || (a = 0), u || (u = 0), a === 0 || u === 0 || pe(a) === pe(u) ? (t[r] = Math.max(T(me(a), me(u), n), 0), (ct.test(u) || ct.test(a)) && (t[r] += "%")) : t[r] = u);
  }
  (e.rotate || i.rotate) && (t.rotate = T(e.rotate || 0, i.rotate || 0, n));
}
function ve(t, e) {
  return t[e] !== void 0 ? t[e] : t.borderRadius;
}
var ts = /* @__PURE__ */ ui(0, 0.5, Ki), es = /* @__PURE__ */ ui(0.5, 0.95, X);
function ui(t, e, i) {
  return (n) => n < t ? 0 : n > e ? 1 : i(Vt(t, e, n));
}
function Z(t, e, i, n = { passive: !0 }) {
  return t.addEventListener(e, i, n), () => t.removeEventListener(e, i);
}
var is = (t, e) => t.depth - e.depth, ns = class {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    We(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    Lt(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(is), this.isDirty = !1, this.children.forEach(t);
  }
};
function ss(t, e) {
  const i = $e.now(), n = ({ timestamp: o }) => {
    const c = o - i;
    c >= e && (K(n), t(c - e));
  };
  return E.setup(n, !0), () => K(n);
}
function rt(t) {
  return ft(t) ? t.get() : t;
}
var os = class {
  constructor() {
    this.members = [];
  }
  add(t) {
    We(this.members, t);
    for (let e = this.members.length - 1; e >= 0; e--) {
      const i = this.members[e];
      if (i === t || i === this.lead || i === this.prevLead) continue;
      const n = i.instance;
      (!n || n.isConnected === !1) && !i.snapshot && (Lt(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (Lt(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
}, at = {
  hasAnimatedSinceResize: !0,
  hasEverUpdated: !1
}, O = {
  nodes: 0,
  calculatedTargetDeltas: 0,
  calculatedProjections: 0
}, Pt = [
  "",
  "X",
  "Y",
  "Z"
], rs = 1e3, as = 0;
function wt(t, e, i, n) {
  const { latestValues: o } = e;
  o[t] && (i[t] = o[t], e.setStaticValue(t, 0), n && (n[t] = 0));
}
function hi(t) {
  if (t.hasCheckedOptimisedAppear = !0, t.root === t) return;
  const { visualElement: e } = t.options;
  if (!e) return;
  const i = Hi(e);
  if (window.MotionHasOptimisedAnimation(i, "transform")) {
    const { layout: o, layoutId: c } = t.options;
    window.MotionCancelOptimisedAnimation(i, "transform", E, !(o || c));
  }
  const { parent: n } = t;
  n && !n.hasCheckedOptimisedAppear && hi(n);
}
function fi({ attachResizeListener: t, defaultParent: e, measureScroll: i, checkIsScrollRoot: n, resetTransform: o }) {
  return class {
    constructor(s = {}, r = e?.()) {
      this.id = as++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = {
        x: 1,
        y: 1
      }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, W.value && (O.nodes = O.calculatedTargetDeltas = O.calculatedProjections = 0), this.nodes.forEach(us), this.nodes.forEach(vs), this.nodes.forEach(ys), this.nodes.forEach(hs), W.addProjectionMetrics && W.addProjectionMetrics(O);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = r ? r.root || r : this, this.path = r ? [...r.path, r] : [], this.parent = r, this.depth = r ? r.depth + 1 : 0;
      for (let a = 0; a < this.path.length; a++) this.path[a].shouldResetTransform = !0;
      this.root === this && (this.nodes = new ns());
    }
    addEventListener(s, r) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new fn()), this.eventHandlers.get(s).add(r);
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
      this.isSVG = Je(s) && !Fi(s), this.instance = s;
      const { layoutId: r, layout: a, visualElement: u } = this.options;
      if (u && !u.current && u.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (a || r) && (this.isLayoutDirty = !0), t) {
        let l, h = 0;
        const f = () => this.root.updateBlockedByResize = !1;
        E.read(() => {
          h = window.innerWidth;
        }), t(s, () => {
          const m = window.innerWidth;
          m !== h && (h = m, this.root.updateBlockedByResize = !0, l && l(), l = ss(f, 250), at.hasAnimatedSinceResize && (at.hasAnimatedSinceResize = !1, this.nodes.forEach(xe)));
        });
      }
      r && this.root.registerSharedNode(r, this), this.options.animate !== !1 && u && (r || a) && this.addEventListener("didUpdate", ({ delta: l, hasLayoutChanged: h, hasRelativeLayoutChanged: f, layout: m }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const d = this.options.transition || u.getDefaultTransition() || Ts, { onLayoutAnimationStart: g, onLayoutAnimationComplete: y } = u.getProps(), P = !this.targetLayout || !li(this.targetLayout, m), p = !h && f;
        if (this.options.layoutRoot || this.resumeFrom || p || h && (P || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const x = {
            ...Gi(d, "layout"),
            onPlay: g,
            onComplete: y
          };
          (u.shouldReduceMotion || this.options.layoutRoot) && (x.delay = 0, x.type = !1), this.startAnimation(x), this.setAnimationOrigin(l, p, x.path);
        } else
          h || xe(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = m;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), K(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(gs), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && hi(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty) return;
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), r && this.nodes.forEach(ds), this.nodes.forEach(ye);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(ge);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(ms), this.nodes.forEach(ps), this.nodes.forEach(ls), this.nodes.forEach(cs)) : this.nodes.forEach(ge), this.clearAllSnapshots();
      const s = $e.now();
      C.delta = ze(0, 1e3 / 60, s - C.timestamp), C.timestamp = s, C.isProcessing = !0, vt.update.process(C), vt.preRender.process(C), vt.render.process(C), C.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, He.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(fs), this.sharedNodes.forEach(xs);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, E.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      E.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !D(this.snapshot.measuredBox.x) && !D(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty)) return;
      if (this.resumeFrom && !this.resumeFrom.instance) for (let a = 0; a < this.path.length; a++) this.path[a].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = A()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, r = this.projectionDelta && !ai(this.projectionDelta), a = this.getTransformTemplate(), u = a ? a(this.latestValues, "") : void 0, l = u !== this.prevTransformTemplateValue;
      s && this.instance && (r || H(this.latestValues) || l) && (o(this.instance, u), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const r = this.measurePageBox();
      let a = this.removeElementScroll(r);
      return s && (a = this.removeTransform(a)), Ss(a), {
        animationId: this.root.animationId,
        measuredBox: r,
        layoutBox: a,
        latestValues: {},
        source: this.id
      };
    }
    measurePageBox() {
      const { visualElement: s } = this.options;
      if (!s) return A();
      const r = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(As))) {
        const { scroll: a } = this.root;
        a && (U(r.x, a.offset.x), U(r.y, a.offset.y));
      }
      return r;
    }
    removeElementScroll(s) {
      const r = A();
      if (b(r, s), this.scroll?.wasRoot) return r;
      for (let a = 0; a < this.path.length; a++) {
        const u = this.path[a], { scroll: l, options: h } = u;
        u !== this.root && l && h.layoutScroll && (l.wasRoot && b(r, s), U(r.x, l.offset.x), U(r.y, l.offset.y));
      }
      return r;
    }
    applyTransform(s, r = !1, a) {
      const u = a || A();
      b(u, s);
      for (let l = 0; l < this.path.length; l++) {
        const h = this.path[l];
        !r && h.options.layoutScroll && h.scroll && h !== h.root && (U(u.x, -h.scroll.offset.x), U(u.y, -h.scroll.offset.y)), H(h.latestValues) && yt(u, h.latestValues, h.layout?.layoutBox);
      }
      return H(this.latestValues) && yt(u, this.latestValues, this.layout?.layoutBox), u;
    }
    removeTransform(s) {
      const r = A();
      b(r, s);
      for (let a = 0; a < this.path.length; a++) {
        const u = this.path[a];
        if (!H(u.latestValues)) continue;
        let l;
        u.instance && (Kt(u.latestValues) && u.updateSnapshot(), l = A(), b(l, u.measurePageBox())), le(r, u.latestValues, u.snapshot?.layoutBox, l);
      }
      return H(this.latestValues) && le(r, this.latestValues), r;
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
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = A(), this.targetWithTransforms = A()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), Xn(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : b(this.target, this.layout.layoutBox), on(this.target, this.targetDelta)) : b(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0), W.value && O.calculatedTargetDeltas++);
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Kt(this.parent.latestValues) || ln(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, r, a) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = A(), this.relativeTargetOrigin = A(), ut(this.relativeTargetOrigin, r, a, this.options.layoutAnchor || void 0), b(this.relativeTarget, this.relativeTargetOrigin);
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
      b(this.layoutCorrected, this.layout.layoutBox);
      const h = this.treeScale.x, f = this.treeScale.y;
      tn(this.layoutCorrected, this.treeScale, this.path, r), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = A());
      const { target: m } = s;
      if (!m) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (ie(this.prevProjectionDelta.x, this.projectionDelta.x), ie(this.prevProjectionDelta.y, this.projectionDelta.y)), Y(this.projectionDelta, this.layoutCorrected, m, this.latestValues), (this.treeScale.x !== h || this.treeScale.y !== f || !de(this.projectionDelta.x, this.prevProjectionDelta.x) || !de(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", m)), W.value && O.calculatedProjections++;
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
      const m = A(), d = (u ? u.source : void 0) !== (this.layout ? this.layout.source : void 0), g = this.getStack(), y = !g || g.members.length <= 1, P = !!(d && !y && this.options.crossfade === !0 && !this.path.some(ws));
      this.animationProgress = 0;
      let p;
      const x = a?.interpolateProjection(s);
      this.mixTargetDelta = (w) => {
        const L = w / 1e3, R = x?.(L);
        R ? (f.x.translate = R.x, f.x.scale = T(s.x.scale, 1, L), f.x.origin = s.x.origin, f.x.originPoint = s.x.originPoint, f.y.translate = R.y, f.y.scale = T(s.y.scale, 1, L), f.y.origin = s.y.origin, f.y.originPoint = s.y.originPoint) : (Pe(f.x, s.x, L), Pe(f.y, s.y, L)), this.setTargetDelta(f), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (ut(m, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), Ps(this.relativeTarget, this.relativeTargetOrigin, m, L), p && Kn(this.relativeTarget, p) && (this.isProjectionDirty = !1), p || (p = A()), b(p, this.relativeTarget)), d && (this.animationValues = h, Qn(h, l, this.latestValues, L, P, y)), R && R.rotate !== void 0 && (this.animationValues || (this.animationValues = h), this.animationValues.pathRotation = R.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = L;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (K(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = E.update(() => {
        at.hasAnimatedSinceResize = !0, gt.layout++, this.motionValue || (this.motionValue = Oi(0)), this.motionValue.jump(0, !1), this.currentAnimation = en(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (r) => {
            this.mixTargetDelta(r), s.onUpdate && s.onUpdate(r);
          },
          onStop: () => {
            gt.layout--;
          },
          onComplete: () => {
            gt.layout--, s.onComplete && s.onComplete(), this.completeAnimation();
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
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(rs), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead();
      let { targetWithTransforms: r, target: a, layout: u, latestValues: l } = s;
      if (!(!r || !a || !u)) {
        if (this !== s && this.layout && u && di(this.options.animationType, this.layout.layoutBox, u.layoutBox)) {
          a = this.target || A();
          const h = D(this.layout.layoutBox.x);
          a.x.min = s.target.x.min, a.x.max = a.x.min + h;
          const f = D(this.layout.layoutBox.y);
          a.y.min = s.target.y.min, a.y.max = a.y.min + f;
        }
        b(r, a), yt(r, l), Y(this.projectionDeltaWithTransform, this.layoutCorrected, r, l);
      }
    }
    registerSharedNode(s, r) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new os()), this.sharedNodes.get(s).add(r);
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
      a.z && wt("z", s, u, this.animationValues);
      for (let l = 0; l < Pt.length; l++)
        wt(`rotate${Pt[l]}`, s, u, this.animationValues), wt(`skew${Pt[l]}`, s, u, this.animationValues);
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
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = rt(r?.pointerEvents) || "", s.transform = a ? a(this.latestValues, "") : "none";
        return;
      }
      const u = this.getLead();
      if (!this.projectionDelta || !this.layout || !u.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = rt(r?.pointerEvents) || ""), this.hasProjected && !H(this.latestValues) && (s.transform = a ? a({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const l = u.animationValues || u.latestValues;
      this.applyTransformsToTarget();
      let h = Zn(this.projectionDeltaWithTransform, this.treeScale, l);
      a && (h = a(l, h)), s.transform = h;
      const { x: f, y: m } = this.projectionDelta;
      s.transformOrigin = `${f.origin * 100}% ${m.origin * 100}% 0`, u.animationValues ? s.opacity = u === this ? l.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : l.opacityExit : s.opacity = u === this ? l.opacity !== void 0 ? l.opacity : "" : l.opacityExit !== void 0 ? l.opacityExit : 0;
      for (const d in Yt) {
        if (l[d] === void 0) continue;
        const { correct: g, applyTo: y, isCSSVariable: P } = Yt[d], p = h === "none" ? l[d] : g(l[d], u);
        if (y) {
          const x = y.length;
          for (let w = 0; w < x; w++) s[y[w]] = p;
        } else P ? this.options.visualElement.renderState.vars[d] = p : s[d] = p;
      }
      this.options.layoutId && (s.pointerEvents = u === this ? rt(r?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(ye), this.root.sharedNodes.clear();
    }
  };
}
function ls(t) {
  t.updateLayout();
}
function cs(t) {
  const e = t.resumeFrom?.snapshot || t.snapshot;
  if (t.isLead() && t.layout && e && t.hasListeners("didUpdate")) {
    const { layoutBox: i, measuredBox: n } = t.layout, { animationType: o } = t.options, c = e.source !== t.layout.source;
    if (o === "size") M((l) => {
      const h = c ? e.measuredBox[l] : e.layoutBox[l], f = D(h);
      h.min = i[l].min, h.max = h.min + f;
    });
    else if (o === "x" || o === "y") {
      const l = o === "x" ? "y" : "x";
      kt(c ? e.measuredBox[l] : e.layoutBox[l], i[l]);
    } else di(o, e.layoutBox, i) && M((l) => {
      const h = c ? e.measuredBox[l] : e.layoutBox[l], f = D(i[l]);
      h.max = h.min + f, t.relativeTarget && !t.currentAnimation && (t.isProjectionDirty = !0, t.relativeTarget[l].max = t.relativeTarget[l].min + f);
    });
    const s = N();
    Y(s, i, e.layoutBox);
    const r = N();
    c ? Y(r, t.applyTransform(n, !0), e.measuredBox) : Y(r, i, e.layoutBox);
    const a = !ai(s);
    let u = !1;
    if (!t.resumeFrom) {
      const l = t.getClosestProjectingParent();
      if (l && !l.resumeFrom) {
        const { snapshot: h, layout: f } = l;
        if (h && f) {
          const m = t.options.layoutAnchor || void 0, d = A();
          ut(d, e.layoutBox, h.layoutBox, m);
          const g = A();
          ut(g, i, f.layoutBox, m), li(d, g) || (u = !0), l.options.layoutRoot && (t.relativeTarget = g, t.relativeTargetOrigin = d, t.relativeParent = l);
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
function us(t) {
  W.value && O.nodes++, t.parent && (t.isProjecting() || (t.isProjectionDirty = t.parent.isProjectionDirty), t.isSharedProjectionDirty || (t.isSharedProjectionDirty = !!(t.isProjectionDirty || t.parent.isProjectionDirty || t.parent.isSharedProjectionDirty)), t.isTransformDirty || (t.isTransformDirty = t.parent.isTransformDirty));
}
function hs(t) {
  t.isProjectionDirty = t.isSharedProjectionDirty = t.isTransformDirty = !1;
}
function fs(t) {
  t.clearSnapshot();
}
function ye(t) {
  t.clearMeasurements();
}
function ds(t) {
  t.isLayoutDirty = !0, t.updateLayout();
}
function ge(t) {
  t.isLayoutDirty = !1;
}
function ms(t) {
  t.isAnimationBlocked && t.layout && !t.isLayoutDirty && (t.snapshot = t.layout, t.isLayoutDirty = !0);
}
function ps(t) {
  const { visualElement: e } = t.options;
  e && e.getProps().onBeforeLayoutMeasure && e.notify("BeforeLayoutMeasure"), t.resetTransform();
}
function xe(t) {
  t.finishAnimation(), t.targetDelta = t.relativeTarget = t.target = void 0, t.isProjectionDirty = !0;
}
function vs(t) {
  t.resolveTargetDelta();
}
function ys(t) {
  t.calcProjection();
}
function gs(t) {
  t.resetSkewAndRotation();
}
function xs(t) {
  t.removeLeadSnapshot();
}
function Pe(t, e, i) {
  t.translate = T(e.translate, 0, i), t.scale = T(e.scale, 1, i), t.origin = e.origin, t.originPoint = e.originPoint;
}
function we(t, e, i, n) {
  t.min = T(e.min, i.min, n), t.max = T(e.max, i.max, n);
}
function Ps(t, e, i, n) {
  we(t.x, e.x, i.x, n), we(t.y, e.y, i.y, n);
}
function ws(t) {
  return t.animationValues && t.animationValues.opacityExit !== void 0;
}
var Ts = {
  duration: 0.45,
  ease: [
    0.4,
    0,
    0.1,
    1
  ]
}, Te = (t) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(t), Se = Te("applewebkit/") && !Te("chrome/") ? Math.round : X;
function Ae(t) {
  t.min = Se(t.min), t.max = Se(t.max);
}
function Ss(t) {
  Ae(t.x), Ae(t.y);
}
function di(t, e, i) {
  return t === "position" || t === "preserve-aspect" && !_n(fe(e), fe(i), 0.2);
}
function As(t) {
  return t !== t.root && t.scroll?.wasRoot;
}
var Es = fi({
  attachResizeListener: (t, e) => Z(t, "resize", e),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Tt = { current: void 0 }, mi = fi({
  measureScroll: (t) => ({
    x: t.scrollLeft,
    y: t.scrollTop
  }),
  defaultParent: () => {
    if (!Tt.current) {
      const t = new Es({});
      t.mount(window), t.setOptions({ layoutScroll: !0 }), Tt.current = t;
    }
    return Tt.current;
  },
  resetTransform: (t, e) => {
    t.style.transform = e !== void 0 ? e : "none";
  },
  checkIsScrollRoot: (t) => window.getComputedStyle(t).position === "fixed"
});
function Ds(t = !0) {
  const e = (0, v.useContext)(It);
  if (e === null) return [!0, null];
  const { isPresent: i, onExitComplete: n, register: o } = e, c = (0, v.useId)();
  (0, v.useEffect)(() => {
    if (t) return o(c);
  }, [t]);
  const s = (0, v.useCallback)(() => t && n && n(c), [
    c,
    n,
    t
  ]);
  return !i && n ? [!1, s] : [!0];
}
var pi = (0, v.createContext)({ strict: !1 }), Ee = {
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
}, De = !1;
function Cs() {
  if (De) return;
  const t = {};
  for (const e in Ee) t[e] = { isEnabled: (i) => Ee[e].some((n) => !!i[n]) };
  _e(t), De = !0;
}
function vi() {
  return Cs(), cn();
}
function Ls(t) {
  const e = vi();
  for (const i in t) e[i] = {
    ...e[i],
    ...t[i]
  };
  _e(e);
}
var Vs = /* @__PURE__ */ new Set([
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
function ht(t) {
  return t.startsWith("while") || t.startsWith("drag") && t !== "draggable" || t.startsWith("layout") || t.startsWith("onTap") || t.startsWith("onPan") || t.startsWith("onLayout") || Vs.has(t);
}
function Rs(t) {
  var e = /* @__PURE__ */ Object.create(null);
  return function(i) {
    return e[i] === void 0 && (e[i] = t(i)), e[i];
  };
}
var bs = Ue((() => {
})), ks = /* @__PURE__ */ ki({ default: () => yi }), Ce, yi, Ms = Ue((() => {
  bs(), Ce = /^((children|dangerouslySetInnerHTML|key|ref|autoFocus|defaultValue|defaultChecked|innerHTML|suppressContentEditableWarning|suppressHydrationWarning|valueLink|abbr|accept|acceptCharset|accessKey|action|allow|allowUserMedia|allowPaymentRequest|allowFullScreen|allowTransparency|alt|async|autoComplete|autoPlay|capture|cellPadding|cellSpacing|challenge|charSet|checked|cite|classID|className|cols|colSpan|content|contentEditable|contextMenu|controls|controlsList|coords|crossOrigin|data|dateTime|decoding|default|defer|dir|disabled|disablePictureInPicture|disableRemotePlayback|download|draggable|encType|enterKeyHint|fetchpriority|fetchPriority|form|formAction|formEncType|formMethod|formNoValidate|formTarget|frameBorder|headers|height|hidden|high|href|hrefLang|htmlFor|httpEquiv|id|inputMode|integrity|is|keyParams|keyType|kind|label|lang|list|loading|loop|low|marginHeight|marginWidth|max|maxLength|media|mediaGroup|method|min|minLength|multiple|muted|name|nonce|noValidate|open|optimum|pattern|placeholder|playsInline|popover|popoverTarget|popoverTargetAction|poster|preload|profile|radioGroup|readOnly|referrerPolicy|rel|required|reversed|role|rows|rowSpan|sandbox|scope|scoped|scrolling|seamless|selected|shape|size|sizes|slot|span|spellCheck|src|srcDoc|srcLang|srcSet|start|step|style|summary|tabIndex|target|title|translate|type|useMap|value|width|wmode|wrap|about|datatype|inlist|prefix|property|resource|typeof|vocab|autoCapitalize|autoCorrect|autoSave|color|incremental|fallback|inert|itemProp|itemScope|itemType|itemID|itemRef|on|option|results|security|unselectable|accentHeight|accumulate|additive|alignmentBaseline|allowReorder|alphabetic|amplitude|arabicForm|ascent|attributeName|attributeType|autoReverse|azimuth|baseFrequency|baselineShift|baseProfile|bbox|begin|bias|by|calcMode|capHeight|clip|clipPathUnits|clipPath|clipRule|colorInterpolation|colorInterpolationFilters|colorProfile|colorRendering|contentScriptType|contentStyleType|cursor|cx|cy|d|decelerate|descent|diffuseConstant|direction|display|divisor|dominantBaseline|dur|dx|dy|edgeMode|elevation|enableBackground|end|exponent|externalResourcesRequired|fill|fillOpacity|fillRule|filter|filterRes|filterUnits|floodColor|floodOpacity|focusable|fontFamily|fontSize|fontSizeAdjust|fontStretch|fontStyle|fontVariant|fontWeight|format|from|fr|fx|fy|g1|g2|glyphName|glyphOrientationHorizontal|glyphOrientationVertical|glyphRef|gradientTransform|gradientUnits|hanging|horizAdvX|horizOriginX|ideographic|imageRendering|in|in2|intercept|k|k1|k2|k3|k4|kernelMatrix|kernelUnitLength|kerning|keyPoints|keySplines|keyTimes|lengthAdjust|letterSpacing|lightingColor|limitingConeAngle|local|markerEnd|markerMid|markerStart|markerHeight|markerUnits|markerWidth|mask|maskContentUnits|maskUnits|mathematical|mode|numOctaves|offset|opacity|operator|order|orient|orientation|origin|overflow|overlinePosition|overlineThickness|panose1|paintOrder|pathLength|patternContentUnits|patternTransform|patternUnits|pointerEvents|points|pointsAtX|pointsAtY|pointsAtZ|preserveAlpha|preserveAspectRatio|primitiveUnits|r|radius|refX|refY|renderingIntent|repeatCount|repeatDur|requiredExtensions|requiredFeatures|restart|result|rotate|rx|ry|scale|seed|shapeRendering|slope|spacing|specularConstant|specularExponent|speed|spreadMethod|startOffset|stdDeviation|stemh|stemv|stitchTiles|stopColor|stopOpacity|strikethroughPosition|strikethroughThickness|string|stroke|strokeDasharray|strokeDashoffset|strokeLinecap|strokeLinejoin|strokeMiterlimit|strokeOpacity|strokeWidth|surfaceScale|systemLanguage|tableValues|targetX|targetY|textAnchor|textDecoration|textRendering|textLength|to|transform|u1|u2|underlinePosition|underlineThickness|unicode|unicodeBidi|unicodeRange|unitsPerEm|vAlphabetic|vHanging|vIdeographic|vMathematical|values|vectorEffect|version|vertAdvY|vertOriginX|vertOriginY|viewBox|viewTarget|visibility|widths|wordSpacing|writingMode|x|xHeight|x1|x2|xChannelSelector|xlinkActuate|xlinkArcrole|xlinkHref|xlinkRole|xlinkShow|xlinkTitle|xlinkType|xmlBase|xmlns|xmlnsXlink|xmlLang|xmlSpace|y|y1|y2|yChannelSelector|z|zoomAndPan|for|class|autofocus)|(([Dd][Aa][Tt][Aa]|[Aa][Rr][Ii][Aa]|x)-.*))$/, yi = /* @__PURE__ */ Rs(function(t) {
    return Ce.test(t) || t.charCodeAt(0) === 111 && t.charCodeAt(1) === 110 && t.charCodeAt(2) < 91;
  });
})), gi = (t) => !ht(t);
function js(t) {
  typeof t == "function" && (gi = (e) => e.startsWith("on") ? !ht(e) : t(e));
}
try {
  js((Ms(), bi(ks)).default);
} catch {
}
function Bs(t, e, i) {
  const n = {};
  for (const o in t)
    o === "values" && typeof t.values == "object" || ft(t[o]) || (gi(o) || i === !0 && ht(o) || !e && !ht(o) || t.draggable && o.startsWith("onDrag")) && (n[o] = t[o]);
  return n;
}
var dt = /* @__PURE__ */ (0, v.createContext)({});
function Is(t, e) {
  if (qe(t)) {
    const { initial: i, animate: n } = t;
    return {
      initial: i === !1 || lt(i) ? i : void 0,
      animate: lt(n) ? n : void 0
    };
  }
  return t.inherit !== !1 ? e : {};
}
function Os(t) {
  const { initial: e, animate: i } = Is(t, (0, v.useContext)(dt));
  return (0, v.useMemo)(() => ({
    initial: e,
    animate: i
  }), [Le(e), Le(i)]);
}
function Le(t) {
  return Array.isArray(t) ? t.join(" ") : t;
}
var Ft = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function xi(t, e, i) {
  for (const n in e) !ft(e[n]) && !Qi(n, i) && (t[n] = e[n]);
}
function Fs({ transformTemplate: t }, e) {
  return (0, v.useMemo)(() => {
    const i = Ft();
    return Yi(i, e, t), Object.assign({}, i.vars, i.style);
  }, [e]);
}
function Us(t, e) {
  const i = t.style || {}, n = {};
  return xi(n, i, t), Object.assign(n, Fs(t, e)), n;
}
function Hs(t, e) {
  const i = {}, n = Us(t, e);
  return t.drag && t.dragListener !== !1 && (i.draggable = !1, n.userSelect = n.WebkitUserSelect = n.WebkitTouchCallout = "none", n.touchAction = t.drag === !0 ? "none" : `pan-${t.drag === "x" ? "y" : "x"}`), t.tabIndex === void 0 && (t.onTap || t.onTapStart || t.whileTap) && (i.tabIndex = 0), i.style = n, i;
}
var Pi = () => ({
  ...Ft(),
  attrs: {}
});
function Ws(t, e, i, n) {
  const o = (0, v.useMemo)(() => {
    const c = Pi();
    return nn(c, e, Xi(n), t.transformTemplate, t.style), {
      ...c.attrs,
      style: { ...c.style }
    };
  }, [e]);
  if (t.style) {
    const c = {};
    xi(c, t.style, t), o.style = {
      ...c,
      ...o.style
    };
  }
  return o;
}
var zs = [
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
function Ut(t) {
  return typeof t != "string" || t.includes("-") ? !1 : !!(zs.indexOf(t) > -1 || /[A-Z]/u.test(t));
}
function Ns(t, e, i, { latestValues: n }, o, c = !1, s) {
  const r = (s ?? Ut(t) ? Ws : Hs)(e, n, o, t), a = Bs(e, typeof t == "string", c), u = t !== v.Fragment ? {
    ...a,
    ...r,
    ref: i
  } : {}, { children: l } = e, h = (0, v.useMemo)(() => ft(l) ? l.get() : l, [l]);
  return (0, v.createElement)(t, {
    ...u,
    children: h
  });
}
function Gs({ scrapeMotionValuesFromProps: t, createRenderState: e }, i, n, o) {
  return {
    latestValues: _s(i, n, o, t),
    renderState: e()
  };
}
function _s(t, e, i, n) {
  const o = {}, c = n(t, {});
  for (const f in c) o[f] = rt(c[f]);
  let { initial: s, animate: r } = t;
  const a = qe(t), u = Bi(t);
  e && u && !a && t.inherit !== !1 && (s === void 0 && (s = e.initial), r === void 0 && (r = e.animate));
  let l = i ? i.initial === !1 : !1;
  l = l || s === !1;
  const h = l ? r : s;
  if (h && typeof h != "boolean" && !Bt(h)) {
    const f = Array.isArray(h) ? h : [h];
    for (let m = 0; m < f.length; m++) {
      const d = Ni(t, f[m]);
      if (d) {
        const { transitionEnd: g, transition: y, ...P } = d;
        for (const p in P) {
          let x = P[p];
          if (Array.isArray(x)) {
            const w = l ? x.length - 1 : 0;
            x = x[w];
          }
          x !== null && (o[p] = x);
        }
        for (const p in g) o[p] = g[p];
      }
    }
  }
  return o;
}
var wi = (t) => (e, i) => {
  const n = (0, v.useContext)(dt), o = (0, v.useContext)(It), c = () => Gs(t, e, n, o);
  return i ? c() : Ji(c);
}, Xs = /* @__PURE__ */ wi({
  scrapeMotionValuesFromProps: $i,
  createRenderState: Ft
}), $s = /* @__PURE__ */ wi({
  scrapeMotionValuesFromProps: Zi,
  createRenderState: Pi
}), Ys = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function qs(t, e, i) {
  const n = (0, v.useRef)(i);
  (0, v.useInsertionEffect)(() => {
    n.current = i;
  });
  const o = (0, v.useRef)(null);
  return (0, v.useCallback)((c) => {
    c && t.onMount?.(c), e && (c ? e.mount(c) : e.unmount());
    const s = n.current;
    if (typeof s == "function") if (c) {
      const r = s(c);
      typeof r == "function" && (o.current = r);
    } else o.current ? (o.current(), o.current = null) : s(c);
    else s && (s.current = c);
  }, [e]);
}
var Ti = (0, v.createContext)({});
function z(t) {
  return t && typeof t == "object" && Object.prototype.hasOwnProperty.call(t, "current");
}
function Ks(t, e, i, n, o, c) {
  const { visualElement: s } = (0, v.useContext)(dt), r = (0, v.useContext)(pi), a = (0, v.useContext)(It), u = (0, v.useContext)(Ke), l = u.reducedMotion, h = u.skipAnimations, f = (0, v.useRef)(null), m = (0, v.useRef)(!1);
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
  const d = f.current, g = (0, v.useContext)(Ti);
  d && !d.projection && o && (d.type === "html" || d.type === "svg") && Zs(f.current, i, o, g);
  const y = (0, v.useRef)(!1);
  (0, v.useInsertionEffect)(() => {
    d && y.current && d.update(i, a);
  });
  const P = i[Wi], p = (0, v.useRef)(!!P && typeof window < "u" && !window.MotionHandoffIsComplete?.(P) && window.MotionHasOptimisedAnimation?.(P));
  return mn(() => {
    m.current = !0, d && (y.current = !0, window.MotionIsMounted = !0, d.updateFeatures(), d.scheduleRenderMicrotask(), p.current && d.animationState && d.animationState.animateChanges());
  }), (0, v.useEffect)(() => {
    d && (!p.current && d.animationState && d.animationState.animateChanges(), p.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(P);
    }), p.current = !1), d.enteringChildren = void 0);
  }), d;
}
function Zs(t, e, i, n) {
  const { layoutId: o, layout: c, drag: s, dragConstraints: r, layoutScroll: a, layoutRoot: u, layoutAnchor: l, layoutCrossfade: h } = e;
  t.projection = new i(t.latestValues, e["data-framer-portal-id"] ? void 0 : Si(t.parent)), t.projection.setOptions({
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
function Si(t) {
  if (t)
    return t.options.allowProjection !== !1 ? t.projection : Si(t.parent);
}
function St(t, { forwardMotionProps: e = !1, type: i } = {}, n, o) {
  n && Ls(n);
  const c = i ? i === "svg" : Ut(t), s = c ? $s : Xs;
  function r(u, l) {
    let h;
    const f = {
      ...(0, v.useContext)(Ke),
      ...u,
      layoutId: Js(u)
    }, { isStatic: m } = f, d = Os(u), g = s(u, m);
    if (!m && typeof window < "u") {
      Qs(f, n);
      const y = to(f);
      h = y.MeasureLayout, d.visualElement = Ks(t, g, f, o, y.ProjectionNode, c);
    }
    return (0, Rt.jsxs)(dt.Provider, {
      value: d,
      children: [h && d.visualElement ? (0, Rt.jsx)(h, {
        visualElement: d.visualElement,
        ...f
      }) : null, Ns(t, u, qs(g, d.visualElement, l), g, m, e, c)]
    });
  }
  r.displayName = `motion.${typeof t == "string" ? t : `create(${t.displayName ?? t.name ?? ""})`}`;
  const a = (0, v.forwardRef)(r);
  return a[Ys] = t, a;
}
function Js({ layoutId: t }) {
  const e = (0, v.useContext)(Qe).id;
  return e && t !== void 0 ? e + "-" + t : t;
}
function Qs(t, e) {
  (0, v.useContext)(pi).strict;
}
function to(t) {
  const { drag: e, layout: i } = vi();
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
function eo(t, e) {
  if (typeof Proxy > "u") return St;
  const i = /* @__PURE__ */ new Map(), n = (c, s) => St(c, s, t, e), o = (c, s) => n(c, s);
  return new Proxy(o, { get: (c, s) => s === "create" ? n : (i.has(s) || i.set(s, St(s, void 0, t, e)), i.get(s)) });
}
var io = (t, e) => e.isSVG ?? Ut(t) ? new rn(e) : new an(e, { allowProjection: t !== v.Fragment }), no = class extends j {
  constructor(t) {
    super(t), t.animationState || (t.animationState = Un(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    Bt(t) && (this.unmountControls = t.subscribe(this.node));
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
}, so = 0, oo = class extends j {
  constructor() {
    super(...arguments), this.id = so++, this.isExitComplete = !1;
  }
  update() {
    if (!this.node.presenceContext) return;
    const { isPresent: t, onExitComplete: e } = this.node.presenceContext, { isPresent: i } = this.node.prevPresenceContext || {};
    if (!this.node.animationState || t === i) return;
    if (t && i === !1) {
      if (this.isExitComplete) {
        const { initial: o, custom: c } = this.node.getProps();
        if (typeof o == "string" || typeof o == "object" && o !== null && !Array.isArray(o)) {
          const s = _(this.node, o, c);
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
}, ro = {
  animation: { Feature: no },
  exit: { Feature: oo }
};
function J(t) {
  return { point: {
    x: t.pageX,
    y: t.pageY
  } };
}
var ao = (t) => (e) => Ot(e) && t(e, J(e));
function q(t, e, i, n) {
  return Z(t, e, ao(i), n);
}
var Ai = ({ current: t }) => t ? t.ownerDocument.defaultView : null, Ve = (t, e) => Math.abs(t - e);
function lo(t, e) {
  const i = Ve(t.x, e.x), n = Ve(t.y, e.y);
  return Math.sqrt(i ** 2 + n ** 2);
}
var Re = /* @__PURE__ */ new Set(["auto", "scroll"]), Ei = class {
  constructor(t, e, { transformPagePoint: i, contextWindow: n = window, dragSnapToOrigin: o = !1, distanceThreshold: c = 3, element: s } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (h) => {
      this.handleScroll(h.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo)) return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = tt(this.lastRawMoveEventInfo, this.transformPagePoint));
      const h = At(this.lastMoveEventInfo, this.history), f = this.startEvent !== null, m = lo(h.offset, {
        x: 0,
        y: 0
      }) >= this.distanceThreshold;
      if (!f && !m) return;
      const { point: d } = h, { timestamp: g } = C;
      this.history.push({
        ...d,
        timestamp: g
      });
      const { onStart: y, onMove: P } = this.handlers;
      f || (y && y(this.lastMoveEvent, h), this.startEvent = this.lastMoveEvent), P && P(this.lastMoveEvent, h);
    }, this.handlePointerMove = (h, f) => {
      this.lastMoveEvent = h, this.lastRawMoveEventInfo = f, this.lastMoveEventInfo = tt(f, this.transformPagePoint), E.update(this.updatePoint, !0);
    }, this.handlePointerUp = (h, f) => {
      this.end();
      const { onEnd: m, onSessionEnd: d, resumeAnimation: g } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && g && g(), !(this.lastMoveEvent && this.lastMoveEventInfo)) return;
      const y = At(h.type === "pointercancel" ? this.lastMoveEventInfo : tt(f, this.transformPagePoint), this.history);
      this.startEvent && m && m(h, y), d && d(h, y);
    }, !Ot(t)) return;
    this.dragSnapToOrigin = o, this.handlers = e, this.transformPagePoint = i, this.distanceThreshold = c, this.contextWindow = n || window;
    const r = tt(J(t), this.transformPagePoint), { point: a } = r, { timestamp: u } = C;
    this.history = [{
      ...a,
      timestamp: u
    }];
    const { onSessionStart: l } = e;
    l && l(t, At(r, this.history)), this.removeListeners = Ze(q(this.contextWindow, "pointermove", this.handlePointerMove), q(this.contextWindow, "pointerup", this.handlePointerUp), q(this.contextWindow, "pointercancel", this.handlePointerUp)), s && this.startScrollTracking(s);
  }
  startScrollTracking(t) {
    let e = t.parentElement;
    for (; e; ) {
      const i = getComputedStyle(e);
      (Re.has(i.overflowX) || Re.has(i.overflowY)) && this.scrollPositions.set(e, {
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
    o.x === 0 && o.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += o.x, this.lastMoveEventInfo.point.y += o.y) : this.history.length > 0 && (this.history[0].x -= o.x, this.history[0].y -= o.y), this.scrollPositions.set(t, n), E.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), K(this.updatePoint);
  }
};
function tt(t, e) {
  return e ? { point: e(t.point) } : t;
}
function be(t, e) {
  return {
    x: t.x - e.x,
    y: t.y - e.y
  };
}
function At({ point: t }, e) {
  return {
    point: t,
    delta: be(t, Di(e)),
    offset: be(t, co(e)),
    velocity: uo(e, 0.1)
  };
}
function co(t) {
  return t[0];
}
function Di(t) {
  return t[t.length - 1];
}
function uo(t, e) {
  if (t.length < 2) return {
    x: 0,
    y: 0
  };
  let i = t.length - 1, n = null;
  const o = Di(t);
  for (; i >= 0 && (n = t[i], !(o.timestamp - n.timestamp > qt(e))); )
    i--;
  if (!n) return {
    x: 0,
    y: 0
  };
  n === t[0] && t.length > 2 && o.timestamp - n.timestamp > qt(e) * 2 && (n = t[1]);
  const c = _i(o.timestamp - n.timestamp);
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
function ho(t, { min: e, max: i }, n) {
  return e !== void 0 && t < e ? t = n ? T(e, t, n.min) : Math.max(t, e) : i !== void 0 && t > i && (t = n ? T(i, t, n.max) : Math.min(t, i)), t;
}
function ke(t, e, i) {
  return {
    min: e !== void 0 ? t.min + e : void 0,
    max: i !== void 0 ? t.max + i - (t.max - t.min) : void 0
  };
}
function fo(t, { top: e, left: i, bottom: n, right: o }) {
  return {
    x: ke(t.x, i, o),
    y: ke(t.y, e, n)
  };
}
function Me(t, e) {
  let i = e.min - t.min, n = e.max - t.max;
  return e.max - e.min < t.max - t.min && ([i, n] = [n, i]), {
    min: i,
    max: n
  };
}
function mo(t, e) {
  return {
    x: Me(t.x, e.x),
    y: Me(t.y, e.y)
  };
}
function po(t, e) {
  let i = 0.5;
  const n = D(t), o = D(e);
  return o > n ? i = Vt(e.min, e.max - n, t.min) : n > o && (i = Vt(t.min, t.max - o, e.min)), ze(0, 1, i);
}
function vo(t, e) {
  const i = {};
  return e.min !== void 0 && (i.min = e.min - t.min), e.max !== void 0 && (i.max = e.max - t.min), i;
}
var Mt = 0.35;
function yo(t = Mt) {
  return t === !1 ? t = 0 : t === !0 && (t = Mt), {
    x: je(t, "left", "right"),
    y: je(t, "top", "bottom")
  };
}
function je(t, e, i) {
  return {
    min: Be(t, e),
    max: Be(t, i)
  };
}
function Be(t, e) {
  return typeof t == "number" ? t : t[e] || 0;
}
var go = /* @__PURE__ */ new WeakMap(), xo = class {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = {
      x: 0,
      y: 0
    }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = A(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: e = !1, distanceThreshold: i } = {}) {
    const { presenceContext: n } = this.visualElement;
    if (n && n.isPresent === !1) return;
    const o = (l) => {
      e && this.snapToCursor(J(l).point), this.stopAnimation();
    }, c = (l, h) => {
      const { drag: f, dragPropagation: m, onDragStart: d } = this.getProps();
      if (f && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = gn(f), !this.openDragLock))
        return;
      this.latestPointerEvent = l, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), M((y) => {
        let P = this.getAxisMotionValue(y).get() || 0;
        if (ct.test(P)) {
          const { projection: p } = this.visualElement;
          if (p && p.layout) {
            const x = p.layout.layoutBox[y];
            x && (P = D(x) * (parseFloat(P) / 100));
          }
        }
        this.originPoint[y] = P;
      }), d && E.update(() => d(l, h), !1, !0), _t(this.visualElement, "transform");
      const { animationState: g } = this.visualElement;
      g && g.setActive("whileDrag", !0);
    }, s = (l, h) => {
      this.latestPointerEvent = l, this.latestPanInfo = h;
      const { dragPropagation: f, dragDirectionLock: m, onDirectionLock: d, onDrag: g } = this.getProps();
      if (!f && !this.openDragLock) return;
      const { offset: y } = h;
      if (m && this.currentDirection === null) {
        this.currentDirection = wo(y), this.currentDirection !== null && d && d(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, y), this.updateAxis("y", h.point, y), this.visualElement.render(), g && E.update(() => g(l, h), !1, !0);
    }, r = (l, h) => {
      this.latestPointerEvent = l, this.latestPanInfo = h, this.stop(l, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, a = () => {
      const { dragSnapToOrigin: l } = this.getProps();
      (l || this.constraints) && this.startAnimation({
        x: 0,
        y: 0
      });
    }, { dragSnapToOrigin: u } = this.getProps();
    this.panSession = new Ei(t, {
      onSessionStart: o,
      onStart: c,
      onMove: s,
      onSessionEnd: r,
      resumeAnimation: a
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: u,
      distanceThreshold: i,
      contextWindow: Ai(this.visualElement),
      element: this.visualElement.current
    });
  }
  stop(t, e) {
    const i = t || this.latestPointerEvent, n = e || this.latestPanInfo, o = this.isDragging;
    if (this.cancel(), !o || !n || !i) return;
    const { velocity: c } = n;
    this.startAnimation(c);
    const { onDragEnd: s } = this.getProps();
    s && E.postRender(() => s(i, n));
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
    if (!i || !et(t, n, this.currentDirection)) return;
    const o = this.getAxisMotionValue(t);
    let c = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (c = ho(c, this.constraints[t], this.elastic[t])), o.set(c);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: e } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, n = this.constraints;
    t && z(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = fo(i.layoutBox, t) : this.constraints = !1, this.elastic = yo(e), n !== this.constraints && !z(t) && i && this.constraints && !this.hasMutatedConstraints && M((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = vo(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: e } = this.getProps();
    if (!t || !z(t)) return !1;
    const i = t.current;
    un(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: n } = this.visualElement;
    if (!n || !n.layout) return !1;
    n.root && (n.root.scroll = void 0, n.root.updateScroll());
    const o = qi(i, n.root, this.visualElement.getTransformPagePoint());
    let c = mo(n.layout.layoutBox, o);
    if (e) {
      const s = e(Ui(c));
      this.hasMutatedConstraints = !!s, s && (c = hn(s));
    }
    return c;
  }
  startAnimation(t) {
    const { drag: e, dragMomentum: i, dragElastic: n, dragTransition: o, dragSnapToOrigin: c, onDragTransitionEnd: s } = this.getProps(), r = this.constraints || {}, a = M((u) => {
      if (!et(u, e, this.currentDirection)) return;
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
    return _t(this.visualElement, t), i.start(zi(t, i, 0, e, this.visualElement, !1));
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
      if (!et(e, i, this.currentDirection)) return;
      const { projection: n } = this.visualElement, o = this.getAxisMotionValue(e);
      if (n && n.layout) {
        const { min: c, max: s } = n.layout.layoutBox[e], r = o.get() || 0;
        o.set(t[e] - T(c, s, 0.5) + r);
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
        n[c] = po({
          min: r,
          max: r
        }, this.constraints[c]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), M((c) => {
      if (!et(c, t, null)) return;
      const s = this.getAxisMotionValue(c), { min: r, max: a } = this.constraints[c];
      s.set(T(r, a, n[c]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current) return;
    go.set(this.visualElement, this);
    const t = this.visualElement.current, e = q(t, "pointerdown", (a) => {
      const { drag: u, dragListener: l = !0 } = this.getProps(), h = a.target, f = h !== t && An(h);
      u && l && !f && this.start(a);
    });
    let i;
    const n = () => {
      const { dragConstraints: a } = this.getProps();
      z(a) && a.current && (this.constraints = this.resolveRefConstraints(), i || (i = Po(t, a.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, c = o.addEventListener("measure", n);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), E.read(n);
    const s = Z(window, "resize", () => this.scalePositionWithinConstraints()), r = o.addEventListener("didUpdate", (({ delta: a, hasLayoutChanged: u }) => {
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
    const t = this.visualElement.getProps(), { drag: e = !1, dragDirectionLock: i = !1, dragPropagation: n = !1, dragConstraints: o = !1, dragElastic: c = Mt, dragMomentum: s = !0 } = t;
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
function Ie(t) {
  let e = !0;
  return () => {
    if (e) {
      e = !1;
      return;
    }
    t();
  };
}
function Po(t, e, i) {
  const n = te(t, Ie(i)), o = te(e, Ie(i));
  return () => {
    n(), o();
  };
}
function et(t, e, i) {
  return (e === !0 || e === t) && (i === null || i === t);
}
function wo(t, e = 10) {
  let i = null;
  return Math.abs(t.y) > e ? i = "y" : Math.abs(t.x) > e && (i = "x"), i;
}
var To = class extends j {
  constructor(t) {
    super(t), this.removeGroupControls = X, this.removeListeners = X, this.controls = new xo(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || X;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: e } = this.node.prevProps || {};
    t !== e && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}, Et = (t) => (e, i) => {
  t && E.update(() => t(e, i), !1, !0);
}, So = class extends j {
  constructor() {
    super(...arguments), this.removePointerDownListener = X;
  }
  onPointerDown(t) {
    this.session = new Ei(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Ai(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: e, onPan: i, onPanEnd: n } = this.node.getProps();
    return {
      onSessionStart: Et(t),
      onStart: Et(e),
      onMove: Et(i),
      onEnd: (o, c) => {
        delete this.session, n && E.postRender(() => n(o, c));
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
}, Dt = !1, Ao = class extends v.Component {
  componentDidMount() {
    const { visualElement: t, layoutGroup: e, switchLayoutGroup: i, layoutId: n } = this.props, { projection: o } = t;
    o && (e.group && e.group.add(o), i && i.register && n && i.register(o), Dt && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), at.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: e, visualElement: i, drag: n, isPresent: o } = this.props, { projection: c } = i;
    return c && (c.isPresent = o, t.layoutDependency !== e && c.setOptions({
      ...c.options,
      layoutDependency: e
    }), Dt = !0, n || t.layoutDependency !== e || e === void 0 || t.isPresent !== o ? c.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? c.promote() : c.relegate() || E.postRender(() => {
      const s = c.getStack();
      (!s || !s.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: e } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = e, i.root.didUpdate(), He.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: e, switchLayoutGroup: i } = this.props, { projection: n } = t;
    Dt = !0, n && (n.scheduleCheckAfterUnmount(), e && e.group && e.group.remove(n), i && i.deregister && i.deregister(n));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
};
function Ci(t) {
  const [e, i] = Ds(), n = (0, v.useContext)(Qe);
  return (0, Rt.jsx)(Ao, {
    ...t,
    layoutGroup: n,
    switchLayoutGroup: (0, v.useContext)(Ti),
    isPresent: e,
    safeToRemove: i
  });
}
var Eo = {
  pan: { Feature: So },
  drag: {
    Feature: To,
    ProjectionNode: mi,
    MeasureLayout: Ci
  }
};
function Oe(t, e, i) {
  const { props: n } = t;
  t.animationState && n.whileHover && t.animationState.setActive("whileHover", i === "Start");
  const o = n["onHover" + i];
  o && E.postRender(() => o(e, J(e)));
}
var Do = class extends j {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = Pn(t, (e, i) => (Oe(this.node, i, "Start"), (n) => Oe(this.node, n, "End"))));
  }
  unmount() {
  }
}, Co = class extends j {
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
    this.unmount = Ze(Z(this.node.current, "focus", () => this.onFocus()), Z(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
};
function Fe(t, e, i) {
  const { props: n } = t;
  if (t.current instanceof HTMLButtonElement && t.current.disabled) return;
  t.animationState && n.whileTap && t.animationState.setActive("whileTap", i === "Start");
  const o = n["onTap" + (i === "End" ? "" : i)];
  o && E.postRender(() => o(e, J(e)));
}
var Lo = class extends j {
  mount() {
    const { current: t } = this.node;
    if (!t) return;
    const { globalTapTarget: e, propagate: i } = this.node.props;
    this.unmount = Dn(t, (n, o) => (Fe(this.node, o, "Start"), (c, { success: s }) => Fe(this.node, c, s ? "End" : "Cancel")), {
      useGlobalTarget: e,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}, jt = /* @__PURE__ */ new WeakMap(), Ct = /* @__PURE__ */ new WeakMap(), Vo = (t) => {
  const e = jt.get(t.target);
  e && e(t);
}, Ro = (t) => {
  t.forEach(Vo);
};
function bo({ root: t, ...e }) {
  const i = t || document;
  Ct.has(i) || Ct.set(i, {});
  const n = Ct.get(i), o = JSON.stringify(e);
  return n[o] || (n[o] = new IntersectionObserver(Ro, {
    root: t,
    ...e
  })), n[o];
}
function ko(t, e, i) {
  const n = bo(e);
  return jt.set(t, i), n.observe(t), () => {
    jt.delete(t), n.unobserve(t);
  };
}
var Mo = {
  some: 0,
  all: 1
}, jo = class extends j {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: e, margin: i, amount: n = "some", once: o } = t, c = {
      root: e ? e.current : void 0,
      rootMargin: i,
      threshold: typeof n == "number" ? n : Mo[n]
    }, s = (r) => {
      const { isIntersecting: a } = r;
      if (this.isInView === a || (this.isInView = a, o && !a && this.hasEnteredView)) return;
      a && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", a);
      const { onViewportEnter: u, onViewportLeave: l } = this.node.getProps(), h = a ? u : l;
      h && h(r);
    };
    this.stopObserver = ko(this.node.current, c, s);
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
    ].some(Bo(t, e)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
};
function Bo({ viewport: t = {} }, { viewport: e = {} } = {}) {
  return (i) => t[i] !== e[i];
}
var Io = {
  inView: { Feature: jo },
  tap: { Feature: Lo },
  focus: { Feature: Co },
  hover: { Feature: Do }
}, Oo = { layout: {
  ProjectionNode: mi,
  MeasureLayout: Ci
} }, Fo = {
  ...ro,
  ...Io,
  ...Eo,
  ...Oo
}, No = /* @__PURE__ */ eo(Fo, io);
export {
  mn as a,
  It as i,
  Ds as n,
  Qe as o,
  yn as r,
  No as t
};

//# sourceMappingURL=proxy.js.map