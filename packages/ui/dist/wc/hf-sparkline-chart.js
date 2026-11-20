import { a as w } from "./rolldown-runtime.js";
import { i as S, n as R, t as W } from "./vendor/react.js";
import { n as z } from "./utils.js";
import { c as F, s as E } from "./_shared.js";
import { n as N } from "./chart.js";
var p = /* @__PURE__ */ w(S(), 1), l = W(), H = [
  "primary",
  "success",
  "warning",
  "destructive",
  "info"
];
function Z(t, e) {
  const r = typeof t == "number" ? t : t.value;
  return Number.isFinite(r) ? {
    index: e,
    value: r
  } : null;
}
function v(t, e) {
  return Number.isFinite(t) && t > 0 ? t : e;
}
function q(t, e, r) {
  if (!t.length) return [];
  const i = 2, n = Math.max(0, e - i * 2), s = Math.max(0, r - i * 2), o = t.map((u) => u.value), a = Math.min(...o), h = Math.max(...o) - a, g = Math.max(1, t.length - 1);
  return t.map((u, y) => ({
    x: t.length === 1 ? i + n / 2 : i + y / g * n,
    y: i + (1 - (h === 0 ? 0.5 : (u.value - a) / h)) * s
  }));
}
function c({ x: t, y: e }) {
  return `${Number(t.toFixed(2))} ${Number(e.toFixed(2))}`;
}
function D(t, e) {
  if (!t.length) return "";
  if (t.length === 1) return `M ${c(t[0])}`;
  if (e === "linear") return t.map((s, o) => `${o === 0 ? "M" : "L"} ${c(s)}`).join(" ");
  const [r, ...i] = t;
  let n = `M ${c(r)}`;
  for (let s = 0; s < i.length; s++) {
    const o = t[s], a = i[s], h = (o.x + a.x) / 2;
    n += ` Q ${c({
      x: h,
      y: o.y
    })} ${c({
      x: h,
      y: (o.y + a.y) / 2
    })}`, n += ` T ${c(a)}`;
  }
  return n;
}
function I(t, e, r) {
  if (!t || e.length === 0) return "";
  const i = 2, n = Math.max(i, r - i), s = e[0], o = e[e.length - 1];
  return `${t} L ${c({
    x: o.x,
    y: n
  })} L ${c({
    x: s.x,
    y: n
  })} Z`;
}
function P({ data: t, color: e = "primary", width: r = 100, height: i = 32, strokeWidth: n = 2, curveType: s = "smooth", showArea: o = !1, decorative: a = !0, className: h, title: g, style: u, "aria-label": y, ...L }) {
  const $ = `sparkline-${p.useId().replace(/:/g, "")}`, m = v(r, 100), d = v(i, 32), T = v(n, 2), b = p.useMemo(() => t.map((k, O) => Z(k, O)).filter((k) => k !== null), [t]), _ = p.useMemo(() => q(b, m, d), [
    b,
    m,
    d
  ]), C = N[H.indexOf(e)] ?? N[0], x = p.useMemo(() => D(_, s), [_, s]), j = p.useMemo(() => I(x, _, d), [
    x,
    _,
    d
  ]), A = a ? { "aria-hidden": !0 } : {
    role: "img",
    "aria-label": y ?? g ?? "Sparkline chart"
  };
  return /* @__PURE__ */ (0, l.jsx)("div", {
    ...L,
    "data-slot": "sparkline-chart",
    className: z("inline-block", h),
    style: {
      width: m,
      height: d,
      ...u
    },
    title: g,
    ...A,
    children: /* @__PURE__ */ (0, l.jsxs)("svg", {
      "data-testid": "sparkline-svg",
      "data-chart-data": JSON.stringify(b),
      width: m,
      height: d,
      viewBox: `0 0 ${m} ${d}`,
      fill: "none",
      "aria-hidden": "true",
      children: [
        o && /* @__PURE__ */ (0, l.jsx)("defs", { children: /* @__PURE__ */ (0, l.jsxs)("linearGradient", {
          id: $,
          x1: "0",
          y1: "0",
          x2: "0",
          y2: "1",
          children: [/* @__PURE__ */ (0, l.jsx)("stop", {
            offset: "0%",
            stopColor: C,
            stopOpacity: 0.2
          }), /* @__PURE__ */ (0, l.jsx)("stop", {
            offset: "100%",
            stopColor: C,
            stopOpacity: 0
          })]
        }) }),
        o && j && /* @__PURE__ */ (0, l.jsx)("path", {
          "data-testid": "sparkline-area",
          d: j,
          fill: `url(#${$})`
        }),
        x && /* @__PURE__ */ (0, l.jsx)("path", {
          "data-testid": "sparkline-line",
          d: x,
          fill: "none",
          strokeLinecap: "round",
          strokeLinejoin: "round",
          vectorEffect: "non-scaling-stroke",
          stroke: C,
          strokeWidth: T
        })
      ]
    })
  });
}
P.displayName = "SparklineChart";
var V = R(), f = {
  data: "json",
  color: "string",
  width: "number",
  height: "number",
  strokeWidth: "number",
  curveType: "string",
  showArea: "boolean",
  decorative: "boolean",
  className: "string"
}, M = class extends HTMLElement {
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
    const t = [];
    for (const r of Array.from(this.childNodes))
      r.nodeType === Node.TEXT_NODE && !r.textContent?.trim() || t.push(r);
    const e = document.createElement("div");
    for (e.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", t.forEach((r) => this._childrenContainer.appendChild(r)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(e), this._root = (0, V.createRoot)(e), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, e, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(f).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, e) {
    const r = f[t] || "string";
    this._props[t] = F(e, r), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const e = t.replace(/([A-Z])/g, "-$1").toLowerCase(), r = f[t] || "string";
    return E(this.getAttribute(e), r);
  }
  _render() {
    if (!this._root) return;
    const t = {};
    for (const [r, i] of Object.entries(f)) if (r in this._props) t[r] = this._props[r];
    else {
      const n = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[r] = E(this.getAttribute(n), i);
    }
    const e = p.createElement(P, {
      ...t,
      _hostElement: this
    });
    this._root.render(e);
  }
};
for (const t of Object.keys(f)) Object.defineProperty(M.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(e) {
    this._setProp(t, e);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-sparkline-chart") && customElements.define("hf-sparkline-chart", M);
export {
  M as SparklineChartWC,
  M as default
};

//# sourceMappingURL=hf-sparkline-chart.js.map