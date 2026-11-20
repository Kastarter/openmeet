import { D as F, E as H, O as $, m as Z, w as K } from "./vendor/recharts.js";
import { t as G } from "./dist.js";
import { c as B, f as u, s as g } from "./_shared.js";
import { o as U, r as X, s as q } from "./chart.js";
import { t as I } from "./use-reduced-motion.js";
import { a as J, i as C, r as Q, t as _ } from "./LineChart.js";
import { a as Y, l as tt, r as et, s as rt, t as it } from "./chart-data.js";
import * as h from "react";
import b from "react";
import { createRoot as at } from "react-dom/client";
import { jsx as a, jsxs as p } from "react/jsx-runtime";
var ot = G("relative max-w-full", {
  variants: { size: {
    sm: "size-[280px]",
    default: "size-[392px]",
    lg: "size-[480px]",
    xl: "size-[560px]"
  } },
  defaultVariants: { size: "default" }
});
function y({ data: t, series: r, legendPosition: e = "none", showTooltip: c = !0, showGrid: d = !0, showAxisLabels: k = !0, showRadiusTicks: x = !0, domain: T, fillOpacity: z = 0.3, strokeWidth: A = 2, size: N, className: E, "aria-label": R, ...w }) {
  const m = I(), { highlightedSeries: L, setHighlightedSeries: O, getOpacity: S, dimTransition: j } = J(m), D = h.useMemo(() => tt(t, r), [t, r]), l = h.useMemo(() => r.map((i, o) => i.color || _[o % _.length]), [r]), f = h.useMemo(() => {
    const i = {};
    for (const [o, s] of r.entries()) {
      const V = C(s.id);
      i[V] = {
        label: s.label,
        color: l[o]
      };
    }
    return i;
  }, [r, l]), P = et(T) ?? rt(t.flatMap((i) => Object.values(i.values))), M = it(z * 100) / 100, W = Y(A, 2);
  return /* @__PURE__ */ p("div", {
    "data-slot": "radar-chart",
    className: u("flex", e === "right" ? "flex-row gap-4" : "flex-col gap-4", e === "bottom" && "items-center"),
    role: "img",
    "aria-label": R || "Radar chart",
    ...w,
    children: [/* @__PURE__ */ a("div", {
      "data-slot": "radar-chart-plot",
      className: u(ot({ size: N }), E),
      children: /* @__PURE__ */ a(X, {
        config: f,
        className: "w-full h-full",
        children: /* @__PURE__ */ p(Z, {
          data: D,
          margin: {
            top: 24,
            right: 32,
            bottom: 24,
            left: 32
          },
          children: [
            d && /* @__PURE__ */ a($, {
              className: "stroke-border",
              radialLines: !0,
              gridType: "polygon"
            }),
            k && /* @__PURE__ */ a(H, {
              dataKey: "label",
              tick: {
                fill: "var(--muted-foreground)",
                fontSize: 14,
                fontWeight: 500
              },
              tickLine: !1
            }),
            x && /* @__PURE__ */ a(F, {
              angle: 90,
              domain: P,
              tick: {
                fill: "var(--secondary-foreground)",
                fontSize: 12
              },
              tickCount: 6,
              axisLine: !1,
              tickFormatter: (i) => i.toLocaleString()
            }),
            c && /* @__PURE__ */ a(U, { content: /* @__PURE__ */ a(q, { formatter: (i, o) => {
              const s = f[o];
              return /* @__PURE__ */ p("div", {
                className: "flex items-center gap-2",
                children: [
                  /* @__PURE__ */ a("div", {
                    className: "size-2 rounded-full",
                    style: { backgroundColor: s?.color }
                  }),
                  /* @__PURE__ */ a("span", { children: s?.label || o }),
                  /* @__PURE__ */ a("span", {
                    className: "font-medium",
                    children: Number(i).toLocaleString()
                  })
                ]
              });
            } }) }),
            r.map((i, o) => {
              const s = C(i.id);
              return /* @__PURE__ */ a(K, {
                name: s,
                dataKey: s,
                stroke: l[o],
                fill: l[o],
                fillOpacity: M,
                strokeWidth: W,
                opacity: S(i.id),
                style: j,
                isAnimationActive: !m,
                animationDuration: 300,
                animationEasing: "ease-in-out"
              }, s);
            })
          ]
        })
      })
    }), e !== "none" && /* @__PURE__ */ a(Q, {
      series: r,
      position: e === "bottom" ? "top" : "right",
      onSeriesHover: O,
      highlightedSeries: L
    })]
  });
}
y.displayName = "RadarChart";
var n = {
  size: "string",
  data: "json",
  series: "json",
  legendPosition: "string",
  showTooltip: "boolean",
  showGrid: "boolean",
  showAxisLabels: "boolean",
  showRadiusTicks: "boolean",
  domain: "json",
  fillOpacity: "number",
  strokeWidth: "number",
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
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", t.forEach((e) => this._childrenContainer.appendChild(e)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = at(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, r, e) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(n).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, r) {
    const e = n[t] || "string";
    this._props[t] = B(r, e), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const r = t.replace(/([A-Z])/g, "-$1").toLowerCase(), e = n[t] || "string";
    return g(this.getAttribute(r), e);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const t = {};
    for (const [e, c] of Object.entries(n)) if (e in this._props) t[e] = this._props[e];
    else {
      const d = e.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[e] = g(this.getAttribute(d), c);
    }
    const r = b.createElement(y, {
      ...t,
      _hostElement: this
    }, b.createElement("span", {
      ref: (e) => {
        e && this._childrenContainer && e.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const t of Object.keys(n)) Object.defineProperty(v.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(r) {
    this._setProp(t, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-radar-chart") && customElements.define("hf-radar-chart", v);
export {
  v as RadarChartWC,
  v as default
};

//# sourceMappingURL=hf-radar-chart.js.map