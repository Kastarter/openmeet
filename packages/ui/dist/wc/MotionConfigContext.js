import { a as _s } from "./rolldown-runtime.js";
import { i as Ws } from "./vendor/react.js";
var Ne = /* @__PURE__ */ _s(Ws(), 1);
function Kn(t) {
  const e = (0, Ne.useRef)(null);
  return e.current === null && (e.current = t()), e.current;
}
function js(t, e) {
  t.indexOf(e) === -1 && t.push(e);
}
function Us(t, e) {
  const s = t.indexOf(e);
  s > -1 && t.splice(s, 1);
}
var _ = (t, e, s) => s > e ? e : s < t ? t : s, St = () => {
}, at = () => {
}, W = {}, Ke = (t) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(t), Ys = (t) => typeof t == "object" && t !== null, Le = (t) => /^0[^.\s]+$/u.test(t);
// @__NO_SIDE_EFFECTS__
function $e(t) {
  let e;
  return () => (e === void 0 && (e = t()), e);
}
var H = /* @__NO_SIDE_EFFECTS__ */ (t) => t, qt = (...t) => t.reduce((e, s) => (i) => s(e(i))), _e = /* @__NO_SIDE_EFFECTS__ */ (t, e, s) => {
  const i = e - t;
  return i ? (s - t) / i : 1;
}, We = class {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return js(this.subscriptions, t), () => Us(this.subscriptions, t);
  }
  notify(t, e, s) {
    const i = this.subscriptions.length;
    if (i)
      if (i === 1) this.subscriptions[0](t, e, s);
      else for (let r = 0; r < i; r++) {
        const n = this.subscriptions[r];
        n && n(t, e, s);
      }
  }
  getSize() {
    return this.subscriptions.length;
  }
  clear() {
    this.subscriptions.length = 0;
  }
}, B = /* @__NO_SIDE_EFFECTS__ */ (t) => t * 1e3, E = /* @__NO_SIDE_EFFECTS__ */ (t) => t / 1e3, je = /* @__NO_SIDE_EFFECTS__ */ (t, e) => e ? t * (1e3 / e) : 0, Ue = (t, e, s) => (((1 - 3 * s + 3 * e) * t + (3 * s - 6 * e)) * t + 3 * e) * t, Gs = 1e-7, Xs = 12;
function zs(t, e, s, i, r) {
  let n, a, o = 0;
  do
    a = e + (s - e) / 2, n = Ue(a, i, r) - t, n > 0 ? s = a : e = a;
  while (Math.abs(n) > Gs && ++o < Xs);
  return a;
}
// @__NO_SIDE_EFFECTS__
function ut(t, e, s, i) {
  if (t === e && s === i) return H;
  const r = (n) => zs(n, 0, 1, t, s);
  return (n) => n === 0 || n === 1 ? n : Ue(r(n), e, i);
}
var Ye = /* @__NO_SIDE_EFFECTS__ */ (t) => (e) => e <= 0.5 ? t(2 * e) / 2 : (2 - t(2 * (1 - e))) / 2, Ge = /* @__NO_SIDE_EFFECTS__ */ (t) => (e) => 1 - t(1 - e), Xe = /* @__PURE__ */ ut(0.33, 1.53, 0.69, 0.99), Zt = /* @__PURE__ */ Ge(Xe), ze = /* @__PURE__ */ Ye(Zt), qe = (t) => t >= 1 ? 1 : (t *= 2) < 1 ? 0.5 * Zt(t) : 0.5 * (2 - Math.pow(2, -10 * (t - 1))), Ht = (t) => 1 - Math.sin(Math.acos(t)), qs = Ge(Ht), Ze = Ye(Ht), Zs = /* @__PURE__ */ ut(0.42, 0, 1, 1), Hs = /* @__PURE__ */ ut(0, 0, 0.58, 1), He = /* @__PURE__ */ ut(0.42, 0, 0.58, 1), Js = /* @__NO_SIDE_EFFECTS__ */ (t) => Array.isArray(t) && typeof t[0] != "number", Je = /* @__NO_SIDE_EFFECTS__ */ (t) => Array.isArray(t) && typeof t[0] == "number", ae = {
  linear: H,
  easeIn: Zs,
  easeInOut: He,
  easeOut: Hs,
  circIn: Ht,
  circInOut: Ze,
  circOut: qs,
  backIn: Zt,
  backInOut: ze,
  backOut: Xe,
  anticipate: qe
}, Qs = (t) => typeof t == "string", oe = (t) => {
  if (Je(t)) {
    at(t.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [e, s, i, r] = t;
    return /* @__PURE__ */ ut(e, s, i, r);
  } else if (Qs(t))
    return at(ae[t] !== void 0, `Invalid easing type '${t}'`, "invalid-easing-type"), ae[t];
  return t;
}, ft = [
  "setup",
  "read",
  "resolveKeyframes",
  "preUpdate",
  "update",
  "preRender",
  "render",
  "postRender"
], mt = {
  value: null,
  addProjectionMetrics: null
};
function ti(t, e) {
  let s = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), r = !1, n = !1;
  const a = /* @__PURE__ */ new WeakSet();
  let o = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, l = 0;
  function h(c) {
    a.has(c) && (u.schedule(c), t()), l++, c(o);
  }
  const u = {
    schedule: (c, d = !1, v = !1) => {
      const p = v && r ? s : i;
      return d && a.add(c), p.add(c), c;
    },
    cancel: (c) => {
      i.delete(c), a.delete(c);
    },
    process: (c) => {
      if (o = c, r) {
        n = !0;
        return;
      }
      r = !0;
      const d = s;
      s = i, i = d, s.forEach(h), e && mt.value && mt.value.frameloop[e].push(l), l = 0, s.clear(), r = !1, n && (n = !1, u.process(c));
    }
  };
  return u;
}
var ei = 40;
function Qe(t, e) {
  let s = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, n = () => s = !0, a = ft.reduce((V, y) => (V[y] = ti(n, e ? y : void 0), V), {}), { setup: o, read: l, resolveKeyframes: h, preUpdate: u, update: c, preRender: d, render: v, postRender: p } = a, m = () => {
    const V = W.useManualTiming, y = V ? r.timestamp : performance.now();
    s = !1, V || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(y - r.timestamp, ei), 1)), r.timestamp = y, r.isProcessing = !0, o.process(r), l.process(r), h.process(r), u.process(r), c.process(r), d.process(r), v.process(r), p.process(r), r.isProcessing = !1, s && e && (i = !1, t(m));
  }, x = () => {
    s = !0, i = !0, r.isProcessing || t(m);
  };
  return {
    schedule: ft.reduce((V, y) => {
      const M = a[y];
      return V[y] = (A, F = !1, b = !1) => (s || x(), M.schedule(A, F, b)), V;
    }, {}),
    cancel: (V) => {
      for (let y = 0; y < ft.length; y++) a[ft[y]].cancel(V);
    },
    state: r,
    steps: a
  };
}
var { schedule: O, cancel: Pt, state: gt, steps: Ln } = /* @__PURE__ */ Qe(typeof requestAnimationFrame < "u" ? requestAnimationFrame : H, !0), pt;
function si() {
  pt = void 0;
}
var D = {
  now: () => (pt === void 0 && D.set(gt.isProcessing || W.useManualTiming ? gt.timestamp : performance.now()), pt),
  set: (t) => {
    pt = t, queueMicrotask(si);
  }
}, vt = {
  layout: 0,
  mainThread: 0,
  waapi: 0
}, ts = (t) => (e) => typeof e == "string" && e.startsWith(t), es = /* @__PURE__ */ ts("--"), ii = /* @__PURE__ */ ts("var(--"), Jt = (t) => ii(t) ? ri.test(t.split("/*")[0].trim()) : !1, ri = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function le(t) {
  return typeof t != "string" ? !1 : t.split("/*")[0].includes("var(--");
}
var J = {
  test: (t) => typeof t == "number",
  parse: parseFloat,
  transform: (t) => t
}, ot = {
  ...J,
  transform: (t) => _(0, 1, t)
}, dt = {
  ...J,
  default: 1
}, rt = (t) => Math.round(t * 1e5) / 1e5, Qt = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function ni(t) {
  return t == null;
}
var ai = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, te = (t, e) => (s) => !!(typeof s == "string" && ai.test(s) && s.startsWith(t) || e && !ni(s) && Object.prototype.hasOwnProperty.call(s, e)), ss = (t, e, s) => (i) => {
  if (typeof i != "string") return i;
  const [r, n, a, o] = i.match(Qt);
  return {
    [t]: parseFloat(r),
    [e]: parseFloat(n),
    [s]: parseFloat(a),
    alpha: o !== void 0 ? parseFloat(o) : 1
  };
}, oi = (t) => _(0, 255, t), At = {
  ...J,
  transform: (t) => Math.round(oi(t))
}, U = {
  test: /* @__PURE__ */ te("rgb", "red"),
  parse: /* @__PURE__ */ ss("red", "green", "blue"),
  transform: ({ red: t, green: e, blue: s, alpha: i = 1 }) => "rgba(" + At.transform(t) + ", " + At.transform(e) + ", " + At.transform(s) + ", " + rt(ot.transform(i)) + ")"
};
function li(t) {
  let e = "", s = "", i = "", r = "";
  return t.length > 5 ? (e = t.substring(1, 3), s = t.substring(3, 5), i = t.substring(5, 7), r = t.substring(7, 9)) : (e = t.substring(1, 2), s = t.substring(2, 3), i = t.substring(3, 4), r = t.substring(4, 5), e += e, s += s, i += i, r += r), {
    red: parseInt(e, 16),
    green: parseInt(s, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
var kt = {
  test: /* @__PURE__ */ te("#"),
  parse: li,
  transform: U.transform
}, ct = /* @__NO_SIDE_EFFECTS__ */ (t) => ({
  test: (e) => typeof e == "string" && e.endsWith(t) && e.split(" ").length === 1,
  parse: parseFloat,
  transform: (e) => `${e}${t}`
}), N = /* @__PURE__ */ ct("deg"), q = /* @__PURE__ */ ct("%"), f = /* @__PURE__ */ ct("px"), ui = /* @__PURE__ */ ct("vh"), ci = /* @__PURE__ */ ct("vw"), ue = {
  ...q,
  parse: (t) => q.parse(t) / 100,
  transform: (t) => q.transform(t * 100)
}, z = {
  test: /* @__PURE__ */ te("hsl", "hue"),
  parse: /* @__PURE__ */ ss("hue", "saturation", "lightness"),
  transform: ({ hue: t, saturation: e, lightness: s, alpha: i = 1 }) => "hsla(" + Math.round(t) + ", " + q.transform(rt(e)) + ", " + q.transform(rt(s)) + ", " + rt(ot.transform(i)) + ")"
}, w = {
  test: (t) => U.test(t) || kt.test(t) || z.test(t),
  parse: (t) => U.test(t) ? U.parse(t) : z.test(t) ? z.parse(t) : kt.parse(t),
  transform: (t) => typeof t == "string" ? t : t.hasOwnProperty("red") ? U.transform(t) : z.transform(t),
  getAnimatableNone: (t) => {
    const e = w.parse(t);
    return e.alpha = 0, w.transform(e);
  }
}, hi = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;
function fi(t) {
  return isNaN(t) && typeof t == "string" && (t.match(Qt)?.length || 0) + (t.match(hi)?.length || 0) > 0;
}
var is = "number", rs = "color", di = "var", pi = "var(", ce = "${}", mi = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Z(t) {
  const e = t.toString(), s = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let n = 0;
  return {
    values: s,
    split: e.replace(mi, (a) => (w.test(a) ? (i.color.push(n), r.push(rs), s.push(w.parse(a))) : a.startsWith(pi) ? (i.var.push(n), r.push(di), s.push(a)) : (i.number.push(n), r.push(is), s.push(parseFloat(a))), ++n, ce)).split(ce),
    indexes: i,
    types: r
  };
}
function gi(t) {
  return Z(t).values;
}
function ns({ split: t, types: e }) {
  const s = t.length;
  return (i) => {
    let r = "";
    for (let n = 0; n < s; n++)
      if (r += t[n], i[n] !== void 0) {
        const a = e[n];
        a === is ? r += rt(i[n]) : a === rs ? r += w.transform(i[n]) : r += i[n];
      }
    return r;
  };
}
function vi(t) {
  return ns(Z(t));
}
var yi = (t) => typeof t == "number" ? 0 : w.test(t) ? w.getAnimatableNone(t) : t, bi = (t, e) => typeof t == "number" ? e?.trim().endsWith("/") ? t : 0 : yi(t);
function Ti(t) {
  const e = Z(t);
  return ns(e)(e.values.map((s, i) => bi(s, e.split[i])));
}
var I = {
  test: fi,
  parse: gi,
  createTransformer: vi,
  getAnimatableNone: Ti
};
function Ct(t, e, s) {
  return s < 0 && (s += 1), s > 1 && (s -= 1), s < 1 / 6 ? t + (e - t) * 6 * s : s < 1 / 2 ? e : s < 2 / 3 ? t + (e - t) * (2 / 3 - s) * 6 : t;
}
function xi({ hue: t, saturation: e, lightness: s, alpha: i }) {
  t /= 360, e /= 100, s /= 100;
  let r = 0, n = 0, a = 0;
  if (!e) r = n = a = s;
  else {
    const o = s < 0.5 ? s * (1 + e) : s + e - s * e, l = 2 * s - o;
    r = Ct(l, o, t + 1 / 3), n = Ct(l, o, t), a = Ct(l, o, t - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(n * 255),
    blue: Math.round(a * 255),
    alpha: i
  };
}
function yt(t, e) {
  return (s) => s > 0 ? e : t;
}
var Q = (t, e, s) => t + (e - t) * s, Ft = (t, e, s) => {
  const i = t * t, r = s * (e * e - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Vi = [
  kt,
  U,
  z
], Mi = (t) => Vi.find((e) => e.test(t));
function he(t) {
  const e = Mi(t);
  if (St(!!e, `'${t}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !e) return !1;
  let s = e.parse(t);
  return e === z && (s = xi(s)), s;
}
var fe = (t, e) => {
  const s = he(t), i = he(e);
  if (!s || !i) return yt(t, e);
  const r = { ...s };
  return (n) => (r.red = Ft(s.red, i.red, n), r.green = Ft(s.green, i.green, n), r.blue = Ft(s.blue, i.blue, n), r.alpha = Q(s.alpha, i.alpha, n), U.transform(r));
}, Bt = /* @__PURE__ */ new Set(["none", "hidden"]);
function Si(t, e) {
  return Bt.has(t) ? (s) => s <= 0 ? t : e : (s) => s >= 1 ? e : t;
}
function wi(t, e) {
  return (s) => Q(t, e, s);
}
function ee(t) {
  return typeof t == "number" ? wi : typeof t == "string" ? Jt(t) ? yt : w.test(t) ? fe : Fi : Array.isArray(t) ? as : typeof t == "object" ? w.test(t) ? fe : Ai : yt;
}
function as(t, e) {
  const s = [...t], i = s.length, r = t.map((n, a) => ee(n)(n, e[a]));
  return (n) => {
    for (let a = 0; a < i; a++) s[a] = r[a](n);
    return s;
  };
}
function Ai(t, e) {
  const s = {
    ...t,
    ...e
  }, i = {};
  for (const r in s) t[r] !== void 0 && e[r] !== void 0 && (i[r] = ee(t[r])(t[r], e[r]));
  return (r) => {
    for (const n in i) s[n] = i[n](r);
    return s;
  };
}
function Ci(t, e) {
  const s = [], i = {
    color: 0,
    var: 0,
    number: 0
  };
  for (let r = 0; r < e.values.length; r++) {
    const n = e.types[r], a = t.indexes[n][i[n]];
    s[r] = t.values[a] ?? 0, i[n]++;
  }
  return s;
}
var Fi = (t, e) => {
  const s = I.createTransformer(e), i = Z(t), r = Z(e);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? Bt.has(t) && !r.values.length || Bt.has(e) && !i.values.length ? Si(t, e) : qt(as(Ci(i, r), r.values), s) : (St(!0, `Complex values '${t}' and '${e}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), yt(t, e));
};
function os(t, e, s) {
  return typeof t == "number" && typeof e == "number" && typeof s == "number" ? Q(t, e, s) : ee(t)(t, e);
}
var Ri = (t) => {
  const e = ({ timestamp: s }) => t(s);
  return {
    start: (s = !0) => O.update(e, s),
    stop: () => Pt(e),
    now: () => gt.isProcessing ? gt.timestamp : D.now()
  };
}, ls = (t, e, s = 10) => {
  let i = "";
  const r = Math.max(Math.round(e / s), 2);
  for (let n = 0; n < r; n++) i += Math.round(t(n / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, us = 2e4;
function se(t) {
  let e = 0;
  const s = 50;
  let i = t.next(e);
  for (; !i.done && e < 2e4; )
    e += s, i = t.next(e);
  return e >= 2e4 ? 1 / 0 : e;
}
function Di(t, e = 100, s) {
  const i = s({
    ...t,
    keyframes: [0, e]
  }), r = Math.min(se(i), us);
  return {
    type: "keyframes",
    ease: (n) => i.next(r * n).value / e,
    duration: E(r)
  };
}
var S = {
  stiffness: 100,
  damping: 10,
  mass: 1,
  velocity: 0,
  duration: 800,
  bounce: 0.3,
  visualDuration: 0.3,
  restSpeed: {
    granular: 0.01,
    default: 2
  },
  restDelta: {
    granular: 5e-3,
    default: 0.5
  },
  minDuration: 0.01,
  maxDuration: 10,
  minDamping: 0.05,
  maxDamping: 1
};
function Et(t, e) {
  return t * Math.sqrt(1 - e * e);
}
var Pi = 12;
function ki(t, e, s) {
  let i = s;
  for (let r = 1; r < Pi; r++) i = i - t(i) / e(i);
  return i;
}
var de = 1e-3;
function Bi({ duration: t = S.duration, bounce: e = S.bounce, velocity: s = S.velocity, mass: i = S.mass }) {
  let r, n;
  St(t <= B(S.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let a = 1 - e;
  a = _(S.minDamping, S.maxDamping, a), t = _(S.minDuration, S.maxDuration, E(t)), a < 1 ? (r = (h) => {
    const u = h * a, c = u * t, d = u - s, v = Et(h, a), p = Math.exp(-c);
    return de - d / v * p;
  }, n = (h) => {
    const u = h * a * t, c = u * s + s, d = Math.pow(a, 2) * Math.pow(h, 2) * t, v = Math.exp(-u), p = Et(Math.pow(h, 2), a);
    return (-r(h) + de > 0 ? -1 : 1) * ((c - d) * v) / p;
  }) : (r = (h) => -1e-3 + Math.exp(-h * t) * ((h - s) * t + 1), n = (h) => Math.exp(-h * t) * ((s - h) * (t * t)));
  const o = 5 / t, l = ki(r, n, o);
  if (t = B(t), isNaN(l)) return {
    stiffness: S.stiffness,
    damping: S.damping,
    duration: t
  };
  {
    const h = Math.pow(l, 2) * i;
    return {
      stiffness: h,
      damping: a * 2 * Math.sqrt(i * h),
      duration: t
    };
  }
}
var Ei = ["duration", "bounce"], Ii = [
  "stiffness",
  "damping",
  "mass"
];
function pe(t, e) {
  return e.some((s) => t[s] !== void 0);
}
function Oi(t) {
  let e = {
    velocity: S.velocity,
    stiffness: S.stiffness,
    damping: S.damping,
    mass: S.mass,
    isResolvedFromDuration: !1,
    ...t
  };
  if (!pe(t, Ii) && pe(t, Ei))
    if (e.velocity = 0, t.visualDuration) {
      const s = t.visualDuration, i = 2 * Math.PI / (s * 1.2), r = i * i, n = 2 * _(0.05, 1, 1 - (t.bounce || 0)) * Math.sqrt(r);
      e = {
        ...e,
        mass: S.mass,
        stiffness: r,
        damping: n
      };
    } else {
      const s = Bi({
        ...t,
        velocity: 0
      });
      e = {
        ...e,
        ...s,
        mass: S.mass
      }, e.isResolvedFromDuration = !0;
    }
  return e;
}
function bt(t = S.visualDuration, e = S.bounce) {
  const s = typeof t != "object" ? {
    visualDuration: t,
    keyframes: [0, 1],
    bounce: e
  } : t;
  let { restSpeed: i, restDelta: r } = s;
  const n = s.keyframes[0], a = s.keyframes[s.keyframes.length - 1], o = {
    done: !1,
    value: n
  }, { stiffness: l, damping: h, mass: u, duration: c, velocity: d, isResolvedFromDuration: v } = Oi({
    ...s,
    velocity: -E(s.velocity || 0)
  }), p = d || 0, m = h / (2 * Math.sqrt(l * u)), x = a - n, g = E(Math.sqrt(l / u)), k = Math.abs(x) < 5;
  i || (i = k ? S.restSpeed.granular : S.restSpeed.default), r || (r = k ? S.restDelta.granular : S.restDelta.default);
  let V, y, M, A, F, b;
  if (m < 1)
    M = Et(g, m), A = (p + m * g * x) / M, V = (T) => a - Math.exp(-m * g * T) * (A * Math.sin(M * T) + x * Math.cos(M * T)), F = m * g * A + x * M, b = m * g * x - A * M, y = (T) => Math.exp(-m * g * T) * (F * Math.sin(M * T) + b * Math.cos(M * T));
  else if (m === 1) {
    V = (R) => a - Math.exp(-g * R) * (x + (p + g * x) * R);
    const T = p + g * x;
    y = (R) => Math.exp(-g * R) * (g * T * R - p);
  } else {
    const T = g * Math.sqrt(m * m - 1);
    V = (L) => {
      const X = Math.exp(-m * g * L), j = Math.min(T * L, 300);
      return a - X * ((p + m * g * x) * Math.sinh(j) + T * x * Math.cosh(j)) / T;
    };
    const R = (p + m * g * x) / T, K = m * g * R - x * T, ht = m * g * x - R * T;
    y = (L) => {
      const X = Math.exp(-m * g * L), j = Math.min(T * L, 300);
      return X * (K * Math.sinh(j) + ht * Math.cosh(j));
    };
  }
  const C = {
    calculatedDuration: v && c || null,
    velocity: (T) => B(y(T)),
    next: (T) => {
      if (!v && m < 1) {
        const K = Math.exp(-m * g * T), ht = Math.sin(M * T), L = Math.cos(M * T), X = a - K * (A * ht + x * L), j = B(K * (F * ht + b * L));
        return o.done = Math.abs(j) <= i && Math.abs(a - X) <= r, o.value = o.done ? a : X, o;
      }
      const R = V(T);
      if (v)
        o.done = T >= c;
      else {
        const K = B(y(T));
        o.done = Math.abs(K) <= i && Math.abs(a - R) <= r;
      }
      return o.value = o.done ? a : R, o;
    },
    toString: () => {
      const T = Math.min(se(C), us), R = ls((K) => C.next(T * K).value, T, 30);
      return T + "ms " + R;
    },
    toTransition: () => {
    }
  };
  return C;
}
bt.applyToOptions = (t) => {
  const e = Di(t, 100, bt);
  return t.ease = e.ease, t.duration = B(e.duration), t.type = "keyframes", t;
};
var Ni = 5;
function cs(t, e, s) {
  const i = Math.max(e - Ni, 0);
  return je(s - t(i), e - i);
}
function It({ keyframes: t, velocity: e = 0, power: s = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: n = 500, modifyTarget: a, min: o, max: l, restDelta: h = 0.5, restSpeed: u }) {
  const c = t[0], d = {
    done: !1,
    value: c
  }, v = (b) => o !== void 0 && b < o || l !== void 0 && b > l, p = (b) => o === void 0 ? l : l === void 0 || Math.abs(o - b) < Math.abs(l - b) ? o : l;
  let m = s * e;
  const x = c + m, g = a === void 0 ? x : a(x);
  g !== x && (m = g - c);
  const k = (b) => -m * Math.exp(-b / i), V = (b) => g + k(b), y = (b) => {
    const C = k(b), T = V(b);
    d.done = Math.abs(C) <= h, d.value = d.done ? g : T;
  };
  let M, A;
  const F = (b) => {
    v(d.value) && (M = b, A = bt({
      keyframes: [d.value, p(d.value)],
      velocity: cs(V, b, d.value),
      damping: r,
      stiffness: n,
      restDelta: h,
      restSpeed: u
    }));
  };
  return F(0), {
    calculatedDuration: null,
    next: (b) => {
      let C = !1;
      return !A && M === void 0 && (C = !0, y(b), F(b)), M !== void 0 && b >= M ? A.next(b - M) : (!C && y(b), d);
    }
  };
}
function Ki(t, e, s) {
  const i = [], r = s || W.mix || os, n = t.length - 1;
  for (let a = 0; a < n; a++) {
    let o = r(t[a], t[a + 1]);
    e && (o = qt(Array.isArray(e) ? e[a] || H : e, o)), i.push(o);
  }
  return i;
}
function Li(t, e, { clamp: s = !0, ease: i, mixer: r } = {}) {
  const n = t.length;
  if (at(n === e.length, "Both input and output ranges must be the same length", "range-length"), n === 1) return () => e[0];
  if (n === 2 && e[0] === e[1]) return () => e[1];
  const a = t[0] === t[1];
  t[0] > t[n - 1] && (t = [...t].reverse(), e = [...e].reverse());
  const o = Ki(e, i, r), l = o.length, h = (u) => {
    if (a && u < t[0]) return e[0];
    let c = 0;
    if (l > 1)
      for (; c < t.length - 2 && !(u < t[c + 1]); c++) ;
    const d = _e(t[c], t[c + 1], u);
    return o[c](d);
  };
  return s ? (u) => h(_(t[0], t[n - 1], u)) : h;
}
function $i(t, e) {
  const s = t[t.length - 1];
  for (let i = 1; i <= e; i++) {
    const r = _e(0, e, i);
    t.push(Q(s, 1, r));
  }
}
function _i(t) {
  const e = [0];
  return $i(e, t.length - 1), e;
}
function Wi(t, e) {
  return t.map((s) => s * e);
}
function ji(t, e) {
  return t.map(() => e || He).splice(0, t.length - 1);
}
function nt({ duration: t = 300, keyframes: e, times: s, ease: i = "easeInOut" }) {
  const r = Js(i) ? i.map(oe) : oe(i), n = {
    done: !1,
    value: e[0]
  }, a = Li(Wi(s && s.length === e.length ? s : _i(e), t), e, { ease: Array.isArray(r) ? r : ji(e, r) });
  return {
    calculatedDuration: t,
    next: (o) => (n.value = a(o), n.done = o >= t, n)
  };
}
var Ui = (t) => t !== null;
function wt(t, { repeat: e, repeatType: s = "loop" }, i, r = 1) {
  const n = t.filter(Ui), a = r < 0 || e && s !== "loop" && e % 2 === 1 ? 0 : n.length - 1;
  return !a || i === void 0 ? n[a] : i;
}
var Yi = {
  decay: It,
  inertia: It,
  tween: nt,
  keyframes: nt,
  spring: bt
};
function hs(t) {
  typeof t.type == "string" && (t.type = Yi[t.type]);
}
var ie = class {
  constructor() {
    this.updateFinished();
  }
  get finished() {
    return this._finished;
  }
  updateFinished() {
    this._finished = new Promise((t) => {
      this.resolve = t;
    });
  }
  notifyFinished() {
    this.resolve();
  }
  then(t, e) {
    return this.finished.then(t, e);
  }
}, Gi = (t) => t / 100, Tt = class extends ie {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: e } = this.options;
      e && e.updatedAt !== D.now() && this.tick(D.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, vt.mainThread++, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause();
  }
  initAnimation() {
    const { options: t } = this;
    hs(t);
    const { type: e = nt, repeat: s = 0, repeatDelay: i = 0, repeatType: r, velocity: n = 0 } = t;
    let { keyframes: a } = t;
    const o = e || nt;
    o !== nt && typeof a[0] != "number" && (this.mixKeyframes = qt(Gi, os(a[0], a[1])), a = [0, 100]);
    const l = o({
      ...t,
      keyframes: a
    });
    r === "mirror" && (this.mirroredGenerator = o({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -n
    })), l.calculatedDuration === null && (l.calculatedDuration = se(l));
    const { calculatedDuration: h } = l;
    this.calculatedDuration = h, this.resolvedDuration = h + i, this.totalDuration = this.resolvedDuration * (s + 1) - i, this.generator = l;
  }
  updateTime(t) {
    const e = Math.round(t - this.startTime) * this.playbackSpeed;
    this.holdTime !== null ? this.currentTime = this.holdTime : this.currentTime = e;
  }
  tick(t, e = !1) {
    const { generator: s, totalDuration: i, mixKeyframes: r, mirroredGenerator: n, resolvedDuration: a, calculatedDuration: o } = this;
    if (this.startTime === null) return s.next(0);
    const { delay: l = 0, keyframes: h, repeat: u, repeatType: c, repeatDelay: d, type: v, onUpdate: p, finalKeyframe: m } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - i / this.speed, this.startTime)), e ? this.currentTime = t : this.updateTime(t);
    const x = this.currentTime - l * (this.playbackSpeed >= 0 ? 1 : -1), g = this.playbackSpeed >= 0 ? x < 0 : x > i;
    this.currentTime = Math.max(x, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = i);
    let k = this.currentTime, V = s;
    if (u) {
      const F = Math.min(this.currentTime, i) / a;
      let b = Math.floor(F), C = F % 1;
      !C && F >= 1 && (C = 1), C === 1 && b--, b = Math.min(b, u + 1), b % 2 && (c === "reverse" ? (C = 1 - C, d && (C -= d / a)) : c === "mirror" && (V = n)), k = _(0, 1, C) * a;
    }
    let y;
    g ? (this.delayState.value = h[0], y = this.delayState) : y = V.next(k), r && !g && (y.value = r(y.value));
    let { done: M } = y;
    !g && o !== null && (M = this.playbackSpeed >= 0 ? this.currentTime >= i : this.currentTime <= 0);
    const A = this.holdTime === null && (this.state === "finished" || this.state === "running" && M);
    return A && v !== It && (y.value = wt(h, this.options, m, this.speed)), p && p(y.value), A && this.finish(), y;
  }
  then(t, e) {
    return this.finished.then(t, e);
  }
  get duration() {
    return E(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + E(t);
  }
  get time() {
    return E(this.currentTime);
  }
  set time(t) {
    t = B(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  getGeneratorVelocity() {
    const t = this.currentTime;
    if (t <= 0) return this.options.velocity || 0;
    if (this.generator.velocity) return this.generator.velocity(t);
    const e = this.generator.next(t).value;
    return cs((s) => this.generator.next(s).value, t, e);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const e = this.playbackSpeed !== t;
    e && this.driver && this.updateTime(D.now()), this.playbackSpeed = t, e && this.driver && (this.time = E(this.currentTime));
  }
  play() {
    if (this.isStopped) return;
    const { driver: t = Ri, startTime: e } = this.options;
    this.driver || (this.driver = t((i) => this.tick(i))), this.options.onPlay?.();
    const s = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = s) : this.holdTime !== null ? this.startTime = s - this.holdTime : this.startTime || (this.startTime = e ?? s), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(D.now()), this.holdTime = this.currentTime;
  }
  complete() {
    this.state !== "running" && this.play(), this.state = "finished", this.holdTime = null;
  }
  finish() {
    this.notifyFinished(), this.teardown(), this.state = "finished", this.options.onComplete?.();
  }
  cancel() {
    this.holdTime = null, this.startTime = 0, this.tick(0), this.teardown(), this.options.onCancel?.();
  }
  teardown() {
    this.state = "idle", this.stopDriver(), this.startTime = this.holdTime = null, vt.mainThread--;
  }
  stopDriver() {
    this.driver && (this.driver.stop(), this.driver = void 0);
  }
  sample(t) {
    return this.startTime = 0, this.tick(t, !0);
  }
  attachTimeline(t) {
    return this.options.allowFlatten && (this.options.type = "keyframes", this.options.ease = "linear", this.initAnimation()), this.driver?.stop(), t.observe(this);
  }
};
function Xi(t) {
  for (let e = 1; e < t.length; e++) t[e] ?? (t[e] = t[e - 1]);
}
var Y = (t) => t * 180 / Math.PI, Ot = (t) => Nt(Y(Math.atan2(t[1], t[0]))), zi = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (t) => (Math.abs(t[0]) + Math.abs(t[3])) / 2,
  rotate: Ot,
  rotateZ: Ot,
  skewX: (t) => Y(Math.atan(t[1])),
  skewY: (t) => Y(Math.atan(t[2])),
  skew: (t) => (Math.abs(t[1]) + Math.abs(t[2])) / 2
}, Nt = (t) => (t = t % 360, t < 0 && (t += 360), t), me = Ot, ge = (t) => Math.sqrt(t[0] * t[0] + t[1] * t[1]), ve = (t) => Math.sqrt(t[4] * t[4] + t[5] * t[5]), qi = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: ge,
  scaleY: ve,
  scale: (t) => (ge(t) + ve(t)) / 2,
  rotateX: (t) => Nt(Y(Math.atan2(t[6], t[5]))),
  rotateY: (t) => Nt(Y(Math.atan2(-t[2], t[0]))),
  rotateZ: me,
  rotate: me,
  skewX: (t) => Y(Math.atan(t[4])),
  skewY: (t) => Y(Math.atan(t[1])),
  skew: (t) => (Math.abs(t[1]) + Math.abs(t[4])) / 2
};
function Kt(t) {
  return t.includes("scale") ? 1 : 0;
}
function Lt(t, e) {
  if (!t || t === "none") return Kt(e);
  const s = t.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (s)
    i = qi, r = s;
  else {
    const o = t.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = zi, r = o;
  }
  if (!r) return Kt(e);
  const n = i[e], a = r[1].split(",").map(Hi);
  return typeof n == "function" ? n(a) : a[n];
}
var Zi = (t, e) => {
  const { transform: s = "none" } = getComputedStyle(t);
  return Lt(s, e);
};
function Hi(t) {
  return parseFloat(t.trim());
}
var tt = [
  "transformPerspective",
  "x",
  "y",
  "z",
  "translateX",
  "translateY",
  "translateZ",
  "scale",
  "scaleX",
  "scaleY",
  "rotate",
  "rotateX",
  "rotateY",
  "rotateZ",
  "skew",
  "skewX",
  "skewY"
], et = /* @__PURE__ */ new Set([...tt, "pathRotation"]), ye = (t) => t === J || t === f, Ji = /* @__PURE__ */ new Set([
  "x",
  "y",
  "z"
]), Qi = tt.filter((t) => !Ji.has(t));
function tr(t) {
  const e = [];
  return Qi.forEach((s) => {
    const i = t.getValue(s);
    i !== void 0 && (e.push([s, i.get()]), i.set(s.startsWith("scale") ? 1 : 0));
  }), e;
}
var $ = {
  width: ({ x: t }, { paddingLeft: e = "0", paddingRight: s = "0", boxSizing: i }) => {
    const r = t.max - t.min;
    return i === "border-box" ? r : r - parseFloat(e) - parseFloat(s);
  },
  height: ({ y: t }, { paddingTop: e = "0", paddingBottom: s = "0", boxSizing: i }) => {
    const r = t.max - t.min;
    return i === "border-box" ? r : r - parseFloat(e) - parseFloat(s);
  },
  top: (t, { top: e }) => parseFloat(e),
  left: (t, { left: e }) => parseFloat(e),
  bottom: ({ y: t }, { top: e }) => parseFloat(e) + (t.max - t.min),
  right: ({ x: t }, { left: e }) => parseFloat(e) + (t.max - t.min),
  x: (t, { transform: e }) => Lt(e, "x"),
  y: (t, { transform: e }) => Lt(e, "y")
};
$.translateX = $.x;
$.translateY = $.y;
var G = /* @__PURE__ */ new Set(), $t = !1, _t = !1, Wt = !1;
function fs() {
  if (_t) {
    const t = Array.from(G).filter((i) => i.needsMeasurement), e = new Set(t.map((i) => i.element)), s = /* @__PURE__ */ new Map();
    e.forEach((i) => {
      const r = tr(i);
      r.length && (s.set(i, r), i.render());
    }), t.forEach((i) => i.measureInitialState()), e.forEach((i) => {
      i.render();
      const r = s.get(i);
      r && r.forEach(([n, a]) => {
        i.getValue(n)?.set(a);
      });
    }), t.forEach((i) => i.measureEndState()), t.forEach((i) => {
      i.suspendedScrollY !== void 0 && window.scrollTo(0, i.suspendedScrollY);
    });
  }
  _t = !1, $t = !1, G.forEach((t) => t.complete(Wt)), G.clear();
}
function ds() {
  G.forEach((t) => {
    t.readKeyframes(), t.needsMeasurement && (_t = !0);
  });
}
function er() {
  Wt = !0, ds(), fs(), Wt = !1;
}
var re = class {
  constructor(t, e, s, i, r, n = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = e, this.name = s, this.motionValue = i, this.element = r, this.isAsync = n;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (G.add(this), $t || ($t = !0, O.read(ds), O.resolveKeyframes(fs))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: e, element: s, motionValue: i } = this;
    if (t[0] === null) {
      const r = i?.get(), n = t[t.length - 1];
      if (r !== void 0) t[0] = r;
      else if (s && e) {
        const a = s.readValue(e, n);
        a != null && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = n), i && r === void 0 && i.set(t[0]);
    }
    Xi(t);
  }
  setFinalKeyframe() {
  }
  measureInitialState() {
  }
  renderEndStyles() {
  }
  measureEndState() {
  }
  complete(t = !1) {
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), G.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (G.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}, sr = (t) => t.startsWith("--");
function ps(t, e, s) {
  sr(e) ? t.style.setProperty(e, s) : t.style[e] = s;
}
var ir = {};
function ms(t, e) {
  const s = /* @__PURE__ */ $e(t);
  return () => ir[e] ?? s();
}
var rr = /* @__PURE__ */ ms(() => window.ScrollTimeline !== void 0, "scrollTimeline"), gs = /* @__PURE__ */ ms(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), it = ([t, e, s, i]) => `cubic-bezier(${t}, ${e}, ${s}, ${i})`, be = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ it([
    0,
    0.65,
    0.55,
    1
  ]),
  circOut: /* @__PURE__ */ it([
    0.55,
    0,
    1,
    0.45
  ]),
  backIn: /* @__PURE__ */ it([
    0.31,
    0.01,
    0.66,
    -0.59
  ]),
  backOut: /* @__PURE__ */ it([
    0.33,
    1.53,
    0.69,
    0.99
  ])
};
function vs(t, e) {
  if (t) return typeof t == "function" ? gs() ? ls(t, e) : "ease-out" : Je(t) ? it(t) : Array.isArray(t) ? t.map((s) => vs(s, e) || be.easeOut) : be[t];
}
function nr(t, e, s, { delay: i = 0, duration: r = 300, repeat: n = 0, repeatType: a = "loop", ease: o = "easeOut", times: l } = {}, h = void 0) {
  const u = { [e]: s };
  l && (u.offset = l);
  const c = vs(o, r);
  Array.isArray(c) && (u.easing = c), mt.value && vt.waapi++;
  const d = {
    delay: i,
    duration: r,
    easing: Array.isArray(c) ? "linear" : c,
    fill: "both",
    iterations: n + 1,
    direction: a === "reverse" ? "alternate" : "normal"
  };
  h && (d.pseudoElement = h);
  const v = t.animate(u, d);
  return mt.value && v.finished.finally(() => {
    vt.waapi--;
  }), v;
}
function ys(t) {
  return typeof t == "function" && "applyToOptions" in t;
}
function ar({ type: t, ...e }) {
  return ys(t) && gs() ? t.applyToOptions(e) : (e.duration ?? (e.duration = 300), e.ease ?? (e.ease = "easeOut"), e);
}
var bs = class extends ie {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t) return;
    const { element: e, name: s, keyframes: i, pseudoElement: r, allowFlatten: n = !1, finalKeyframe: a, onComplete: o } = t;
    this.isPseudoElement = !!r, this.allowFlatten = n, this.options = t, at(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const l = ar(t);
    this.animation = nr(e, s, i, l, r), l.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !r) {
        const h = wt(i, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(h), ps(e, s, h), this.animation.cancel();
      }
      o?.(), this.notifyFinished();
    };
  }
  play() {
    this.isStopped || (this.manualStartTime = null, this.animation.play(), this.state === "finished" && this.updateFinished());
  }
  pause() {
    this.animation.pause();
  }
  complete() {
    this.animation.finish?.();
  }
  cancel() {
    try {
      this.animation.cancel();
    } catch {
    }
  }
  stop() {
    if (this.isStopped) return;
    this.isStopped = !0;
    const { state: t } = this;
    t === "idle" || t === "finished" || (this.updateMotionValue ? this.updateMotionValue() : this.commitStyles(), this.isPseudoElement || this.cancel());
  }
  commitStyles() {
    const t = this.options?.element;
    !this.isPseudoElement && t?.isConnected && this.animation.commitStyles?.();
  }
  get duration() {
    const t = this.animation.effect?.getComputedTiming?.().duration || 0;
    return E(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + E(t);
  }
  get time() {
    return E(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const e = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = B(t), e && this.animation.pause();
  }
  get speed() {
    return this.animation.playbackRate;
  }
  set speed(t) {
    t < 0 && (this.finishedTime = null), this.animation.playbackRate = t;
  }
  get state() {
    return this.finishedTime !== null ? "finished" : this.animation.playState;
  }
  get startTime() {
    return this.manualStartTime ?? Number(this.animation.startTime);
  }
  set startTime(t) {
    this.manualStartTime = this.animation.startTime = t;
  }
  attachTimeline({ timeline: t, rangeStart: e, rangeEnd: s, observe: i }) {
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && rr() ? (this.animation.timeline = t, e && (this.animation.rangeStart = e), s && (this.animation.rangeEnd = s), H) : i(this);
  }
}, Ts = {
  anticipate: qe,
  backInOut: ze,
  circInOut: Ze
};
function or(t) {
  return t in Ts;
}
function lr(t) {
  typeof t.ease == "string" && or(t.ease) && (t.ease = Ts[t.ease]);
}
var Rt = 10, ur = class extends bs {
  constructor(t) {
    lr(t), hs(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
  }
  updateMotionValue(t) {
    const { motionValue: e, onUpdate: s, onComplete: i, element: r, ...n } = this.options;
    if (!e) return;
    if (t !== void 0) {
      e.set(t);
      return;
    }
    const a = new Tt({
      ...n,
      autoplay: !1
    }), o = Math.max(Rt, D.now() - this.startTime), l = _(0, Rt, o - Rt), h = a.sample(o).value, { name: u } = this.options;
    r && u && ps(r, u, h), e.setWithVelocity(a.sample(Math.max(0, o - l)).value, h, l), a.stop();
  }
}, Te = (t, e) => e === "zIndex" ? !1 : !!(typeof t == "number" || Array.isArray(t) || typeof t == "string" && (I.test(t) || t === "0") && !t.startsWith("url("));
function cr(t) {
  const e = t[0];
  if (t.length === 1) return !0;
  for (let s = 0; s < t.length; s++) if (t[s] !== e) return !0;
}
function hr(t, e, s, i) {
  const r = t[0];
  if (r === null) return !1;
  if (e === "display" || e === "visibility") return !0;
  const n = t[t.length - 1], a = Te(r, e), o = Te(n, e);
  return St(a === o, `You are trying to animate ${e} from "${r}" to "${n}". "${a ? n : r}" is not an animatable value.`, "value-not-animatable"), !a || !o ? !1 : cr(t) || (s === "spring" || ys(s)) && i;
}
function jt(t) {
  t.duration = 0, t.type = "keyframes";
}
var xs = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform"
]), fr = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function dr(t) {
  for (let e = 0; e < t.length; e++) if (typeof t[e] == "string" && fr.test(t[e])) return !0;
  return !1;
}
var pr = /* @__PURE__ */ new Set([
  "color",
  "backgroundColor",
  "outlineColor",
  "fill",
  "stroke",
  "borderColor",
  "borderTopColor",
  "borderRightColor",
  "borderBottomColor",
  "borderLeftColor"
]), mr = /* @__PURE__ */ $e(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function gr(t) {
  const { motionValue: e, name: s, repeatDelay: i, repeatType: r, damping: n, type: a, keyframes: o } = t;
  if (!(e?.owner?.current instanceof HTMLElement)) return !1;
  const { onUpdate: l, transformTemplate: h } = e.owner.getProps();
  return mr() && s && (xs.has(s) || pr.has(s) && dr(o)) && (s !== "transform" || !h) && !l && !i && r !== "mirror" && n !== 0 && a !== "inertia";
}
var vr = 40, yr = class extends ie {
  constructor({ autoplay: t = !0, delay: e = 0, type: s = "keyframes", repeat: i = 0, repeatDelay: r = 0, repeatType: n = "loop", keyframes: a, name: o, motionValue: l, element: h, ...u }) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = D.now();
    const c = {
      autoplay: t,
      delay: e,
      type: s,
      repeat: i,
      repeatDelay: r,
      repeatType: n,
      name: o,
      motionValue: l,
      element: h,
      ...u
    }, d = h?.KeyframeResolver || re;
    this.keyframeResolver = new d(a, (v, p, m) => this.onKeyframesResolved(v, p, c, !m), o, l, h), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, e, s, i) {
    this.keyframeResolver = void 0;
    const { name: r, type: n, velocity: a, delay: o, isHandoff: l, onUpdate: h } = s;
    this.resolvedAt = D.now();
    let u = !0;
    hr(t, r, n, a) || (u = !1, (W.instantAnimations || !o) && h?.(wt(t, s, e)), t[0] = t[t.length - 1], jt(s), s.repeat = 0);
    const c = {
      startTime: i ? this.resolvedAt ? this.resolvedAt - this.createdAt > vr ? this.resolvedAt : this.createdAt : this.createdAt : void 0,
      finalKeyframe: e,
      ...s,
      keyframes: t
    }, d = u && !l && gr(c), v = c.motionValue?.owner?.current;
    let p;
    if (d) try {
      p = new ur({
        ...c,
        element: v
      });
    } catch {
      p = new Tt(c);
    }
    else p = new Tt(c);
    p.finished.then(() => {
      this.notifyFinished();
    }).catch(H), this.pendingTimeline && (this.stopTimeline = p.attachTimeline(this.pendingTimeline), this.pendingTimeline = void 0), this._animation = p;
  }
  get finished() {
    return this._animation ? this.animation.finished : this._finished;
  }
  then(t, e) {
    return this.finished.finally(t).then(() => {
    });
  }
  get animation() {
    return this._animation || (this.keyframeResolver?.resume(), er()), this._animation;
  }
  get duration() {
    return this.animation.duration;
  }
  get iterationDuration() {
    return this.animation.iterationDuration;
  }
  get time() {
    return this.animation.time;
  }
  set time(t) {
    this.animation.time = t;
  }
  get speed() {
    return this.animation.speed;
  }
  get state() {
    return this.animation.state;
  }
  set speed(t) {
    this.animation.speed = t;
  }
  get startTime() {
    return this.animation.startTime;
  }
  attachTimeline(t) {
    return this._animation ? this.stopTimeline = this.animation.attachTimeline(t) : this.pendingTimeline = t, () => this.stop();
  }
  play() {
    this.animation.play();
  }
  pause() {
    this.animation.pause();
  }
  complete() {
    this.animation.complete();
  }
  cancel() {
    this._animation && this.animation.cancel(), this.keyframeResolver?.cancel();
  }
}, xe = 30, br = (t) => !isNaN(parseFloat(t)), Ve = { current: void 0 }, Tr = class {
  constructor(t, e = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (s) => {
      const i = D.now();
      if (this.updatedAt !== i && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(s), this.current !== this.prev && (this.events.change?.notify(this.current), this.dependents))
        for (const r of this.dependents) r.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = e.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = D.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = br(this.current));
  }
  setPrevFrameValue(t = this.current) {
    this.prevFrameValue = t, this.prevUpdatedAt = this.updatedAt;
  }
  onChange(t) {
    return this.on("change", t);
  }
  on(t, e) {
    this.events[t] || (this.events[t] = new We());
    const s = this.events[t].add(e);
    return t === "change" ? () => {
      s(), O.read(() => {
        this.events.change.getSize() || this.stop();
      });
    } : s;
  }
  clearListeners() {
    for (const t in this.events) this.events[t].clear();
  }
  attach(t, e) {
    this.passiveEffect = t, this.stopPassiveEffect = e;
  }
  set(t) {
    this.passiveEffect ? this.passiveEffect(t, this.updateAndNotify) : this.updateAndNotify(t);
  }
  setWithVelocity(t, e, s) {
    this.set(e), this.prev = void 0, this.prevFrameValue = t, this.prevUpdatedAt = this.updatedAt - s;
  }
  jump(t, e = !0) {
    this.updateAndNotify(t), this.prev = t, this.prevUpdatedAt = this.prevFrameValue = void 0, e && this.stop(), this.stopPassiveEffect && this.stopPassiveEffect();
  }
  dirty() {
    this.events.change?.notify(this.current);
  }
  addDependent(t) {
    this.dependents || (this.dependents = /* @__PURE__ */ new Set()), this.dependents.add(t);
  }
  removeDependent(t) {
    this.dependents && this.dependents.delete(t);
  }
  get() {
    return Ve.current && Ve.current.push(this), this.current;
  }
  getPrevious() {
    return this.prev;
  }
  getVelocity() {
    const t = D.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > xe) return 0;
    const e = Math.min(this.updatedAt - this.prevUpdatedAt, xe);
    return je(parseFloat(this.current) - parseFloat(this.prevFrameValue), e);
  }
  start(t) {
    return this.stop(), new Promise((e) => {
      this.hasAnimated = !0, this.animation = t(e), this.events.animationStart && this.events.animationStart.notify();
    }).then(() => {
      this.events.animationComplete && this.events.animationComplete.notify(), this.clearAnimation();
    });
  }
  stop() {
    this.animation && (this.animation.stop(), this.events.animationCancel && this.events.animationCancel.notify()), this.clearAnimation();
  }
  isAnimating() {
    return !!this.animation;
  }
  clearAnimation() {
    delete this.animation;
  }
  destroy() {
    this.dependents?.clear(), this.events.destroy?.notify(), this.clearListeners(), this.stop(), this.stopPassiveEffect && this.stopPassiveEffect();
  }
};
function lt(t, e) {
  return new Tr(t, e);
}
function Vs(t, e) {
  if (t?.inherit && e) {
    const { inherit: s, ...i } = t;
    return {
      ...e,
      ...i
    };
  }
  return t;
}
function Ms(t, e) {
  const s = t?.[e] ?? t?.default ?? t;
  return s !== t ? Vs(s, t) : s;
}
var xr = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, Vr = (t) => ({
  type: "spring",
  stiffness: 550,
  damping: t === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), Mr = {
  type: "keyframes",
  duration: 0.8
}, Sr = {
  type: "keyframes",
  ease: [
    0.25,
    0.1,
    0.35,
    1
  ],
  duration: 0.3
}, wr = (t, { keyframes: e }) => e.length > 2 ? Mr : et.has(t) ? t.startsWith("scale") ? Vr(e[1]) : xr : Sr, Ar = /* @__PURE__ */ new Set([
  "when",
  "delay",
  "delayChildren",
  "staggerChildren",
  "staggerDirection",
  "repeat",
  "repeatType",
  "repeatDelay",
  "from",
  "elapsed"
]);
function Cr(t) {
  for (const e in t) if (!Ar.has(e)) return !0;
  return !1;
}
var Ss = (t, e, s, i = {}, r, n) => (a) => {
  const o = Ms(i, t) || {}, l = o.delay || i.delay || 0;
  let { elapsed: h = 0 } = i;
  h = h - B(l);
  const u = {
    keyframes: Array.isArray(s) ? s : [null, s],
    ease: "easeOut",
    velocity: e.getVelocity(),
    ...o,
    delay: -h,
    onUpdate: (d) => {
      e.set(d), o.onUpdate && o.onUpdate(d);
    },
    onComplete: () => {
      a(), o.onComplete && o.onComplete();
    },
    name: t,
    motionValue: e,
    element: n ? void 0 : r
  };
  Cr(o) || Object.assign(u, wr(t, u)), u.duration && (u.duration = B(u.duration)), u.repeatDelay && (u.repeatDelay = B(u.repeatDelay)), u.from !== void 0 && (u.keyframes[0] = u.from);
  let c = !1;
  if ((u.type === !1 || u.duration === 0 && !u.repeatDelay) && (jt(u), u.delay === 0 && (c = !0)), (W.instantAnimations || W.skipAnimations || r?.shouldSkipAnimations || o.skipAnimations) && (c = !0, jt(u), u.delay = 0), u.allowFlatten = !o.type && !o.ease, c && !n && e.get() !== void 0) {
    const d = wt(u.keyframes, o);
    if (d !== void 0) {
      O.update(() => {
        u.onUpdate(d), u.onComplete();
      });
      return;
    }
  }
  return o.isSync ? new Tt(u) : new yr(u);
}, Fr = /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;
function Rr(t) {
  const e = Fr.exec(t);
  if (!e) return [,];
  const [, s, i, r] = e;
  return [`--${s ?? i}`, r];
}
var Dr = 4;
function ws(t, e, s = 1) {
  at(s <= Dr, `Max CSS variable fallback depth detected in property "${t}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = Rr(t);
  if (!i) return;
  const n = window.getComputedStyle(e).getPropertyValue(i);
  if (n) {
    const a = n.trim();
    return Ke(a) ? parseFloat(a) : a;
  }
  return Jt(r) ? ws(r, e, s + 1) : r;
}
function Me(t) {
  const e = [{}, {}];
  return t?.values.forEach((s, i) => {
    e[0][i] = s.get(), e[1][i] = s.getVelocity();
  }), e;
}
function As(t, e, s, i) {
  if (typeof e == "function") {
    const [r, n] = Me(i);
    e = e(s !== void 0 ? s : t.custom, r, n);
  }
  if (typeof e == "string" && (e = t.variants && t.variants[e]), typeof e == "function") {
    const [r, n] = Me(i);
    e = e(s !== void 0 ? s : t.custom, r, n);
  }
  return e;
}
function Pr(t, e, s) {
  const i = t.getProps();
  return As(i, e, s !== void 0 ? s : i.custom, t);
}
var Cs = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...tt
]), kr = (t) => Array.isArray(t);
function Br(t, e, s) {
  t.hasValue(e) ? t.getValue(e).set(s) : t.addValue(e, lt(s));
}
function Er(t) {
  return kr(t) ? t[t.length - 1] || 0 : t;
}
function Ir(t, e) {
  let { transitionEnd: s = {}, transition: i = {}, ...r } = Pr(t, e) || {};
  r = {
    ...r,
    ...s
  };
  for (const n in r) Br(t, n, Er(r[n]));
}
var P = (t) => !!(t && t.getVelocity);
function Or(t) {
  return !!(P(t) && t.add);
}
function Nr(t, e) {
  const s = t.getValue("willChange");
  if (Or(s)) return s.add(e);
  if (!s && W.WillChange) {
    const i = new W.WillChange("auto");
    t.addValue("willChange", i), i.add(e);
  }
}
function ne(t) {
  return t.replace(/([A-Z])/g, (e) => `-${e.toLowerCase()}`);
}
var Kr = "framerAppearId", Lr = "data-" + ne(Kr);
function $r(t) {
  return t.props[Lr];
}
function _r({ protectedKeys: t, needsAnimating: e }, s) {
  const i = t.hasOwnProperty(s) && e[s] !== !0;
  return e[s] = !1, i;
}
function $n(t, e, { delay: s = 0, transitionOverride: i, type: r } = {}) {
  let { transition: n, transitionEnd: a, ...o } = e;
  const l = t.getDefaultTransition();
  n = n ? Vs(n, l) : l;
  const h = n?.reduceMotion, u = n?.skipAnimations;
  i && (n = i);
  const c = [], d = r && t.animationState && t.animationState.getState()[r], v = n?.path;
  v && v.animateVisualElement(t, o, n, s, c);
  for (const p in o) {
    const m = t.getValue(p, t.latestValues[p] ?? null), x = o[p];
    if (x === void 0 || d && _r(d, p)) continue;
    const g = {
      delay: s,
      ...Ms(n || {}, p)
    };
    u && (g.skipAnimations = !0);
    const k = m.get();
    if (k !== void 0 && !m.isAnimating() && !Array.isArray(x) && x === k && !g.velocity) {
      O.update(() => m.set(x));
      continue;
    }
    let V = !1;
    if (window.MotionHandoffAnimation) {
      const A = $r(t);
      if (A) {
        const F = window.MotionHandoffAnimation(A, p, O);
        F !== null && (g.startTime = F, V = !0);
      }
    }
    Nr(t, p);
    const y = h ?? t.shouldReduceMotion;
    m.start(Ss(p, m, x, y && Cs.has(p) ? { type: !1 } : g, t, V));
    const M = m.animation;
    M && c.push(M);
  }
  if (a) {
    const p = () => O.update(() => {
      a && Ir(t, a);
    });
    c.length ? Promise.all(c).then(p) : p();
  }
  return c;
}
var Wr = {
  test: (t) => t === "auto",
  parse: (t) => t
}, Fs = (t) => (e) => e.test(t), Rs = [
  J,
  f,
  q,
  N,
  ci,
  ui,
  Wr
], Se = (t) => Rs.find(Fs(t));
function jr(t) {
  return typeof t == "number" ? t === 0 : t !== null ? t === "none" || t === "0" || Le(t) : !0;
}
var Ur = /* @__PURE__ */ new Set([
  "brightness",
  "contrast",
  "saturate",
  "opacity"
]);
function Yr(t) {
  const [e, s] = t.slice(0, -1).split("(");
  if (e === "drop-shadow") return t;
  const [i] = s.match(Qt) || [];
  if (!i) return t;
  const r = s.replace(i, "");
  let n = Ur.has(e) ? 1 : 0;
  return i !== s && (n *= 100), e + "(" + n + r + ")";
}
var Gr = /\b([a-z-]*)\(.*?\)/gu, Ut = {
  ...I,
  getAnimatableNone: (t) => {
    const e = t.match(Gr);
    return e ? e.map(Yr).join(" ") : t;
  }
}, Yt = {
  ...I,
  getAnimatableNone: (t) => {
    const e = I.parse(t);
    return I.createTransformer(t)(e.map((s) => typeof s == "number" ? 0 : typeof s == "object" ? {
      ...s,
      alpha: 1
    } : s));
  }
}, we = {
  ...J,
  transform: Math.round
}, Xr = {
  rotate: N,
  pathRotation: N,
  rotateX: N,
  rotateY: N,
  rotateZ: N,
  scale: dt,
  scaleX: dt,
  scaleY: dt,
  scaleZ: dt,
  skew: N,
  skewX: N,
  skewY: N,
  distance: f,
  translateX: f,
  translateY: f,
  translateZ: f,
  x: f,
  y: f,
  z: f,
  perspective: f,
  transformPerspective: f,
  opacity: ot,
  originX: ue,
  originY: ue,
  originZ: f
}, xt = {
  borderWidth: f,
  borderTopWidth: f,
  borderRightWidth: f,
  borderBottomWidth: f,
  borderLeftWidth: f,
  borderRadius: f,
  borderTopLeftRadius: f,
  borderTopRightRadius: f,
  borderBottomRightRadius: f,
  borderBottomLeftRadius: f,
  width: f,
  maxWidth: f,
  height: f,
  maxHeight: f,
  top: f,
  right: f,
  bottom: f,
  left: f,
  inset: f,
  insetBlock: f,
  insetBlockStart: f,
  insetBlockEnd: f,
  insetInline: f,
  insetInlineStart: f,
  insetInlineEnd: f,
  padding: f,
  paddingTop: f,
  paddingRight: f,
  paddingBottom: f,
  paddingLeft: f,
  paddingBlock: f,
  paddingBlockStart: f,
  paddingBlockEnd: f,
  paddingInline: f,
  paddingInlineStart: f,
  paddingInlineEnd: f,
  margin: f,
  marginTop: f,
  marginRight: f,
  marginBottom: f,
  marginLeft: f,
  marginBlock: f,
  marginBlockStart: f,
  marginBlockEnd: f,
  marginInline: f,
  marginInlineStart: f,
  marginInlineEnd: f,
  fontSize: f,
  backgroundPositionX: f,
  backgroundPositionY: f,
  ...Xr,
  zIndex: we,
  fillOpacity: ot,
  strokeOpacity: ot,
  numOctaves: we
}, zr = {
  ...xt,
  color: w,
  backgroundColor: w,
  outlineColor: w,
  fill: w,
  stroke: w,
  borderColor: w,
  borderTopColor: w,
  borderRightColor: w,
  borderBottomColor: w,
  borderLeftColor: w,
  filter: Ut,
  WebkitFilter: Ut,
  mask: Yt,
  WebkitMask: Yt
}, Ds = (t) => zr[t], qr = /* @__PURE__ */ new Set([Ut, Yt]);
function Ps(t, e) {
  let s = Ds(t);
  return qr.has(s) || (s = I), s.getAnimatableNone ? s.getAnimatableNone(e) : void 0;
}
var Zr = /* @__PURE__ */ new Set([
  "auto",
  "none",
  "0"
]);
function Hr(t, e, s) {
  let i = 0, r;
  for (; i < t.length && !r; ) {
    const n = t[i];
    typeof n == "string" && !Zr.has(n) && Z(n).values.length && (r = t[i]), i++;
  }
  if (r && s) for (const n of e) t[n] = Ps(s, r);
}
var Jr = class extends re {
  constructor(t, e, s, i, r) {
    super(t, e, s, i, r, !0);
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, element: e, name: s } = this;
    if (!e || !e.current) return;
    super.readKeyframes();
    for (let o = 0; o < t.length; o++) {
      let l = t[o];
      if (typeof l == "string" && (l = l.trim(), Jt(l))) {
        const h = ws(l, e.current);
        h !== void 0 && (t[o] = h), o === t.length - 1 && (this.finalKeyframe = l);
      }
    }
    if (this.resolveNoneKeyframes(), !Cs.has(s) || t.length !== 2) return;
    const [i, r] = t, n = Se(i), a = Se(r);
    if (le(i) !== le(r) && $[s]) {
      this.needsMeasurement = !0;
      return;
    }
    if (n !== a)
      if (ye(n) && ye(a)) for (let o = 0; o < t.length; o++) {
        const l = t[o];
        typeof l == "string" && (t[o] = parseFloat(l));
      }
      else $[s] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: e } = this, s = [];
    for (let i = 0; i < t.length; i++) (t[i] === null || jr(t[i])) && s.push(i);
    s.length && Hr(t, s, e);
  }
  measureInitialState() {
    const { element: t, unresolvedKeyframes: e, name: s } = this;
    if (!t || !t.current) return;
    s === "height" && (this.suspendedScrollY = window.pageYOffset), this.measuredOrigin = $[s](t.measureViewportBox(), window.getComputedStyle(t.current)), e[0] = this.measuredOrigin;
    const i = e[e.length - 1];
    i !== void 0 && t.getValue(s, i).jump(i, !1);
  }
  measureEndState() {
    const { element: t, name: e, unresolvedKeyframes: s } = this;
    if (!t || !t.current) return;
    const i = t.getValue(e);
    i && i.jump(this.measuredOrigin, !1);
    const r = s.length - 1, n = s[r];
    s[r] = $[e](t.measureViewportBox(), window.getComputedStyle(t.current)), n !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = n), this.removedTransforms?.length && this.removedTransforms.forEach(([a, o]) => {
      t.getValue(a).set(o);
    }), this.resolveNoneKeyframes();
  }
};
function _n(t, e, s) {
  if (t == null) return [];
  if (t instanceof EventTarget) return [t];
  if (typeof t == "string") {
    let i = document;
    e && (i = e.current);
    const r = s?.[t] ?? i.querySelectorAll(t);
    return r ? Array.from(r) : [];
  }
  return Array.from(t).filter((i) => i != null);
}
var Gt = (t, e) => e && typeof t == "number" ? e.transform(t) : t, { schedule: Qr, cancel: Wn } = /* @__PURE__ */ Qe(queueMicrotask, !1);
function tn(t) {
  return Ys(t) && "ownerSVGElement" in t;
}
function jn(t) {
  return tn(t) && t.tagName === "svg";
}
var en = [
  ...Rs,
  w,
  I
], sn = (t) => en.find(Fs(t)), Ae = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Un = () => ({
  x: Ae(),
  y: Ae()
}), Ce = () => ({
  min: 0,
  max: 0
}), ks = () => ({
  x: Ce(),
  y: Ce()
}), rn = /* @__PURE__ */ new WeakMap();
function nn(t) {
  return t !== null && typeof t == "object" && typeof t.start == "function";
}
function an(t) {
  return typeof t == "string" || Array.isArray(t);
}
var on = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], ln = ["initial", ...on];
function Bs(t) {
  return nn(t.animate) || ln.some((e) => an(t[e]));
}
function un(t) {
  return !!(Bs(t) || t.variants);
}
function cn(t, e, s) {
  for (const i in e) {
    const r = e[i], n = s[i];
    if (P(r)) t.addValue(i, r);
    else if (P(n)) t.addValue(i, lt(r, { owner: t }));
    else if (n !== r) if (t.hasValue(i)) {
      const a = t.getValue(i);
      a.liveStyle === !0 ? a.jump(r) : a.hasAnimated || a.set(r);
    } else {
      const a = t.getStaticValue(i);
      t.addValue(i, lt(a !== void 0 ? a : r, { owner: t }));
    }
  }
  for (const i in s) e[i] === void 0 && t.removeValue(i);
  return e;
}
var Xt = { current: null }, Es = { current: !1 }, hn = typeof window < "u";
function fn() {
  if (Es.current = !0, !!hn)
    if (window.matchMedia) {
      const t = window.matchMedia("(prefers-reduced-motion)"), e = () => Xt.current = t.matches;
      t.addEventListener("change", e), e();
    } else Xt.current = !1;
}
var Fe = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
], Vt = {};
function Yn(t) {
  Vt = t;
}
function Gn() {
  return Vt;
}
var dn = class {
  scrapeMotionValuesFromProps(t, e, s) {
    return {};
  }
  constructor({ parent: t, props: e, presenceContext: s, reducedMotionConfig: i, skipAnimations: r, blockInitialAnimation: n, visualState: a }, o = {}) {
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = re, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const d = D.now();
      this.renderScheduledAt < d && (this.renderScheduledAt = d, O.render(this.render, !1, !0));
    };
    const { latestValues: l, renderState: h } = a;
    this.latestValues = l, this.baseTarget = { ...l }, this.initialValues = e.initial ? { ...l } : {}, this.renderState = h, this.parent = t, this.props = e, this.presenceContext = s, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = i, this.skipAnimationsConfig = r, this.options = o, this.blockInitialAnimation = !!n, this.isControllingVariants = Bs(e), this.isVariantNode = un(e), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: u, ...c } = this.scrapeMotionValuesFromProps(e, {}, this);
    for (const d in c) {
      const v = c[d];
      l[d] !== void 0 && P(v) && v.set(l[d]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted) for (const e in this.initialValues)
      this.values.get(e)?.jump(this.initialValues[e]), this.latestValues[e] = this.initialValues[e];
    this.current = t, rn.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((e, s) => this.bindToMotionValue(s, e)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Es.current || fn(), this.shouldReduceMotion = Xt.current), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), Pt(this.notifyUpdate), Pt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
    for (const t in this.events) this.events[t].clear();
    for (const t in this.features) {
      const e = this.features[t];
      e && (e.unmount(), e.isMounted = !1);
    }
    this.current = null;
  }
  addChild(t) {
    this.children.add(t), this.enteringChildren ?? (this.enteringChildren = /* @__PURE__ */ new Set()), this.enteringChildren.add(t);
  }
  removeChild(t) {
    this.children.delete(t), this.enteringChildren && this.enteringChildren.delete(t);
  }
  bindToMotionValue(t, e) {
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), e.accelerate && xs.has(t) && this.current instanceof HTMLElement) {
      const { factory: n, keyframes: a, times: o, ease: l, duration: h } = e.accelerate, u = new bs({
        element: this.current,
        name: t,
        keyframes: a,
        times: o,
        ease: l,
        duration: B(h)
      }), c = n(u);
      this.valueSubscriptions.set(t, () => {
        c(), u.cancel();
      });
      return;
    }
    const s = et.has(t);
    s && this.onBindTransform && this.onBindTransform();
    const i = e.on("change", (n) => {
      this.latestValues[t] = n, this.props.onUpdate && O.preRender(this.notifyUpdate), s && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
    });
    let r;
    typeof window < "u" && window.MotionCheckAppearSync && (r = window.MotionCheckAppearSync(this, t, e)), this.valueSubscriptions.set(t, () => {
      i(), r && r();
    });
  }
  sortNodePosition(t) {
    return !this.current || !this.sortInstanceNodePosition || this.type !== t.type ? 0 : this.sortInstanceNodePosition(this.current, t.current);
  }
  updateFeatures() {
    let t = "animation";
    for (t in Vt) {
      const e = Vt[t];
      if (!e) continue;
      const { isEnabled: s, Feature: i } = e;
      if (!this.features[t] && i && s(this.props) && (this.features[t] = new i(this)), this.features[t]) {
        const r = this.features[t];
        r.isMounted ? r.update() : (r.mount(), r.isMounted = !0);
      }
    }
  }
  triggerBuild() {
    this.build(this.renderState, this.latestValues, this.props);
  }
  measureViewportBox() {
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : ks();
  }
  getStaticValue(t) {
    return this.latestValues[t];
  }
  setStaticValue(t, e) {
    this.latestValues[t] = e;
  }
  update(t, e) {
    (t.transformTemplate || this.props.transformTemplate) && this.scheduleRender(), this.prevProps = this.props, this.props = t, this.prevPresenceContext = this.presenceContext, this.presenceContext = e;
    for (let s = 0; s < Fe.length; s++) {
      const i = Fe[s];
      this.propEventSubscriptions[i] && (this.propEventSubscriptions[i](), delete this.propEventSubscriptions[i]);
      const r = t["on" + i];
      r && (this.propEventSubscriptions[i] = this.on(i, r));
    }
    this.prevMotionValues = cn(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
  }
  getProps() {
    return this.props;
  }
  getVariant(t) {
    return this.props.variants ? this.props.variants[t] : void 0;
  }
  getDefaultTransition() {
    return this.props.transition;
  }
  getTransformPagePoint() {
    return this.props.transformPagePoint;
  }
  getClosestVariantNode() {
    return this.isVariantNode ? this : this.parent ? this.parent.getClosestVariantNode() : void 0;
  }
  addVariantChild(t) {
    const e = this.getClosestVariantNode();
    if (e)
      return e.variantChildren && e.variantChildren.add(t), () => e.variantChildren.delete(t);
  }
  addValue(t, e) {
    const s = this.values.get(t);
    e !== s && (s && this.removeValue(t), this.bindToMotionValue(t, e), this.values.set(t, e), this.latestValues[t] = e.get());
  }
  removeValue(t) {
    this.values.delete(t);
    const e = this.valueSubscriptions.get(t);
    e && (e(), this.valueSubscriptions.delete(t)), delete this.latestValues[t], this.removeValueFromRenderState(t, this.renderState);
  }
  hasValue(t) {
    return this.values.has(t);
  }
  getValue(t, e) {
    if (this.props.values && this.props.values[t]) return this.props.values[t];
    let s = this.values.get(t);
    return s === void 0 && e !== void 0 && (s = lt(e === null ? void 0 : e, { owner: this }), this.addValue(t, s)), s;
  }
  readValue(t, e) {
    let s = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return s != null && (typeof s == "string" && (Ke(s) || Le(s)) ? s = parseFloat(s) : !sn(s) && I.test(e) && (s = Ps(t, e)), this.setBaseTarget(t, P(s) ? s.get() : s)), P(s) ? s.get() : s;
  }
  setBaseTarget(t, e) {
    this.baseTarget[t] = e;
  }
  getBaseTarget(t) {
    const { initial: e } = this.props;
    let s;
    if (typeof e == "string" || typeof e == "object") {
      const r = As(this.props, e, this.presenceContext?.custom);
      r && (s = r[t]);
    }
    if (e && s !== void 0) return s;
    const i = this.getBaseTargetFromProps(this.props, t);
    return i !== void 0 && !P(i) ? i : this.initialValues[t] !== void 0 && s === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, e) {
    return this.events[t] || (this.events[t] = new We()), this.events[t].add(e);
  }
  notify(t, ...e) {
    this.events[t] && this.events[t].notify(...e);
  }
  scheduleRenderMicrotask() {
    Qr.render(this.render);
  }
}, Is = class extends dn {
  constructor() {
    super(...arguments), this.KeyframeResolver = Jr;
  }
  sortInstanceNodePosition(t, e) {
    return t.compareDocumentPosition(e) & 2 ? 1 : -1;
  }
  getBaseTargetFromProps(t, e) {
    const s = t.style;
    return s ? s[e] : void 0;
  }
  removeValueFromRenderState(t, { vars: e, style: s }) {
    delete e[t], delete s[t];
  }
  handleChildMotionValue() {
    this.childSubscription && (this.childSubscription(), delete this.childSubscription);
    const { children: t } = this.props;
    P(t) && (this.childSubscription = t.on("change", (e) => {
      this.current && (this.current.textContent = `${e}`);
    }));
  }
};
function pn({ top: t, left: e, right: s, bottom: i }) {
  return {
    x: {
      min: e,
      max: s
    },
    y: {
      min: t,
      max: i
    }
  };
}
function Xn({ x: t, y: e }) {
  return {
    top: e.min,
    right: t.max,
    bottom: e.max,
    left: t.min
  };
}
function mn(t, e) {
  if (!e) return t;
  const s = e({
    x: t.left,
    y: t.top
  }), i = e({
    x: t.right,
    y: t.bottom
  });
  return {
    top: s.y,
    left: s.x,
    bottom: i.y,
    right: i.x
  };
}
function Dt(t) {
  return t === void 0 || t === 1;
}
function gn({ scale: t, scaleX: e, scaleY: s }) {
  return !Dt(t) || !Dt(e) || !Dt(s);
}
function vn(t) {
  return gn(t) || yn(t) || t.z || t.rotate || t.rotateX || t.rotateY || t.skewX || t.skewY;
}
function yn(t) {
  return Re(t.x) || Re(t.y);
}
function Re(t) {
  return t && t !== "0%";
}
function De(t, e, s) {
  return s + e * (t - s);
}
function Pe(t, e, s, i, r) {
  return r !== void 0 && (t = De(t, r, i)), De(t, s, i) + e;
}
function zt(t, e = 0, s = 1, i, r) {
  t.min = Pe(t.min, e, s, i, r), t.max = Pe(t.max, e, s, i, r);
}
function bn(t, { x: e, y: s }) {
  zt(t.x, e.translate, e.scale, e.originPoint), zt(t.y, s.translate, s.scale, s.originPoint);
}
var ke = 0.999999999999, Be = 1.0000000000001;
function zn(t, e, s, i = !1) {
  const r = s.length;
  if (!r) return;
  e.x = e.y = 1;
  let n, a;
  for (let o = 0; o < r; o++) {
    n = s[o], a = n.projectionDelta;
    const { visualElement: l } = n.options;
    l && l.props.style && l.props.style.display === "contents" || (i && n.options.layoutScroll && n.scroll && n !== n.root && (Mt(t.x, -n.scroll.offset.x), Mt(t.y, -n.scroll.offset.y)), a && (e.x *= a.x.scale, e.y *= a.y.scale, bn(t, a)), i && vn(n.latestValues) && Tn(t, n.latestValues, n.layout?.layoutBox));
  }
  e.x < Be && e.x > ke && (e.x = 1), e.y < Be && e.y > ke && (e.y = 1);
}
function Mt(t, e) {
  t.min += e, t.max += e;
}
function Ee(t, e, s, i, r = 0.5) {
  zt(t, e, s, Q(t.min, t.max, r), i);
}
function Ie(t, e) {
  return typeof t == "string" ? parseFloat(t) / 100 * (e.max - e.min) : t;
}
function Tn(t, e, s) {
  const i = s ?? t;
  Ee(t.x, Ie(e.x, i.x), e.scaleX, e.scale, e.originX), Ee(t.y, Ie(e.y, i.y), e.scaleY, e.scale, e.originY);
}
function Os(t, e) {
  return pn(mn(t.getBoundingClientRect(), e));
}
function qn(t, e, s) {
  const i = Os(t, s), { scroll: r } = e;
  return r && (Mt(i.x, r.offset.x), Mt(i.y, r.offset.y)), i;
}
var xn = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Vn = tt.length;
function Mn(t, e, s) {
  let i = "", r = !0;
  for (let a = 0; a < Vn; a++) {
    const o = tt[a], l = t[o];
    if (l === void 0) continue;
    let h = !0;
    if (typeof l == "number") h = l === (o.startsWith("scale") ? 1 : 0);
    else {
      const u = parseFloat(l);
      h = o.startsWith("scale") ? u === 1 : u === 0;
    }
    if (!h || s) {
      const u = Gt(l, xt[o]);
      if (!h) {
        r = !1;
        const c = xn[o] || o;
        i += `${c}(${u}) `;
      }
      s && (e[o] = u);
    }
  }
  const n = t.pathRotation;
  return n && (r = !1, i += `rotate(${Gt(n, xt.pathRotation)}) `), i = i.trim(), s ? i = s(e, r ? "" : i) : r && (i = "none"), i;
}
function Ns(t, e, s) {
  const { style: i, vars: r, transformOrigin: n } = t;
  let a = !1, o = !1;
  for (const l in e) {
    const h = e[l];
    if (et.has(l)) {
      a = !0;
      continue;
    } else if (es(l)) {
      r[l] = h;
      continue;
    } else {
      const u = Gt(h, xt[l]);
      l.startsWith("origin") ? (o = !0, n[l] = u) : i[l] = u;
    }
  }
  if (e.transform || (a || s ? i.transform = Mn(e, t.transform, s) : i.transform && (i.transform = "none")), o) {
    const { originX: l = "50%", originY: h = "50%", originZ: u = 0 } = n;
    i.transformOrigin = `${l} ${h} ${u}`;
  }
}
function Ks(t, { style: e, vars: s }, i, r) {
  const n = t.style;
  let a;
  for (a in e) n[a] = e[a];
  r?.applyProjectionStyles(n, i);
  for (a in s) n.setProperty(a, s[a]);
}
function Oe(t, e) {
  return e.max === e.min ? 0 : t / (e.max - e.min) * 100;
}
var st = { correct: (t, e) => {
  if (!e.target) return t;
  if (typeof t == "string") if (f.test(t)) t = parseFloat(t);
  else return t;
  return `${Oe(t, e.target.x)}% ${Oe(t, e.target.y)}%`;
} }, Sn = { correct: (t, { treeScale: e, projectionDelta: s }) => {
  const i = t, r = I.parse(t);
  if (r.length > 5) return i;
  const n = I.createTransformer(t), a = typeof r[0] != "number" ? 1 : 0, o = s.x.scale * e.x, l = s.y.scale * e.y;
  r[0 + a] /= o, r[1 + a] /= l;
  const h = Q(o, l, 0.5);
  return typeof r[2 + a] == "number" && (r[2 + a] /= h), typeof r[3 + a] == "number" && (r[3 + a] /= h), n(r);
} }, wn = {
  borderRadius: {
    ...st,
    applyTo: [
      "borderTopLeftRadius",
      "borderTopRightRadius",
      "borderBottomLeftRadius",
      "borderBottomRightRadius"
    ]
  },
  borderTopLeftRadius: st,
  borderTopRightRadius: st,
  borderBottomLeftRadius: st,
  borderBottomRightRadius: st,
  boxShadow: Sn
};
function An(t, { layout: e, layoutId: s }) {
  return et.has(t) || t.startsWith("origin") || (e || s !== void 0) && (!!wn[t] || t === "opacity");
}
function Ls(t, e, s) {
  const i = t.style, r = e?.style, n = {};
  if (!i) return n;
  for (const a in i) (P(i[a]) || r && P(r[a]) || An(a, t) || s?.getValue(a)?.liveStyle !== void 0) && (n[a] = i[a]);
  return n;
}
function Cn(t) {
  return window.getComputedStyle(t);
}
var Zn = class extends Is {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Ks;
  }
  readValueFromInstance(t, e) {
    if (et.has(e)) return this.projection?.isProjecting ? Kt(e) : Zi(t, e);
    {
      const s = Cn(t), i = (es(e) ? s.getPropertyValue(e) : s[e]) || 0;
      return typeof i == "string" ? i.trim() : i;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: e }) {
    return Os(t, e);
  }
  build(t, e, s) {
    Ns(t, e, s.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, e, s) {
    return Ls(t, e, s);
  }
}, Fn = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, Rn = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function Dn(t, e, s = 1, i = 0, r = !0) {
  t.pathLength = 1;
  const n = r ? Fn : Rn;
  t[n.offset] = `${-i}`, t[n.array] = `${e} ${s}`;
}
var Pn = [
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function kn(t, { attrX: e, attrY: s, attrScale: i, pathLength: r, pathSpacing: n = 1, pathOffset: a = 0, ...o }, l, h, u) {
  if (Ns(t, o, h), l) {
    t.style.viewBox && (t.attrs.viewBox = t.style.viewBox);
    return;
  }
  t.attrs = t.style, t.style = {};
  const { attrs: c, style: d } = t;
  c.transform && (d.transform = c.transform, delete c.transform), (d.transform || c.transformOrigin) && (d.transformOrigin = c.transformOrigin ?? "50% 50%", delete c.transformOrigin), d.transform && (d.transformBox = u?.transformBox ?? "fill-box", delete c.transformBox);
  for (const v of Pn) c[v] !== void 0 && (d[v] = c[v], delete c[v]);
  e !== void 0 && (c.x = e), s !== void 0 && (c.y = s), i !== void 0 && (c.scale = i), r !== void 0 && Dn(c, r, n, a, !1);
}
var $s = /* @__PURE__ */ new Set([
  "baseFrequency",
  "diffuseConstant",
  "kernelMatrix",
  "kernelUnitLength",
  "keySplines",
  "keyTimes",
  "limitingConeAngle",
  "markerHeight",
  "markerWidth",
  "numOctaves",
  "targetX",
  "targetY",
  "surfaceScale",
  "specularConstant",
  "specularExponent",
  "stdDeviation",
  "tableValues",
  "viewBox",
  "gradientTransform",
  "pathLength",
  "startOffset",
  "textLength",
  "lengthAdjust"
]), Bn = (t) => typeof t == "string" && t.toLowerCase() === "svg";
function En(t, e, s, i) {
  Ks(t, e, void 0, i);
  for (const r in e.attrs) t.setAttribute($s.has(r) ? r : ne(r), e.attrs[r]);
}
function In(t, e, s) {
  const i = Ls(t, e, s);
  for (const r in t) if (P(t[r]) || P(e[r])) {
    const n = tt.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
    i[n] = t[r];
  }
  return i;
}
var Hn = class extends Is {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = ks;
  }
  getBaseTargetFromProps(t, e) {
    return t[e];
  }
  readValueFromInstance(t, e) {
    if (et.has(e)) {
      const s = Ds(e);
      return s && s.default || 0;
    }
    return e = $s.has(e) ? e : ne(e), t.getAttribute(e);
  }
  scrapeMotionValuesFromProps(t, e, s) {
    return In(t, e, s);
  }
  build(t, e, s) {
    kn(t, e, this.isSVGTag, s.transformTemplate, s.style);
  }
  renderInstance(t, e, s, i) {
    En(t, e, s, i);
  }
  mount(t) {
    this.isSVGTag = Bn(t.tagName), super.mount(t);
  }
};
function Jn(t, e, s) {
  const i = P(t) ? t : lt(t);
  return i.start(Ss("", i, e, s)), i.animation;
}
var Qn = (0, Ne.createContext)({
  transformPagePoint: (t) => t,
  isStatic: !1,
  reducedMotion: "never"
});
export {
  ys as $,
  un as A,
  Qr as B,
  dn as C,
  Ys as Ct,
  Es as D,
  js as Dt,
  fn as E,
  _ as Et,
  rn as F,
  Nr as G,
  $n as H,
  ks as I,
  Pr as J,
  P as K,
  Un as L,
  ln as M,
  an as N,
  Xt as O,
  Us as Ot,
  nn as P,
  lt as Q,
  jn as R,
  Xn as S,
  H as St,
  Yn as T,
  St as Tt,
  $r as U,
  _n as V,
  Lr as W,
  Ss as X,
  As as Y,
  Ms as Z,
  Mt as _,
  E as _t,
  Bn as a,
  q as at,
  vn as b,
  _e as bt,
  Ls as c,
  D as ct,
  Ns as d,
  gt as dt,
  _i as et,
  qn as f,
  Ln as ft,
  Tn as g,
  Ge as gt,
  De as h,
  qs as ht,
  In as i,
  Q as it,
  on as j,
  Bs as k,
  Kn as kt,
  An as l,
  Pt as lt,
  zn as m,
  Js as mt,
  Jn as n,
  bt as nt,
  kn as o,
  f as ot,
  bn as p,
  mt as pt,
  kr as q,
  Hn as r,
  Di as rt,
  Zn as s,
  vt as st,
  Qn as t,
  $i as tt,
  wn as u,
  O as ut,
  yn as v,
  B as vt,
  Gn as w,
  at as wt,
  pn as x,
  qt as xt,
  gn as y,
  We as yt,
  tn as z
};

//# sourceMappingURL=MotionConfigContext.js.map