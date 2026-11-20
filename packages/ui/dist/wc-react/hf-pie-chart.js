import { A as K, T as W, h as Z } from "./vendor/recharts.js";
import { t as U } from "./dist.js";
import { c as I, f as b, s as y } from "./_shared.js";
import { n as X, o as q, r as B, s as G, t as J } from "./chart.js";
import { t as Q } from "./use-reduced-motion.js";
import { a as Y, i as A, r as ee } from "./LineChart.js";
import { i as te, o as N } from "./chart-data.js";
import * as a from "react";
import v from "react";
import { createRoot as ie } from "react-dom/client";
import { jsx as n, jsxs as h } from "react/jsx-runtime";
var x = [...X, J], re = U("relative flex items-center max-w-full", {
  variants: { size: {
    xxs: "size-[120px]",
    xs: "size-[160px]",
    sm: "size-[200px]",
    md: "size-[240px]",
    lg: "size-[280px]"
  } },
  defaultVariants: { size: "md" }
});
function T({ data: e, series: s, legendPosition: t = "none", hole: p = "none", startAngle: d = 90, showTooltip: z = !0, paddingAngle: P = 2, size: R, className: L, "aria-label": w, ...O }) {
  const C = Q(), { highlightedSeries: M, setHighlightedSeries: j, getOpacity: k, dimTransition: S } = Y(C), _ = te(d, 90), V = N(P, 2), o = a.useMemo(() => e.map((i, r) => i.color || x[r % x.length]), [e]), $ = a.useMemo(() => {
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
  }, [p]), m = a.useMemo(() => {
    const i = {};
    return e.forEach((r, f) => {
      const g = A(r.id);
      i[g] = {
        label: r.label,
        color: o[f]
      };
    }), i;
  }, [e, o]), H = a.useMemo(() => s ?? e.map((i, r) => ({
    id: i.id,
    label: i.label,
    color: o[r]
  })), [
    o,
    e,
    s
  ]), l = a.useMemo(() => e.map((i, r) => ({
    name: A(i.id),
    displayName: i.label,
    value: N(i.value),
    fill: o[r]
  })), [e, o]), u = a.useMemo(() => l.reduce((i, r) => i + r.value, 0), [l]), F = a.useCallback((i, r) => {
    const f = l.find((D) => D.name === r)?.displayName || r, g = u === 0 ? "0.0" : (Number(i) / u * 100).toFixed(1);
    return /* @__PURE__ */ h("div", {
      className: "flex items-center gap-2",
      children: [
        /* @__PURE__ */ n("div", {
          className: "size-2 rounded-full",
          style: { backgroundColor: m[r]?.color }
        }),
        /* @__PURE__ */ n("span", { children: f }),
        /* @__PURE__ */ h("span", {
          className: "font-medium",
          children: [
            Number(i).toLocaleString(),
            " (",
            g,
            "%)"
          ]
        })
      ]
    });
  }, [
    m,
    l,
    u
  ]);
  return /* @__PURE__ */ h("div", {
    "data-slot": "pie-chart",
    className: b("flex", t === "right" ? "flex-row gap-4" : "flex-col gap-4"),
    role: "img",
    "aria-label": w || "Pie chart",
    ...O,
    children: [/* @__PURE__ */ n("div", {
      "data-slot": "pie-chart-plot",
      className: b(re({ size: R }), L),
      children: /* @__PURE__ */ n(B, {
        config: m,
        className: "w-full h-full",
        children: /* @__PURE__ */ h(Z, { children: [/* @__PURE__ */ n(W, {
          data: l,
          dataKey: "value",
          nameKey: "name",
          cx: "50%",
          cy: "50%",
          innerRadius: `${$}%`,
          outerRadius: "100%",
          startAngle: _,
          endAngle: _ - 360,
          paddingAngle: V,
          isAnimationActive: !C,
          children: l.map((i, r) => /* @__PURE__ */ n(K, {
            fill: o[r],
            opacity: k(e[r].id),
            style: S
          }, `cell-${i.name}`))
        }), z && /* @__PURE__ */ n(q, { content: /* @__PURE__ */ n(G, {
          hideLabel: !0,
          formatter: F
        }) })] })
      })
    }), t !== "none" && /* @__PURE__ */ n(ee, {
      series: H,
      position: "right",
      onSeriesHover: j,
      highlightedSeries: M
    })]
  });
}
T.displayName = "PieChart";
var c = {
  size: "string",
  data: "json",
  series: "json",
  legendPosition: "string",
  hole: "string",
  startAngle: "number",
  showTooltip: "boolean",
  paddingAngle: "number",
  "'aria-label'": "string"
}, E = class extends HTMLElement {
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
    this.appendChild(s), this._root = ie(s), this._render();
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
    this._props[e] = I(s, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const s = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = c[e] || "string";
    return y(this.getAttribute(s), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, p] of Object.entries(c)) if (t in this._props) e[t] = this._props[t];
    else {
      const d = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = y(this.getAttribute(d), p);
    }
    const s = v.createElement(T, {
      ...e,
      _hostElement: this
    }, v.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(s);
  }
};
for (const e of Object.keys(c)) Object.defineProperty(E.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(s) {
    this._setProp(e, s);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-pie-chart") && customElements.define("hf-pie-chart", E);
export {
  E as PieChartWC,
  E as default
};

//# sourceMappingURL=hf-pie-chart.js.map