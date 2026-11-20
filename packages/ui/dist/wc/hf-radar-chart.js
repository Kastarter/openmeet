import { a as W } from "./rolldown-runtime.js";
import { i as V, n as F, t as H } from "./vendor/react.js";
import { D as Z, E as $, O as q, m as K, w as G } from "./vendor/recharts.js";
import { t as B } from "./dist.js";
import { n as u } from "./utils.js";
import { c as U, s as f } from "./_shared.js";
import { o as X, r as I, s as J } from "./chart.js";
import { t as Q } from "./use-reduced-motion.js";
import { a as Y, i as g, r as tt, t as _ } from "./LineChart.js";
import { a as et, l as rt, r as it, s as at, t as ot } from "./chart-data.js";
var l = /* @__PURE__ */ W(V(), 1), i = H(), st = B("relative max-w-full", {
  variants: { size: {
    sm: "size-[280px]",
    default: "size-[392px]",
    lg: "size-[480px]",
    xl: "size-[560px]"
  } },
  defaultVariants: { size: "default" }
});
function C({ data: t, series: r, legendPosition: e = "none", showTooltip: d = !0, showGrid: h = !0, showAxisLabels: x = !0, showRadiusTicks: y = !0, domain: j, fillOpacity: v = 0.3, strokeWidth: k = 2, size: T, className: z, "aria-label": A, ...E }) {
  const p = Q(), { highlightedSeries: N, setHighlightedSeries: w, getOpacity: L, dimTransition: O } = Y(p), R = l.useMemo(() => rt(t, r), [t, r]), c = l.useMemo(() => r.map((a, o) => a.color || _[o % _.length]), [r]), m = l.useMemo(() => {
    const a = {};
    for (const [o, s] of r.entries()) {
      const P = g(s.id);
      a[P] = {
        label: s.label,
        color: c[o]
      };
    }
    return a;
  }, [r, c]), S = it(j) ?? at(t.flatMap((a) => Object.values(a.values))), D = ot(v * 100) / 100, M = et(k, 2);
  return /* @__PURE__ */ (0, i.jsxs)("div", {
    "data-slot": "radar-chart",
    className: u("flex", e === "right" ? "flex-row gap-4" : "flex-col gap-4", e === "bottom" && "items-center"),
    role: "img",
    "aria-label": A || "Radar chart",
    ...E,
    children: [/* @__PURE__ */ (0, i.jsx)("div", {
      "data-slot": "radar-chart-plot",
      className: u(st({ size: T }), z),
      children: /* @__PURE__ */ (0, i.jsx)(I, {
        config: m,
        className: "w-full h-full",
        children: /* @__PURE__ */ (0, i.jsxs)(K, {
          data: R,
          margin: {
            top: 24,
            right: 32,
            bottom: 24,
            left: 32
          },
          children: [
            h && /* @__PURE__ */ (0, i.jsx)(q, {
              className: "stroke-border",
              radialLines: !0,
              gridType: "polygon"
            }),
            x && /* @__PURE__ */ (0, i.jsx)($, {
              dataKey: "label",
              tick: {
                fill: "var(--muted-foreground)",
                fontSize: 14,
                fontWeight: 500
              },
              tickLine: !1
            }),
            y && /* @__PURE__ */ (0, i.jsx)(Z, {
              angle: 90,
              domain: S,
              tick: {
                fill: "var(--secondary-foreground)",
                fontSize: 12
              },
              tickCount: 6,
              axisLine: !1,
              tickFormatter: (a) => a.toLocaleString()
            }),
            d && /* @__PURE__ */ (0, i.jsx)(X, { content: /* @__PURE__ */ (0, i.jsx)(J, { formatter: (a, o) => {
              const s = m[o];
              return /* @__PURE__ */ (0, i.jsxs)("div", {
                className: "flex items-center gap-2",
                children: [
                  /* @__PURE__ */ (0, i.jsx)("div", {
                    className: "size-2 rounded-full",
                    style: { backgroundColor: s?.color }
                  }),
                  /* @__PURE__ */ (0, i.jsx)("span", { children: s?.label || o }),
                  /* @__PURE__ */ (0, i.jsx)("span", {
                    className: "font-medium",
                    children: Number(a).toLocaleString()
                  })
                ]
              });
            } }) }),
            r.map((a, o) => {
              const s = g(a.id);
              return /* @__PURE__ */ (0, i.jsx)(G, {
                name: s,
                dataKey: s,
                stroke: c[o],
                fill: c[o],
                fillOpacity: D,
                strokeWidth: M,
                opacity: L(a.id),
                style: O,
                isAnimationActive: !p,
                animationDuration: 300,
                animationEasing: "ease-in-out"
              }, s);
            })
          ]
        })
      })
    }), e !== "none" && /* @__PURE__ */ (0, i.jsx)(tt, {
      series: r,
      position: e === "bottom" ? "top" : "right",
      onSeriesHover: w,
      highlightedSeries: N
    })]
  });
}
C.displayName = "RadarChart";
var nt = F(), n = {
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
}, b = class extends HTMLElement {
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
    this.appendChild(r), this._root = (0, nt.createRoot)(r), this._render();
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
    this._props[t] = U(r, e), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const r = t.replace(/([A-Z])/g, "-$1").toLowerCase(), e = n[t] || "string";
    return f(this.getAttribute(r), e);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const t = {};
    for (const [e, d] of Object.entries(n)) if (e in this._props) t[e] = this._props[e];
    else {
      const h = e.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[e] = f(this.getAttribute(h), d);
    }
    const r = l.createElement(C, {
      ...t,
      _hostElement: this
    }, l.createElement("span", {
      ref: (e) => {
        e && this._childrenContainer && e.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const t of Object.keys(n)) Object.defineProperty(b.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(r) {
    this._setProp(t, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-radar-chart") && customElements.define("hf-radar-chart", b);
export {
  b as RadarChartWC,
  b as default
};

//# sourceMappingURL=hf-radar-chart.js.map