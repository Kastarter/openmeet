import { a as ee } from "./rolldown-runtime.js";
import { i as te, n as ne, t as re } from "./vendor/react.js";
import { T as ie, h as se, k as ae } from "./vendor/recharts.js";
import { t as oe } from "./dist.js";
import { n as h } from "./utils.js";
import { c as le, s as O } from "./_shared.js";
import { n as ce, o as me, r as de } from "./chart.js";
import { t as ue } from "./use-reduced-motion.js";
import { a as he, i as M, r as pe } from "./LineChart.js";
import { a as C, i as ge, o as S, t as b } from "./chart-data.js";
var g = /* @__PURE__ */ ee(te(), 1), i = re(), $ = ce.slice(0, 3), D = oe("relative flex items-center justify-center max-w-full", {
  variants: { size: {
    xs: "size-40",
    sm: "size-[200px]",
    md: "size-60",
    lg: "size-[280px]"
  } },
  defaultVariants: { size: "md" }
}), z = {
  xs: {
    dimension: 160,
    baseThickness: 16,
    innerRadius: 50
  },
  sm: {
    dimension: 200,
    baseThickness: 20,
    innerRadius: 60
  },
  md: {
    dimension: 240,
    baseThickness: 24,
    innerRadius: 75
  },
  lg: {
    dimension: 280,
    baseThickness: 28,
    innerRadius: 90
  }
};
function fe(e) {
  return typeof e != "number" ? e : Number.isFinite(e) ? e.toLocaleString() : "0";
}
function L({ data: e, series: r, centerValue: t, centerLabel: d, legendPosition: u = "none", ringGap: H = 4, ringThickness: P, startAngle: G = 90, showTooltip: Z = !0, size: o, className: v, "aria-label": q, ...j }) {
  const N = ue(), { highlightedSeries: w, setHighlightedSeries: I, getOpacity: K, dimTransition: W } = he(N), T = S(H, 4), U = C(P, 0) || void 0, A = ge(G, 90), X = (n) => K(r?.[n]?.id || `ring_${n + 1}`), m = g.useMemo(() => Array.isArray(e) ? e.map((n) => ({
    ...n,
    value: S(n.value),
    maxValue: n.maxValue === void 0 ? void 0 : C(n.maxValue, 100)
  })) : [], [e]), f = g.useMemo(() => m.map((n, s) => n.color || $[s % $.length]), [m]), J = z[o || "md"] ?? z.md, R = g.useMemo(() => {
    const n = {};
    return m.forEach((s, a) => {
      const l = M(r?.[a]?.id || `ring_${a + 1}`);
      n[l] = {
        label: r?.[a]?.label || `Ring ${a + 1}`,
        color: f[a]
      }, n[`${l}_remaining`] = {
        label: "Remaining",
        color: "var(--muted)"
      };
    }), n;
  }, [
    m,
    r,
    f
  ]);
  if (m.length === 0) return /* @__PURE__ */ (0, i.jsx)("div", {
    "data-slot": "donut-chart",
    className: h("flex items-center justify-center text-muted-foreground text-sm", D({ size: o }), v),
    ...j,
    children: "No data available"
  });
  const E = J.dimension / 2 - 4, k = m.length, Q = t !== void 0 || d ? 30 : 10, Y = Math.max(0, k - 1) * T, _ = U || Math.max(4, Math.floor((E - Q - Y) / k)), V = (n) => E - n * (_ + T), B = (n) => V(n) - _;
  return /* @__PURE__ */ (0, i.jsxs)("div", {
    "data-slot": "donut-chart",
    className: h("flex", u === "right" ? "flex-row gap-4" : "flex-col gap-4", u === "bottom" && "items-center"),
    role: "img",
    "aria-label": q || "Donut chart",
    ...j,
    children: [/* @__PURE__ */ (0, i.jsx)("div", {
      "data-slot": "donut-chart-plot",
      className: h(D({ size: o }), v),
      children: /* @__PURE__ */ (0, i.jsx)(de, {
        config: R,
        className: "w-full h-full",
        children: /* @__PURE__ */ (0, i.jsxs)(se, { children: [m.map((n, s) => {
          const a = C(n.maxValue, 100), l = b(n.value / a * 100), x = 100 - l, y = M(r?.[s]?.id || `ring_${s + 1}`);
          return /* @__PURE__ */ (0, i.jsx)(ie, {
            data: [{
              name: y,
              value: l,
              fill: f[s]
            }, {
              name: `${y}_remaining`,
              value: x,
              fill: "var(--muted)"
            }],
            dataKey: "value",
            nameKey: "name",
            innerRadius: B(s),
            outerRadius: V(s),
            startAngle: A,
            endAngle: A - 360,
            cornerRadius: Math.min(_ / 2, 6),
            paddingAngle: 0,
            opacity: X(s),
            style: W,
            isAnimationActive: !N,
            children: s === m.length - 1 && (t !== void 0 || d) && /* @__PURE__ */ (0, i.jsx)(ae, { content: ({ viewBox: c }) => {
              if (c && "cx" in c && "cy" in c) return /* @__PURE__ */ (0, i.jsxs)("text", {
                x: c.cx,
                y: c.cy,
                textAnchor: "middle",
                dominantBaseline: "middle",
                children: [d && /* @__PURE__ */ (0, i.jsx)("tspan", {
                  x: c.cx,
                  y: (c.cy || 0) - 10,
                  className: h("fill-muted-foreground font-medium", o === "xs" || o === "sm" ? "text-xs" : "text-sm"),
                  children: d
                }), t !== void 0 && /* @__PURE__ */ (0, i.jsx)("tspan", {
                  x: c.cx,
                  y: (c.cy || 0) + (d ? 12 : 0),
                  className: h("fill-foreground font-semibold", o === "xs" && "text-xl", o === "sm" && "text-display-xs", o === "md" && "text-display-sm", o === "lg" && "text-display-md"),
                  children: fe(t)
                })]
              });
            } })
          }, y);
        }), Z && /* @__PURE__ */ (0, i.jsx)(me, { content: ({ payload: n }) => {
          const s = n?.[0];
          if (!s) return null;
          const a = String(s.name), l = R[a.replace(/_remaining$/, "")];
          if (!l) return null;
          const x = a.includes("_remaining") ? 100 - b(Number(s.value)) : b(Number(s.value));
          return /* @__PURE__ */ (0, i.jsx)("div", {
            className: "rounded-lg border bg-background px-3 py-1.5 text-xs shadow-md",
            children: /* @__PURE__ */ (0, i.jsxs)("div", {
              className: "flex items-center gap-2",
              children: [
                /* @__PURE__ */ (0, i.jsx)("div", {
                  className: "size-2 rounded-full",
                  style: { backgroundColor: l.color }
                }),
                /* @__PURE__ */ (0, i.jsx)("span", { children: l.label }),
                /* @__PURE__ */ (0, i.jsxs)("span", {
                  className: "font-medium",
                  children: [x.toFixed(0), "%"]
                })
              ]
            })
          });
        } })] })
      })
    }), u !== "none" && r && /* @__PURE__ */ (0, i.jsx)(pe, {
      series: r,
      position: u === "bottom" ? "top" : "right",
      onSeriesHover: I,
      highlightedSeries: w
    })]
  });
}
L.displayName = "DonutChart";
var _e = ne(), p = {
  size: "string",
  data: "json",
  series: "json",
  centerValue: "string",
  centerLabel: "string",
  legendPosition: "string",
  ringGap: "number",
  ringThickness: "number",
  startAngle: "number",
  showTooltip: "boolean",
  "'aria-label'": "string"
}, F = class extends HTMLElement {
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
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((t) => this._childrenContainer.appendChild(t)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = (0, _e.createRoot)(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, r, t) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(p).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, r) {
    const t = p[e] || "string";
    this._props[e] = le(r, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = p[e] || "string";
    return O(this.getAttribute(r), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, d] of Object.entries(p)) if (t in this._props) e[t] = this._props[t];
    else {
      const u = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = O(this.getAttribute(u), d);
    }
    const r = g.createElement(L, {
      ...e,
      _hostElement: this
    }, g.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const e of Object.keys(p)) Object.defineProperty(F.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-donut-chart") && customElements.define("hf-donut-chart", F);
export {
  F as DonutChartWC,
  F as default
};

//# sourceMappingURL=hf-donut-chart.js.map