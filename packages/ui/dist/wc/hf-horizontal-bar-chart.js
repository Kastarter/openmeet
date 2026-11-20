import { a as M } from "./rolldown-runtime.js";
import { i as B, n as V, t as W } from "./vendor/react.js";
import { C as D, b as H, g as O, v as R, y as G } from "./vendor/recharts.js";
import { t as P } from "./dist.js";
import { n as S } from "./utils.js";
import { c as Z, s as u } from "./_shared.js";
import { a as $, i as q, o as F, r as K, s as X } from "./chart.js";
import { t as Y } from "./use-reduced-motion.js";
import { i as I, r as f } from "./LineChart.js";
import { i as J, n as Q, o as x, s as U } from "./chart-data.js";
var o = /* @__PURE__ */ M(B(), 1), r = W(), tt = P("relative w-full", {
  variants: { size: {
    sm: "h-40",
    default: "h-60",
    lg: "h-80",
    xl: "h-96"
  } },
  defaultVariants: { size: "default" }
});
function _({ data: t, series: a, showXAxis: e = !0, showYAxis: c = !0, xAxisLabel: s, legendPosition: h = "none", xAxisTicks: g, xAxisFormat: b = (d) => d.toLocaleString(), barRadius: v = 4, barGap: y = 0.2, barColor: p = "var(--chart-1)", showTooltip: j = !0, size: z, className: N, "aria-label": A, ...k }) {
  const d = Y(), n = o.useMemo(() => t.map((i) => ({
    id: I(i.id),
    label: i.label,
    value: J(i.value)
  })), [t]), E = o.useMemo(() => ({ value: {
    label: a?.[0]?.label || "Value",
    color: a?.[0]?.color || p
  } }), [a, p]), T = o.useMemo(() => U(n.map((i) => i.value)), [n]), L = o.useMemo(() => Q({
    labels: n.map((i) => i.label),
    minWidth: 60,
    maxWidth: 192
  }), [n]), m = x(v, 4), w = x(y, 0.2);
  return /* @__PURE__ */ (0, r.jsx)("div", {
    "data-slot": "horizontal-bar-chart",
    className: S(tt({ size: z }), N),
    role: "img",
    "aria-label": A || "Horizontal bar chart",
    ...k,
    children: /* @__PURE__ */ (0, r.jsxs)("div", {
      className: "flex h-full flex-col",
      children: [
        h === "top" && a && /* @__PURE__ */ (0, r.jsx)("div", {
          className: "flex justify-end pb-2",
          children: /* @__PURE__ */ (0, r.jsx)(f, {
            series: a,
            position: "top"
          })
        }),
        /* @__PURE__ */ (0, r.jsxs)("div", {
          className: "flex-1 flex",
          children: [/* @__PURE__ */ (0, r.jsx)(K, {
            config: E,
            className: "flex-1 min-h-0 aspect-auto",
            children: /* @__PURE__ */ (0, r.jsxs)(O, {
              data: n,
              layout: "vertical",
              barCategoryGap: `${w * 100}%`,
              margin: {
                top: 8,
                right: 8,
                bottom: s ? 20 : 0,
                left: 0
              },
              children: [
                /* @__PURE__ */ (0, r.jsx)(D, {
                  strokeDasharray: "0",
                  horizontal: !1,
                  className: "stroke-border"
                }),
                c && /* @__PURE__ */ (0, r.jsx)(R, {
                  dataKey: "label",
                  type: "category",
                  tickLine: !1,
                  axisLine: !1,
                  tickMargin: 8,
                  tick: {
                    fill: "var(--muted-foreground)",
                    fontSize: 12
                  },
                  width: L
                }),
                e && /* @__PURE__ */ (0, r.jsx)(G, {
                  type: "number",
                  tickLine: !1,
                  axisLine: !1,
                  tickMargin: 8,
                  tick: {
                    fill: "var(--muted-foreground)",
                    fontSize: 12
                  },
                  tickFormatter: b,
                  ticks: g,
                  domain: T
                }),
                j && /* @__PURE__ */ (0, r.jsx)(F, {
                  content: /* @__PURE__ */ (0, r.jsx)(X, {}),
                  cursor: {
                    fill: "var(--muted)",
                    className: "transition-opacity duration-200 ease-smooth motion-reduce:transition-none"
                  }
                }),
                h !== "none" && /* @__PURE__ */ (0, r.jsx)(q, { content: /* @__PURE__ */ (0, r.jsx)($, {}) }),
                /* @__PURE__ */ (0, r.jsx)(H, {
                  dataKey: "value",
                  fill: "var(--color-value)",
                  radius: [
                    0,
                    m,
                    m,
                    0
                  ],
                  isAnimationActive: !d,
                  animationDuration: 300,
                  animationEasing: "ease-in-out"
                })
              ]
            })
          }), h === "right" && a && /* @__PURE__ */ (0, r.jsx)("div", {
            className: "ps-3 flex items-start pt-2",
            children: /* @__PURE__ */ (0, r.jsx)(f, {
              series: a,
              position: "right"
            })
          })]
        }),
        s && /* @__PURE__ */ (0, r.jsx)("div", {
          className: "flex justify-center pt-2",
          children: /* @__PURE__ */ (0, r.jsx)("span", {
            className: "text-xs font-medium text-muted-foreground",
            children: s
          })
        })
      ]
    })
  });
}
_.displayName = "HorizontalBarChart";
var et = V(), l = {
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
}, C = class extends HTMLElement {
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
    this.appendChild(a), this._root = (0, et.createRoot)(a), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, a, e) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(l).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, a) {
    const e = l[t] || "string";
    this._props[t] = Z(a, e), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const a = t.replace(/([A-Z])/g, "-$1").toLowerCase(), e = l[t] || "string";
    return u(this.getAttribute(a), e);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const t = {};
    for (const [e, c] of Object.entries(l)) if (e in this._props) t[e] = this._props[e];
    else {
      const s = e.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[e] = u(this.getAttribute(s), c);
    }
    const a = o.createElement(_, {
      ...t,
      _hostElement: this
    }, o.createElement("span", {
      ref: (e) => {
        e && this._childrenContainer && e.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(a);
  }
};
for (const t of Object.keys(l)) Object.defineProperty(C.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(a) {
    this._setProp(t, a);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-horizontal-bar-chart") && customElements.define("hf-horizontal-bar-chart", C);
export {
  C as HorizontalBarChartWC,
  C as default
};

//# sourceMappingURL=hf-horizontal-bar-chart.js.map