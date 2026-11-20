import { c as S, f as R, s as E } from "./_shared.js";
import { n as P } from "./chart.js";
import * as f from "react";
import W from "react";
import { createRoot as z } from "react-dom/client";
import { jsx as d, jsxs as M } from "react/jsx-runtime";
var F = [
  "primary",
  "success",
  "warning",
  "destructive",
  "info"
];
function H(t, e) {
  const r = typeof t == "number" ? t : t.value;
  return Number.isFinite(r) ? {
    index: e,
    value: r
  } : null;
}
function v(t, e) {
  return Number.isFinite(t) && t > 0 ? t : e;
}
function Z(t, e, r) {
  if (!t.length) return [];
  const n = 2, i = Math.max(0, e - n * 2), o = Math.max(0, r - n * 2), s = t.map((p) => p.value), a = Math.min(...s), c = Math.max(...s) - a, g = Math.max(1, t.length - 1);
  return t.map((p, b) => ({
    x: t.length === 1 ? n + i / 2 : n + b / g * i,
    y: n + (1 - (c === 0 ? 0.5 : (p.value - a) / c)) * o
  }));
}
function l({ x: t, y: e }) {
  return `${Number(t.toFixed(2))} ${Number(e.toFixed(2))}`;
}
function D(t, e) {
  if (!t.length) return "";
  if (t.length === 1) return `M ${l(t[0])}`;
  if (e === "linear") return t.map((o, s) => `${s === 0 ? "M" : "L"} ${l(o)}`).join(" ");
  const [r, ...n] = t;
  let i = `M ${l(r)}`;
  for (let o = 0; o < n.length; o++) {
    const s = t[o], a = n[o], c = (s.x + a.x) / 2;
    i += ` Q ${l({
      x: c,
      y: s.y
    })} ${l({
      x: c,
      y: (s.y + a.y) / 2
    })}`, i += ` T ${l(a)}`;
  }
  return i;
}
function I(t, e, r) {
  if (!t || e.length === 0) return "";
  const n = 2, i = Math.max(n, r - n), o = e[0], s = e[e.length - 1];
  return `${t} L ${l({
    x: s.x,
    y: i
  })} L ${l({
    x: o.x,
    y: i
  })} Z`;
}
function L({ data: t, color: e = "primary", width: r = 100, height: n = 32, strokeWidth: i = 2, curveType: o = "smooth", showArea: s = !1, decorative: a = !0, className: c, title: g, style: p, "aria-label": b, ...A }) {
  const $ = `sparkline-${f.useId().replace(/:/g, "")}`, u = v(r, 100), h = v(n, 32), O = v(i, 2), C = f.useMemo(() => t.map((k, j) => H(k, j)).filter((k) => k !== null), [t]), _ = f.useMemo(() => Z(C, u, h), [
    C,
    u,
    h
  ]), x = P[F.indexOf(e)] ?? P[0], y = f.useMemo(() => D(_, o), [_, o]), N = f.useMemo(() => I(y, _, h), [
    y,
    _,
    h
  ]), w = a ? { "aria-hidden": !0 } : {
    role: "img",
    "aria-label": b ?? g ?? "Sparkline chart"
  };
  return /* @__PURE__ */ d("div", {
    ...A,
    "data-slot": "sparkline-chart",
    className: R("inline-block", c),
    style: {
      width: u,
      height: h,
      ...p
    },
    title: g,
    ...w,
    children: /* @__PURE__ */ M("svg", {
      "data-testid": "sparkline-svg",
      "data-chart-data": JSON.stringify(C),
      width: u,
      height: h,
      viewBox: `0 0 ${u} ${h}`,
      fill: "none",
      "aria-hidden": "true",
      children: [
        s && /* @__PURE__ */ d("defs", { children: /* @__PURE__ */ M("linearGradient", {
          id: $,
          x1: "0",
          y1: "0",
          x2: "0",
          y2: "1",
          children: [/* @__PURE__ */ d("stop", {
            offset: "0%",
            stopColor: x,
            stopOpacity: 0.2
          }), /* @__PURE__ */ d("stop", {
            offset: "100%",
            stopColor: x,
            stopOpacity: 0
          })]
        }) }),
        s && N && /* @__PURE__ */ d("path", {
          "data-testid": "sparkline-area",
          d: N,
          fill: `url(#${$})`
        }),
        y && /* @__PURE__ */ d("path", {
          "data-testid": "sparkline-line",
          d: y,
          fill: "none",
          strokeLinecap: "round",
          strokeLinejoin: "round",
          vectorEffect: "non-scaling-stroke",
          stroke: x,
          strokeWidth: O
        })
      ]
    })
  });
}
L.displayName = "SparklineChart";
var m = {
  data: "json",
  color: "string",
  width: "number",
  height: "number",
  strokeWidth: "number",
  curveType: "string",
  showArea: "boolean",
  decorative: "boolean",
  className: "string"
}, T = class extends HTMLElement {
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
    this.appendChild(e), this._root = z(e), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, e, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(m).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, e) {
    const r = m[t] || "string";
    this._props[t] = S(e, r), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const e = t.replace(/([A-Z])/g, "-$1").toLowerCase(), r = m[t] || "string";
    return E(this.getAttribute(e), r);
  }
  _render() {
    if (!this._root) return;
    const t = {};
    for (const [r, n] of Object.entries(m)) if (r in this._props) t[r] = this._props[r];
    else {
      const i = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[r] = E(this.getAttribute(i), n);
    }
    const e = W.createElement(L, {
      ...t,
      _hostElement: this
    });
    this._root.render(e);
  }
};
for (const t of Object.keys(m)) Object.defineProperty(T.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(e) {
    this._setProp(t, e);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-sparkline-chart") && customElements.define("hf-sparkline-chart", T);
export {
  T as SparklineChartWC,
  T as default
};

//# sourceMappingURL=hf-sparkline-chart.js.map