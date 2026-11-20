import { a as F } from "./rolldown-runtime.js";
import { i as q, n as D, t as K } from "./vendor/react.js";
import { A as W, T as Z, h as U } from "./vendor/recharts.js";
import { t as I } from "./dist.js";
import { n as C } from "./utils.js";
import { c as X, s as x } from "./_shared.js";
import { n as B, o as G, r as J, s as Q, t as Y } from "./chart.js";
import { t as ee } from "./use-reduced-motion.js";
import { a as te, i as b, r as re } from "./LineChart.js";
import { i as ie, o as y } from "./chart-data.js";
var o = /* @__PURE__ */ F(q(), 1), n = K(), v = [...B, Y], se = I("relative flex items-center max-w-full", {
  variants: { size: {
    xxs: "size-[120px]",
    xs: "size-[160px]",
    sm: "size-[200px]",
    md: "size-[240px]",
    lg: "size-[280px]"
  } },
  defaultVariants: { size: "md" }
});
function A({ data: e, series: s, legendPosition: t = "none", hole: p = "none", startAngle: h = 90, showTooltip: j = !0, paddingAngle: T = 2, size: E, className: z, "aria-label": P, ...L }) {
  const g = ee(), { highlightedSeries: R, setHighlightedSeries: w, getOpacity: M, dimTransition: O } = te(g), _ = ie(h, 90), S = y(T, 2), a = o.useMemo(() => e.map((r, i) => r.color || v[i % v.length]), [e]), k = o.useMemo(() => {
    switch (p) {
      case "25%":
        return 25;
      case "50%":
        return 50;
      case "75%":
        return 75;
      default:
        return 0;
    }
  }, [p]), d = o.useMemo(() => {
    const r = {};
    return e.forEach((i, u) => {
      const f = b(i.id);
      r[f] = {
        label: i.label,
        color: a[u]
      };
    }), r;
  }, [e, a]), V = o.useMemo(() => s ?? e.map((r, i) => ({
    id: r.id,
    label: r.label,
    color: a[i]
  })), [
    a,
    e,
    s
  ]), l = o.useMemo(() => e.map((r, i) => ({
    name: b(r.id),
    displayName: r.label,
    value: y(r.value),
    fill: a[i]
  })), [e, a]), m = o.useMemo(() => l.reduce((r, i) => r + i.value, 0), [l]), H = o.useCallback((r, i) => {
    const u = l.find(($) => $.name === i)?.displayName || i, f = m === 0 ? "0.0" : (Number(r) / m * 100).toFixed(1);
    return /* @__PURE__ */ (0, n.jsxs)("div", {
      className: "flex items-center gap-2",
      children: [
        /* @__PURE__ */ (0, n.jsx)("div", {
          className: "size-2 rounded-full",
          style: { backgroundColor: d[i]?.color }
        }),
        /* @__PURE__ */ (0, n.jsx)("span", { children: u }),
        /* @__PURE__ */ (0, n.jsxs)("span", {
          className: "font-medium",
          children: [
            Number(r).toLocaleString(),
            " (",
            f,
            "%)"
          ]
        })
      ]
    });
  }, [
    d,
    l,
    m
  ]);
  return /* @__PURE__ */ (0, n.jsxs)("div", {
    "data-slot": "pie-chart",
    className: C("flex", t === "right" ? "flex-row gap-4" : "flex-col gap-4"),
    role: "img",
    "aria-label": P || "Pie chart",
    ...L,
    children: [/* @__PURE__ */ (0, n.jsx)("div", {
      "data-slot": "pie-chart-plot",
      className: C(se({ size: E }), z),
      children: /* @__PURE__ */ (0, n.jsx)(J, {
        config: d,
        className: "w-full h-full",
        children: /* @__PURE__ */ (0, n.jsxs)(U, { children: [/* @__PURE__ */ (0, n.jsx)(Z, {
          data: l,
          dataKey: "value",
          nameKey: "name",
          cx: "50%",
          cy: "50%",
          innerRadius: `${k}%`,
          outerRadius: "100%",
          startAngle: _,
          endAngle: _ - 360,
          paddingAngle: S,
          isAnimationActive: !g,
          children: l.map((r, i) => /* @__PURE__ */ (0, n.jsx)(W, {
            fill: a[i],
            opacity: M(e[i].id),
            style: O
          }, `cell-${r.name}`))
        }), j && /* @__PURE__ */ (0, n.jsx)(G, { content: /* @__PURE__ */ (0, n.jsx)(Q, {
          hideLabel: !0,
          formatter: H
        }) })] })
      })
    }), t !== "none" && /* @__PURE__ */ (0, n.jsx)(re, {
      series: V,
      position: "right",
      onSeriesHover: w,
      highlightedSeries: R
    })]
  });
}
A.displayName = "PieChart";
var ne = D(), c = {
  size: "string",
  data: "json",
  series: "json",
  legendPosition: "string",
  hole: "string",
  startAngle: "number",
  showTooltip: "boolean",
  paddingAngle: "number",
  "'aria-label'": "string"
}, N = class extends HTMLElement {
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
    for (const t of Array.from(this.childNodes))
      t.nodeType === Node.TEXT_NODE && !t.textContent?.trim() || e.push(t);
    const s = document.createElement("div");
    for (s.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((t) => this._childrenContainer.appendChild(t)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(s), this._root = (0, ne.createRoot)(s), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, s, t) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(c).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, s) {
    const t = c[e] || "string";
    this._props[e] = X(s, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const s = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = c[e] || "string";
    return x(this.getAttribute(s), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, p] of Object.entries(c)) if (t in this._props) e[t] = this._props[t];
    else {
      const h = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = x(this.getAttribute(h), p);
    }
    const s = o.createElement(A, {
      ...e,
      _hostElement: this
    }, o.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(s);
  }
};
for (const e of Object.keys(c)) Object.defineProperty(N.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(s) {
    this._setProp(e, s);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-pie-chart") && customElements.define("hf-pie-chart", N);
export {
  N as PieChartWC,
  N as default
};

//# sourceMappingURL=hf-pie-chart.js.map