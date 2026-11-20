import { c as Me, f as z, s as le } from "./_shared.js";
import { $ as Ne, C as Ve, F as K, H as ke, I as xe, K as pe, Ot as de, Q as Oe, R as De, Tt as Ie, V as Le, bt as Re, et as Pe, gt as je, it as Fe, kt as ze, mt as Ke, n as Ge, nt as $e, r as Be, rt as We, s as He, t as he, tt as Ue, vt as qe, wt as Ze, z as Xe } from "./MotionConfigContext.js";
import { t as G } from "./use-reduced-motion2.js";
import * as V from "react";
import H, { useContext as ge, useEffect as Qe, useMemo as Je } from "react";
import { createRoot as Ye } from "react-dom/client";
import { jsx as w, jsxs as U } from "react/jsx-runtime";
var et = (e, t, n) => {
  const r = t - e;
  return ((n - e) % r + r) % r + e;
};
// @__NO_SIDE_EFFECTS__
function ye(e, t) {
  return Ke(e) ? e[et(0, e.length, t)] : e;
}
var tt = class {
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
    return ue(this.animations, "duration");
  }
  get iterationDuration() {
    return ue(this.animations, "iterationDuration");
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
function ue(e, t) {
  let n = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r][t];
    i !== null && i > n && (n = i);
  }
  return n;
}
var nt = class extends tt {
  then(e, t) {
    return this.finished.finally(e).then(() => {
    });
  }
};
function it(e, t) {
  return e in t;
}
var rt = class extends Ve {
  constructor() {
    super(...arguments), this.type = "object";
  }
  readValueFromInstance(e, t) {
    if (it(t, e)) {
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
    return xe();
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
};
function st(e) {
  return Qe(() => () => e(), []);
}
function at() {
  const e = G(), { reducedMotion: t } = ge(he);
  return t === "never" ? !1 : t === "always" ? !0 : e;
}
function q(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function ve(e, t, n, r) {
  return e == null ? [] : typeof e == "string" && q(t) ? Le(e, n, r) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((i) => i != null) : [e];
}
function ot(e, t, n) {
  return e * (t + 1) + n * t;
}
function ce(e, t, n, r) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : r.get(t) ?? e;
}
function lt(e, t, n) {
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    i.at > t && i.at < n && (de(e, i), r--);
  }
}
function ut(e, t, n, r, i, a) {
  lt(e, i, a);
  for (let s = 0; s < t.length; s++) e.push({
    value: t[s],
    at: Fe(i, a, r[s]),
    easing: /* @__PURE__ */ ye(n, s)
  });
}
function ct(e, t, n = 0) {
  const r = t + 1 + t * n;
  for (let i = 0; i < e.length; i++) e[i] = e[i] / r;
}
function ft(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
var mt = "easeInOut", W = 20;
function pt(e, { defaultTransition: t = {}, ...n } = {}, r, i) {
  const a = t.duration || 0.3, s = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), c = {}, u = /* @__PURE__ */ new Map();
  let m = 0, o = 0, g = 0;
  for (let y = 0; y < e.length; y++) {
    const v = e[y];
    if (typeof v == "string") {
      u.set(v, o);
      continue;
    } else if (!Array.isArray(v)) {
      u.set(v.name, ce(o, v.at, m, u));
      continue;
    }
    let [M, A, p = {}] = v;
    p.at !== void 0 && (o = ce(o, p.at, m, u));
    let d = 0;
    const k = (E, x, C, N = 0, I = 0) => {
      const l = dt(E), { delay: L = 0, times: b = Pe(l), type: $ = t.type || "keyframes", repeat: T, repeatType: B, repeatDelay: Z = 0, ...Se } = x;
      let { ease: _ = t.ease || "easeOut", duration: h } = x;
      const X = typeof L == "function" ? L(N, I) : L, Q = l.length, J = Ne($) ? $ : i?.[$ || "keyframes"];
      if (Q <= 2 && J) {
        let O = 100;
        if (Q === 2 && yt(l)) {
          const R = l[1] - l[0];
          O = Math.abs(R);
        }
        const D = {
          ...t,
          ...Se
        };
        h !== void 0 && (D.duration = qe(h));
        const F = We(D, O, J);
        _ = F.ease, h = F.duration;
      }
      h ?? (h = a);
      const Y = o + X;
      b.length === 1 && b[0] === 0 && (b[1] = 1);
      const ee = b.length - l.length;
      if (ee > 0 && Ue(b, ee), l.length === 1 && l.unshift(null), T && Ie(T < W, `Sequence segments can't repeat ${T} times — ignoring repeat option. Use a value below ${W} or apply repeat at the sequence level instead.`), T && T < W) {
        const O = h > 0 ? Z / h : 0;
        h = ot(h, T, Z);
        const D = [...l], F = [...b];
        _ = Array.isArray(_) ? [..._] : [_];
        const R = [..._], ne = B === "reverse" || B === "mirror";
        let ie = D, re = R;
        ne && (ie = [...D].reverse(), B === "reverse" && (re = [...R].reverse().map((S) => typeof S == "function" ? je(S) : S)));
        for (let S = 0; S < T; S++) {
          const se = ne && S % 2 === 0, ae = se ? ie : D, we = se ? re : R, oe = (S + 1) * (1 + O);
          O > 0 && (l.push(l[l.length - 1]), b.push(oe), _.push("linear")), l.push(...ae);
          for (let P = 0; P < ae.length; P++)
            b.push(F[P] + oe), _.push(P === 0 ? "linear" : /* @__PURE__ */ ye(we, P - 1));
        }
        ct(b, T, O);
      }
      const te = Y + h;
      ut(C, l, _, b, Y, te), d = Math.max(X + h, d), g = Math.max(te, g);
    };
    if (pe(M)) {
      const E = fe(M, f);
      k(A, p, me("default", E));
    } else {
      const E = ve(M, A, r, c), x = E.length;
      for (let C = 0; C < x; C++) {
        A = A, p = p;
        const N = E[C], I = fe(N, f);
        for (const l in A) k(A[l], ht(p, l), me(l, I), C, x);
      }
    }
    m = o, o += d;
  }
  return f.forEach((y, v) => {
    for (const M in y) {
      const A = y[M];
      A.sort(ft);
      const p = [], d = [], k = [];
      for (let N = 0; N < A.length; N++) {
        const { at: I, value: l, easing: L } = A[N];
        p.push(l), d.push(Re(0, g, I)), k.push(L || "easeOut");
      }
      d[0] !== 0 && (d.unshift(0), p.unshift(p[0]), k.unshift(mt)), d[d.length - 1] !== 1 && (d.push(1), p.push(null)), s.has(v) || s.set(v, {
        keyframes: {},
        transition: {}
      });
      const E = s.get(v);
      E.keyframes[M] = p;
      const { type: x, ...C } = t;
      E.transition[M] = {
        ...C,
        duration: g,
        ease: k,
        times: d,
        ...n
      };
    }
  }), s;
}
function fe(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function me(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function dt(e) {
  return Array.isArray(e) ? e : [e];
}
function ht(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
var gt = (e) => typeof e == "number", yt = (e) => e.every(gt);
function vt(e) {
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
  }, n = Xe(e) && !De(e) ? new Be(t) : new He(t);
  n.mount(e), K.set(e, n);
}
function At(e) {
  const t = new rt({
    presenceContext: null,
    props: {},
    visualState: {
      renderState: { output: {} },
      latestValues: {}
    }
  });
  t.mount(e), K.set(e, t);
}
function bt(e, t) {
  return pe(e) || typeof e == "number" || typeof e == "string" && !q(t);
}
function Ae(e, t, n, r) {
  const i = [];
  if (bt(e, t)) i.push(Ge(e, q(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null) return i;
    const a = ve(e, t, r), s = a.length;
    Ze(!!s, "No valid elements provided.", "no-valid-elements");
    for (let f = 0; f < s; f++) {
      const c = a[f], u = c instanceof Element ? vt : At;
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
function Et(e, t, n) {
  const r = [];
  return pt(e.map((i) => {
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
  }), t, n, { spring: $e }).forEach(({ keyframes: i, transition: a }, s) => {
    r.push(...Ae(s, i, a));
  }), r;
}
function _t(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function be(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: r } = e;
  function i(a, s, f) {
    let c = [], u;
    const m = {};
    if (n !== void 0 && (m.reduceMotion = n), r !== void 0 && (m.skipAnimations = r), _t(a)) {
      const { onComplete: g, ...y } = s || {};
      typeof g == "function" && (u = g), c = Et(a, {
        ...m,
        ...y
      }, t);
    } else {
      const { onComplete: g, ...y } = f || {};
      typeof g == "function" && (u = g), c = Ae(a, s, {
        ...m,
        ...y
      }, t);
    }
    const o = new nt(c);
    return u && o.finished.then(u), t && (t.animations.push(o), o.finished.then(() => {
      de(t.animations, o);
    })), o;
  }
  return i;
}
var Ot = be();
function Ct() {
  const e = ze(() => ({
    current: null,
    animations: []
  })), t = at() ?? void 0, { skipAnimations: n } = ge(he), r = Je(() => be({
    scope: e,
    reduceMotion: t,
    skipAnimations: n
  }), [
    e,
    t,
    n
  ]);
  return st(() => {
    e.animations.forEach((i) => i.stop()), e.animations.length = 0;
  }), [e, r];
}
function Ee({ className: e, animationDuration: t = 3e3, easing: n = "ease-in-out" }) {
  const r = G();
  return /* @__PURE__ */ U("div", {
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
      /* @__PURE__ */ w("div", {
        className: "absolute rounded-full bg-air-200 opacity-20",
        style: { inset: -40 }
      }),
      /* @__PURE__ */ w("div", {
        className: "absolute rounded-full bg-air-200 opacity-50",
        style: { inset: -20 }
      }),
      /* @__PURE__ */ w("div", {
        className: "absolute rounded-full bg-air-200 opacity-70",
        style: { inset: 0 }
      })
    ]
  });
}
Ee.displayName = "AnimatedProgressOvals";
function _e({ initialTime: e = 5, isActive: t = !0, onComplete: n, className: r }) {
  const [i, a] = V.useState(e), [s, f] = Ct(), c = G(), u = V.useRef(!0);
  return V.useEffect(() => {
    a(e);
  }, [e]), V.useEffect(() => {
    if (!t) return;
    const m = setInterval(() => {
      a((o) => o <= 1 ? (n?.(), e) : o - 1);
    }, 1e3);
    return () => clearInterval(m);
  }, [
    t,
    e,
    n
  ]), V.useEffect(() => {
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
  ]), /* @__PURE__ */ w("div", {
    ref: s,
    role: "timer",
    "aria-label": `${i} seconds remaining`,
    className: z("flex items-center justify-center px-3 py-2 rounded-full bg-card/20 shrink-0", !c && "animate-[thinking-pop-in_0.3s_ease-out_0.3s_both]", r),
    children: /* @__PURE__ */ U("span", {
      className: "text-sm text-foreground tabular-nums",
      children: [i, "s"]
    })
  });
}
_e.displayName = "CountdownTimer";
function Ce({ loadingText: e = "Transferring to AI Agent: Meeting Manager", easing: t = "ease-in-out", showCountdown: n = !0, countdownTime: r = 5, animationDuration: i = 3e3, onAnimationComplete: a, className: s }) {
  const f = V.useRef(null), c = G();
  return V.useEffect(() => {
    if (!a) return;
    const u = f.current?.querySelector('[data-slot="thinking-oval"]');
    if (!u) return;
    const m = () => a();
    return u.addEventListener("animationiteration", m), () => u.removeEventListener("animationiteration", m);
  }, [a]), /* @__PURE__ */ U("div", {
    "data-slot": "ai-thinking-loader",
    role: "status",
    "aria-live": "polite",
    "aria-busy": "true",
    "aria-label": e,
    className: z("relative flex items-center justify-center gap-2 min-h-[3.25rem] px-4 py-2 rounded-full border border-border bg-card/60", s),
    style: c ? void 0 : { animation: "thinking-fade-in 0.5s ease-out forwards, thinking-glow 4s ease-in-out 0.5s infinite" },
    children: [
      /* @__PURE__ */ w("div", {
        ref: f,
        className: "absolute inset-0 overflow-clip rounded-full",
        children: /* @__PURE__ */ w(Ee, {
          easing: t,
          animationDuration: i
        })
      }),
      /* @__PURE__ */ w("span", {
        className: z("relative z-10 text-sm text-foreground whitespace-nowrap truncate font-medium", !c && "animate-[thinking-slide-in_0.35s_ease-out_0.15s_both]"),
        children: e
      }),
      n && /* @__PURE__ */ w(_e, {
        initialTime: r,
        isActive: !0,
        className: "relative z-10"
      })
    ]
  });
}
Ce.displayName = "AIThinkingLoader";
function Tt(e) {
  return { onAnimationComplete: (t) => {
    e.dispatchEvent(new CustomEvent("animation-complete", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function St(e) {
  const { _hostElement: t, ...n } = e, r = H.useMemo(() => t ? Tt(t) : {}, [t]);
  return H.createElement(Ce, {
    ...n,
    ...r
  });
}
var j = {
  loadingText: "string",
  easing: "string",
  showCountdown: "boolean",
  countdownTime: "number",
  animationDuration: "number",
  className: "string"
}, Te = class extends HTMLElement {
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
    this.appendChild(t), this._root = Ye(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, n) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(j).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const n = j[e] || "string";
    this._props[e] = Me(t, n), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), n = j[e] || "string";
    return le(this.getAttribute(t), n);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [n, r] of Object.entries(j)) if (n in this._props) e[n] = this._props[n];
    else {
      const i = n.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[n] = le(this.getAttribute(i), r);
    }
    const t = H.createElement(St, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(j)) Object.defineProperty(Te.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-thinking-loader") && customElements.define("hf-ai-thinking-loader", Te);
export {
  Te as AIThinkingLoaderWC,
  Te as default
};

//# sourceMappingURL=hf-ai-thinking-loader.js.map