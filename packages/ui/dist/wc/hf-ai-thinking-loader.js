import { a as Ce } from "./rolldown-runtime.js";
import { i as Se, n as Te, t as Me } from "./vendor/react.js";
import { n as z } from "./utils.js";
import { c as we, s as ae } from "./_shared.js";
import { $ as Ne, C as Ve, F as K, H as ke, I as je, K as fe, Ot as me, Q as Oe, R as De, Tt as Ie, V as Le, bt as Re, et as Pe, gt as Fe, it as ze, kt as Ke, mt as Ge, n as $e, nt as qe, r as Be, rt as We, s as He, t as pe, tt as Ue, vt as Ze, wt as Xe, z as Qe } from "./MotionConfigContext.js";
import { t as G } from "./use-reduced-motion2.js";
var Je = (e, t, n) => {
  const r = t - e;
  return ((n - e) % r + r) % r + e;
};
// @__NO_SIDE_EFFECTS__
function de(e, t) {
  return Ge(e) ? e[Je(0, e.length, t)] : e;
}
var Ye = class {
  constructor(e) {
    this.stop = () => this.runAll("stop"), this.animations = e.filter(Boolean);
  }
  get finished() {
    return Promise.all(this.animations.map((e) => e.finished));
  }
  getAll(e) {
    return this.animations[0][e];
  }
  setAll(e, t) {
    for (let n = 0; n < this.animations.length; n++) this.animations[n][e] = t;
  }
  attachTimeline(e) {
    const t = this.animations.map((n) => n.attachTimeline(e));
    return () => {
      t.forEach((n, r) => {
        n && n(), this.animations[r].stop();
      });
    };
  }
  get time() {
    return this.getAll("time");
  }
  set time(e) {
    this.setAll("time", e);
  }
  get speed() {
    return this.getAll("speed");
  }
  set speed(e) {
    this.setAll("speed", e);
  }
  get state() {
    return this.getAll("state");
  }
  get startTime() {
    return this.getAll("startTime");
  }
  get duration() {
    return oe(this.animations, "duration");
  }
  get iterationDuration() {
    return oe(this.animations, "iterationDuration");
  }
  runAll(e) {
    this.animations.forEach((t) => t[e]());
  }
  play() {
    this.runAll("play");
  }
  pause() {
    this.runAll("pause");
  }
  cancel() {
    this.runAll("cancel");
  }
  complete() {
    this.runAll("complete");
  }
};
function oe(e, t) {
  let n = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r][t];
    i !== null && i > n && (n = i);
  }
  return n;
}
var et = class extends Ye {
  then(e, t) {
    return this.finished.finally(e).then(() => {
    });
  }
};
function tt(e, t) {
  return e in t;
}
var nt = class extends Ve {
  constructor() {
    super(...arguments), this.type = "object";
  }
  readValueFromInstance(e, t) {
    if (tt(t, e)) {
      const n = e[t];
      if (typeof n == "string" || typeof n == "number") return n;
    }
  }
  getBaseTargetFromProps() {
  }
  removeValueFromRenderState(e, t) {
    delete t.output[e];
  }
  measureInstanceViewportBox() {
    return je();
  }
  build(e, t) {
    Object.assign(e.output, t);
  }
  renderInstance(e, { output: t }) {
    Object.assign(e, t);
  }
  sortInstanceNodePosition() {
    return 0;
  }
}, p = /* @__PURE__ */ Ce(Se(), 1);
function it(e) {
  return (0, p.useEffect)(() => () => e(), []);
}
function rt() {
  const e = G(), { reducedMotion: t } = (0, p.useContext)(pe);
  return t === "never" ? !1 : t === "always" ? !0 : e;
}
function W(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function he(e, t, n, r) {
  return e == null ? [] : typeof e == "string" && W(t) ? Le(e, n, r) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((i) => i != null) : [e];
}
function st(e, t, n) {
  return e * (t + 1) + n * t;
}
function le(e, t, n, r) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : r.get(t) ?? e;
}
function at(e, t, n) {
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    i.at > t && i.at < n && (me(e, i), r--);
  }
}
function ot(e, t, n, r, i, a) {
  at(e, i, a);
  for (let s = 0; s < t.length; s++) e.push({
    value: t[s],
    at: ze(i, a, r[s]),
    easing: /* @__PURE__ */ de(n, s)
  });
}
function lt(e, t, n = 0) {
  const r = t + 1 + t * n;
  for (let i = 0; i < e.length; i++) e[i] = e[i] / r;
}
function ut(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
var ct = "easeInOut", B = 20;
function ft(e, { defaultTransition: t = {}, ...n } = {}, r, i) {
  const a = t.duration || 0.3, s = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), c = {}, u = /* @__PURE__ */ new Map();
  let m = 0, o = 0, v = 0;
  for (let A = 0; A < e.length; A++) {
    const b = e[A];
    if (typeof b == "string") {
      u.set(b, o);
      continue;
    } else if (!Array.isArray(b)) {
      u.set(b.name, le(o, b.at, m, u));
      continue;
    }
    let [w, _, d = {}] = b;
    d.at !== void 0 && (o = le(o, d.at, m, u));
    let h = 0;
    const V = (x, k, S, N = 0, D = 0) => {
      const l = mt(x), { delay: I = 0, times: E = Pe(l), type: $ = t.type || "keyframes", repeat: T, repeatType: q, repeatDelay: H = 0, ...Ee } = k;
      let { ease: C = t.ease || "easeOut", duration: g } = k;
      const U = typeof I == "function" ? I(N, D) : I, Z = l.length, X = Ne($) ? $ : i?.[$ || "keyframes"];
      if (Z <= 2 && X) {
        let j = 100;
        if (Z === 2 && ht(l)) {
          const L = l[1] - l[0];
          j = Math.abs(L);
        }
        const O = {
          ...t,
          ...Ee
        };
        g !== void 0 && (O.duration = Ze(g));
        const F = We(O, j, X);
        C = F.ease, g = F.duration;
      }
      g ?? (g = a);
      const Q = o + U;
      E.length === 1 && E[0] === 0 && (E[1] = 1);
      const J = E.length - l.length;
      if (J > 0 && Ue(E, J), l.length === 1 && l.unshift(null), T && Ie(T < B, `Sequence segments can't repeat ${T} times — ignoring repeat option. Use a value below ${B} or apply repeat at the sequence level instead.`), T && T < B) {
        const j = g > 0 ? H / g : 0;
        g = st(g, T, H);
        const O = [...l], F = [...E];
        C = Array.isArray(C) ? [...C] : [C];
        const L = [...C], ee = q === "reverse" || q === "mirror";
        let te = O, ne = L;
        ee && (te = [...O].reverse(), q === "reverse" && (ne = [...L].reverse().map((M) => typeof M == "function" ? Fe(M) : M)));
        for (let M = 0; M < T; M++) {
          const ie = ee && M % 2 === 0, re = ie ? te : O, xe = ie ? ne : L, se = (M + 1) * (1 + j);
          j > 0 && (l.push(l[l.length - 1]), E.push(se), C.push("linear")), l.push(...re);
          for (let R = 0; R < re.length; R++)
            E.push(F[R] + se), C.push(R === 0 ? "linear" : /* @__PURE__ */ de(xe, R - 1));
        }
        lt(E, T, j);
      }
      const Y = Q + g;
      ot(S, l, C, E, Q, Y), h = Math.max(U + g, h), v = Math.max(Y, v);
    };
    if (fe(w)) {
      const x = ue(w, f);
      V(_, d, ce("default", x));
    } else {
      const x = he(w, _, r, c), k = x.length;
      for (let S = 0; S < k; S++) {
        _ = _, d = d;
        const N = x[S], D = ue(N, f);
        for (const l in _) V(_[l], pt(d, l), ce(l, D), S, k);
      }
    }
    m = o, o += h;
  }
  return f.forEach((A, b) => {
    for (const w in A) {
      const _ = A[w];
      _.sort(ut);
      const d = [], h = [], V = [];
      for (let N = 0; N < _.length; N++) {
        const { at: D, value: l, easing: I } = _[N];
        d.push(l), h.push(Re(0, v, D)), V.push(I || "easeOut");
      }
      h[0] !== 0 && (h.unshift(0), d.unshift(d[0]), V.unshift(ct)), h[h.length - 1] !== 1 && (h.push(1), d.push(null)), s.has(b) || s.set(b, {
        keyframes: {},
        transition: {}
      });
      const x = s.get(b);
      x.keyframes[w] = d;
      const { type: k, ...S } = t;
      x.transition[w] = {
        ...S,
        duration: v,
        ease: V,
        times: h,
        ...n
      };
    }
  }), s;
}
function ue(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function ce(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function mt(e) {
  return Array.isArray(e) ? e : [e];
}
function pt(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
var dt = (e) => typeof e == "number", ht = (e) => e.every(dt);
function gt(e) {
  const t = {
    presenceContext: null,
    props: {},
    visualState: {
      renderState: {
        transform: {},
        transformOrigin: {},
        style: {},
        vars: {},
        attrs: {}
      },
      latestValues: {}
    }
  }, n = Qe(e) && !De(e) ? new Be(t) : new He(t);
  n.mount(e), K.set(e, n);
}
function yt(e) {
  const t = new nt({
    presenceContext: null,
    props: {},
    visualState: {
      renderState: { output: {} },
      latestValues: {}
    }
  });
  t.mount(e), K.set(e, t);
}
function vt(e, t) {
  return fe(e) || typeof e == "number" || typeof e == "string" && !W(t);
}
function ge(e, t, n, r) {
  const i = [];
  if (vt(e, t)) i.push($e(e, W(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null) return i;
    const a = he(e, t, r), s = a.length;
    Xe(!!s, "No valid elements provided.", "no-valid-elements");
    for (let f = 0; f < s; f++) {
      const c = a[f], u = c instanceof Element ? gt : yt;
      K.has(c) || u(c);
      const m = K.get(c), o = { ...n };
      "delay" in o && typeof o.delay == "function" && (o.delay = o.delay(f, s)), i.push(...ke(m, {
        ...t,
        transition: o
      }, {}));
    }
  }
  return i;
}
function At(e, t, n) {
  const r = [];
  return ft(e.map((i) => {
    if (Array.isArray(i) && typeof i[0] == "function") {
      const a = i[0], s = Oe(0);
      return s.on("change", a), i.length === 1 ? [s, [0, 1]] : i.length === 2 ? [
        s,
        [0, 1],
        i[1]
      ] : [
        s,
        i[1],
        i[2]
      ];
    }
    return i;
  }), t, n, { spring: qe }).forEach(({ keyframes: i, transition: a }, s) => {
    r.push(...ge(s, i, a));
  }), r;
}
function bt(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function ye(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: r } = e;
  function i(a, s, f) {
    let c = [], u;
    const m = {};
    if (n !== void 0 && (m.reduceMotion = n), r !== void 0 && (m.skipAnimations = r), bt(a)) {
      const { onComplete: v, ...A } = s || {};
      typeof v == "function" && (u = v), c = At(a, {
        ...m,
        ...A
      }, t);
    } else {
      const { onComplete: v, ...A } = f || {};
      typeof v == "function" && (u = v), c = ge(a, s, {
        ...m,
        ...A
      }, t);
    }
    const o = new et(c);
    return u && o.finished.then(u), t && (t.animations.push(o), o.finished.then(() => {
      me(t.animations, o);
    })), o;
  }
  return i;
}
var kt = ye();
function _t() {
  const e = Ke(() => ({
    current: null,
    animations: []
  })), t = rt() ?? void 0, { skipAnimations: n } = (0, p.useContext)(pe), r = (0, p.useMemo)(() => ye({
    scope: e,
    reduceMotion: t,
    skipAnimations: n
  }), [
    e,
    t,
    n
  ]);
  return it(() => {
    e.animations.forEach((i) => i.stop()), e.animations.length = 0;
  }), [e, r];
}
var y = Me();
function ve({ className: e, animationDuration: t = 3e3, easing: n = "ease-in-out" }) {
  const r = G();
  return /* @__PURE__ */ (0, y.jsxs)("div", {
    "data-slot": "thinking-oval",
    "aria-hidden": "true",
    className: z("absolute top-0 bottom-0 pointer-events-none", e),
    style: r ? void 0 : {
      left: 0,
      right: "100%",
      animationName: "thinking-grow-empty",
      animationDuration: `${t}ms`,
      animationTimingFunction: n,
      animationIterationCount: "infinite",
      willChange: "left, right, transform"
    },
    children: [
      /* @__PURE__ */ (0, y.jsx)("div", {
        className: "absolute rounded-full bg-air-200 opacity-20",
        style: { inset: -40 }
      }),
      /* @__PURE__ */ (0, y.jsx)("div", {
        className: "absolute rounded-full bg-air-200 opacity-50",
        style: { inset: -20 }
      }),
      /* @__PURE__ */ (0, y.jsx)("div", {
        className: "absolute rounded-full bg-air-200 opacity-70",
        style: { inset: 0 }
      })
    ]
  });
}
ve.displayName = "AnimatedProgressOvals";
function Ae({ initialTime: e = 5, isActive: t = !0, onComplete: n, className: r }) {
  const [i, a] = p.useState(e), [s, f] = _t(), c = G(), u = p.useRef(!0);
  return p.useEffect(() => {
    a(e);
  }, [e]), p.useEffect(() => {
    if (!t) return;
    const m = setInterval(() => {
      a((o) => o <= 1 ? (n?.(), e) : o - 1);
    }, 1e3);
    return () => clearInterval(m);
  }, [
    t,
    e,
    n
  ]), p.useEffect(() => {
    if (u.current) {
      u.current = !1;
      return;
    }
    !c && s.current && f(s.current, {
      scale: [1.12, 1],
      y: [-2, 0]
    }, {
      duration: 0.3,
      ease: [
        0.25,
        1,
        0.5,
        1
      ]
    });
  }, [
    i,
    f,
    c,
    s
  ]), /* @__PURE__ */ (0, y.jsx)("div", {
    ref: s,
    role: "timer",
    "aria-label": `${i} seconds remaining`,
    className: z("flex items-center justify-center px-3 py-2 rounded-full bg-card/20 shrink-0", !c && "animate-[thinking-pop-in_0.3s_ease-out_0.3s_both]", r),
    children: /* @__PURE__ */ (0, y.jsxs)("span", {
      className: "text-sm text-foreground tabular-nums",
      children: [i, "s"]
    })
  });
}
Ae.displayName = "CountdownTimer";
function be({ loadingText: e = "Transferring to AI Agent: Meeting Manager", easing: t = "ease-in-out", showCountdown: n = !0, countdownTime: r = 5, animationDuration: i = 3e3, onAnimationComplete: a, className: s }) {
  const f = p.useRef(null), c = G();
  return p.useEffect(() => {
    if (!a) return;
    const u = f.current?.querySelector('[data-slot="thinking-oval"]');
    if (!u) return;
    const m = () => a();
    return u.addEventListener("animationiteration", m), () => u.removeEventListener("animationiteration", m);
  }, [a]), /* @__PURE__ */ (0, y.jsxs)("div", {
    "data-slot": "ai-thinking-loader",
    role: "status",
    "aria-live": "polite",
    "aria-busy": "true",
    "aria-label": e,
    className: z("relative flex items-center justify-center gap-2 min-h-[3.25rem] px-4 py-2 rounded-full border border-border bg-card/60", s),
    style: c ? void 0 : { animation: "thinking-fade-in 0.5s ease-out forwards, thinking-glow 4s ease-in-out 0.5s infinite" },
    children: [
      /* @__PURE__ */ (0, y.jsx)("div", {
        ref: f,
        className: "absolute inset-0 overflow-clip rounded-full",
        children: /* @__PURE__ */ (0, y.jsx)(ve, {
          easing: t,
          animationDuration: i
        })
      }),
      /* @__PURE__ */ (0, y.jsx)("span", {
        className: z("relative z-10 text-sm text-foreground whitespace-nowrap truncate font-medium", !c && "animate-[thinking-slide-in_0.35s_ease-out_0.15s_both]"),
        children: e
      }),
      n && /* @__PURE__ */ (0, y.jsx)(Ae, {
        initialTime: r,
        isActive: !0,
        className: "relative z-10"
      })
    ]
  });
}
be.displayName = "AIThinkingLoader";
var Et = Te();
function xt(e) {
  return { onAnimationComplete: (t) => {
    e.dispatchEvent(new CustomEvent("animation-complete", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function Ct(e) {
  const { _hostElement: t, ...n } = e, r = p.useMemo(() => t ? xt(t) : {}, [t]);
  return p.createElement(be, {
    ...n,
    ...r
  });
}
var P = {
  loadingText: "string",
  easing: "string",
  showCountdown: "boolean",
  countdownTime: "number",
  animationDuration: "number",
  className: "string"
}, _e = class extends HTMLElement {
  _root = null;
  _childrenContainer = null;
  _props = {};
  _initialized = !1;
  connectedCallback() {
    setTimeout(() => this._initialize(), 0);
  }
  _initialize() {
    if (this._initialized) return;
    this._initialized = !0;
    const e = [];
    for (const n of Array.from(this.childNodes))
      n.nodeType === Node.TEXT_NODE && !n.textContent?.trim() || e.push(n);
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((n) => this._childrenContainer.appendChild(n)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = (0, Et.createRoot)(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, n) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(P).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const n = P[e] || "string";
    this._props[e] = we(t, n), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), n = P[e] || "string";
    return ae(this.getAttribute(t), n);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [n, r] of Object.entries(P)) if (n in this._props) e[n] = this._props[n];
    else {
      const i = n.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[n] = ae(this.getAttribute(i), r);
    }
    const t = p.createElement(Ct, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(P)) Object.defineProperty(_e.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-thinking-loader") && customElements.define("hf-ai-thinking-loader", _e);
export {
  _e as AIThinkingLoaderWC,
  _e as default
};

//# sourceMappingURL=hf-ai-thinking-loader.js.map