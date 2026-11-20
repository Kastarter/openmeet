import { C as V, b as R, g as W, v as D, y as H } from "./vendor/recharts.js";
import { t as O } from "./dist.js";
import { c as $, f as G, s as f } from "./_shared.js";
import { a as P, i as Z, o as F, r as K, s as S } from "./chart.js";
import { t as X } from "./use-reduced-motion.js";
import { i as Y, r as C } from "./LineChart.js";
import { i as q, n as I, o as g, s as J } from "./chart-data.js";
import * as l from "react";
import b from "react";
import { createRoot as Q } from "react-dom/client";
import { jsx as r, jsxs as p } from "react/jsx-runtime";
var U = O("relative w-full", {
  variants: { size: {
    sm: "h-40",
    default: "h-60",
    lg: "h-80",
    xl: "h-96"
  } },
  defaultVariants: { size: "default" }
});
function _({ data: t, series: a, showXAxis: e = !0, showYAxis: c = !0, xAxisLabel: o, legendPosition: h = "none", xAxisTicks: y, xAxisFormat: x = (d) => d.toLocaleString(), barRadius: z = 4, barGap: N = 0.2, barColor: m = "var(--chart-1)", showTooltip: A = !0, size: k, className: E, "aria-label": T, ...j }) {
  const d = X(), n = l.useMemo(() => t.map((i) => ({
    id: Y(i.id),
    label: i.label,
    value: q(i.value)
  })), [t]), L = l.useMemo(() => ({ value: {
    label: a?.[0]?.label || "Value",
    color: a?.[0]?.color || m
  } }), [a, m]), w = l.useMemo(() => J(n.map((i) => i.value)), [n]), B = l.useMemo(() => I({
    labels: n.map((i) => i.label),
    minWidth: 60,
    maxWidth: 192
  }), [n]), u = g(z, 4), M = g(N, 0.2);
  return /* @__PURE__ */ r("div", {
    "data-slot": "horizontal-bar-chart",
    className: G(U({ size: k }), E),
    role: "img",
    "aria-label": T || "Horizontal bar chart",
    ...j,
    children: /* @__PURE__ */ p("div", {
      className: "flex h-full flex-col",
      children: [
        h === "top" && a && /* @__PURE__ */ r("div", {
          className: "flex justify-end pb-2",
          children: /* @__PURE__ */ r(C, {
            series: a,
            position: "top"
          })
        }),
        /* @__PURE__ */ p("div", {
          className: "flex-1 flex",
          children: [/* @__PURE__ */ r(K, {
            config: L,
            className: "flex-1 min-h-0 aspect-auto",
            children: /* @__PURE__ */ p(W, {
              data: n,
              layout: "vertical",
              barCategoryGap: `${M * 100}%`,
              margin: {
                top: 8,
                right: 8,
                bottom: o ? 20 : 0,
                left: 0
              },
              children: [
                /* @__PURE__ */ r(V, {
                  strokeDasharray: "0",
                  horizontal: !1,
                  className: "stroke-border"
                }),
                c && /* @__PURE__ */ r(D, {
                  dataKey: "label",
                  type: "category",
                  tickLine: !1,
                  axisLine: !1,
                  tickMargin: 8,
                  tick: {
                    fill: "var(--muted-foreground)",
                    fontSize: 12
                  },
                  width: B
                }),
                e && /* @__PURE__ */ r(H, {
                  type: "number",
                  tickLine: !1,
                  axisLine: !1,
                  tickMargin: 8,
                  tick: {
                    fill: "var(--muted-foreground)",
                    fontSize: 12
                  },
                  tickFormatter: x,
                  ticks: y,
                  domain: w
                }),
                A && /* @__PURE__ */ r(F, {
                  content: /* @__PURE__ */ r(S, {}),
                  cursor: {
                    fill: "var(--muted)",
                    className: "transition-opacity duration-200 ease-smooth motion-reduce:transition-none"
                  }
                }),
                h !== "none" && /* @__PURE__ */ r(Z, { content: /* @__PURE__ */ r(P, {}) }),
                /* @__PURE__ */ r(R, {
                  dataKey: "value",
                  fill: "var(--color-value)",
                  radius: [
                    0,
                    u,
                    u,
                    0
                  ],
                  isAnimationActive: !d,
                  animationDuration: 300,
                  animationEasing: "ease-in-out"
                })
              ]
            })
          }), h === "right" && a && /* @__PURE__ */ r("div", {
            className: "ps-3 flex items-start pt-2",
            children: /* @__PURE__ */ r(C, {
              series: a,
              position: "right"
            })
          })]
        }),
        o && /* @__PURE__ */ r("div", {
          className: "flex justify-center pt-2",
          children: /* @__PURE__ */ r("span", {
            className: "text-xs font-medium text-muted-foreground",
            children: o
          })
        })
      ]
    })
  });
}
_.displayName = "HorizontalBarChart";
var s = {
  size: "string",
  data: "json",
  series: "json",
  showXAxis: "boolean",
  showYAxis: "boolean",
  xAxisLabel: "string",
  legendPosition: "string",
  xAxisTicks: "json",
  xAxisFormat: "json",
  barRadius: "number",
  barGap: "number",
  barColor: "string",
  showTooltip: "boolean",
  "'aria-label'": "string"
}, v = class extends HTMLElement {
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
    for (const e of Array.from(this.childNodes))
      e.nodeType === Node.TEXT_NODE && !e.textContent?.trim() || t.push(e);
    const a = document.createElement("div");
    for (a.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", t.forEach((e) => this._childrenContainer.appendChild(e)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(a), this._root = Q(a), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, a, e) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(s).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, a) {
    const e = s[t] || "string";
    this._props[t] = $(a, e), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const a = t.replace(/([A-Z])/g, "-$1").toLowerCase(), e = s[t] || "string";
    return f(this.getAttribute(a), e);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const t = {};
    for (const [e, c] of Object.entries(s)) if (e in this._props) t[e] = this._props[e];
    else {
      const o = e.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[e] = f(this.getAttribute(o), c);
    }
    const a = b.createElement(_, {
      ...t,
      _hostElement: this
    }, b.createElement("span", {
      ref: (e) => {
        e && this._childrenContainer && e.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(a);
  }
};
for (const t of Object.keys(s)) Object.defineProperty(v.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(a) {
    this._setProp(t, a);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-horizontal-bar-chart") && customElements.define("hf-horizontal-bar-chart", v);
export {
  v as HorizontalBarChartWC,
  v as default
};

//# sourceMappingURL=hf-horizontal-bar-chart.js.map