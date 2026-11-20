import { T as nt, h as rt, k as it } from "./vendor/recharts.js";
import { t as st } from "./dist.js";
import { c as at, f as h, s as j } from "./_shared.js";
import { n as ot, o as lt, r as ct } from "./chart.js";
import { t as dt } from "./use-reduced-motion.js";
import { a as mt, i as M, r as ut } from "./LineChart.js";
import { a as b, i as ht, o as S, t as x } from "./chart-data.js";
import * as v from "react";
import D from "react";
import { createRoot as pt } from "react-dom/client";
import { jsx as s, jsxs as p } from "react/jsx-runtime";
var z = ot.slice(0, 3), L = st("relative flex items-center justify-center max-w-full", {
  variants: { size: {
    xs: "size-40",
    sm: "size-[200px]",
    md: "size-60",
    lg: "size-[280px]"
  } },
  defaultVariants: { size: "md" }
}), F = {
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
function gt(t) {
  return typeof t != "number" ? t : Number.isFinite(t) ? t.toLocaleString() : "0";
}
function H({ data: t, series: r, centerValue: e, centerLabel: m, legendPosition: u = "none", ringGap: G = 4, ringThickness: Z, startAngle: w = 90, showTooltip: I = !0, size: o, className: N, "aria-label": K, ...T }) {
  const R = dt(), { highlightedSeries: W, setHighlightedSeries: U, getOpacity: X, dimTransition: q } = mt(R), A = S(G, 4), J = b(Z, 0) || void 0, k = ht(w, 90), Q = (n) => X(r?.[n]?.id || `ring_${n + 1}`), d = v.useMemo(() => Array.isArray(t) ? t.map((n) => ({
    ...n,
    value: S(n.value),
    maxValue: n.maxValue === void 0 ? void 0 : b(n.maxValue, 100)
  })) : [], [t]), f = v.useMemo(() => d.map((n, i) => n.color || z[i % z.length]), [d]), Y = F[o || "md"] ?? F.md, E = v.useMemo(() => {
    const n = {};
    return d.forEach((i, a) => {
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
    d,
    r,
    f
  ]);
  if (d.length === 0) return /* @__PURE__ */ s("div", {
    "data-slot": "donut-chart",
    className: h("flex items-center justify-center text-muted-foreground text-sm", L({ size: o }), N),
    ...T,
    children: "No data available"
  });
  const V = Y.dimension / 2 - 4, O = d.length, B = e !== void 0 || m ? 30 : 10, tt = Math.max(0, O - 1) * A, _ = J || Math.max(4, Math.floor((V - B - tt) / O)), $ = (n) => V - n * (_ + A), et = (n) => $(n) - _;
  return /* @__PURE__ */ p("div", {
    "data-slot": "donut-chart",
    className: h("flex", u === "right" ? "flex-row gap-4" : "flex-col gap-4", u === "bottom" && "items-center"),
    role: "img",
    "aria-label": K || "Donut chart",
    ...T,
    children: [/* @__PURE__ */ s("div", {
      "data-slot": "donut-chart-plot",
      className: h(L({ size: o }), N),
      children: /* @__PURE__ */ s(ct, {
        config: E,
        className: "w-full h-full",
        children: /* @__PURE__ */ p(rt, { children: [d.map((n, i) => {
          const a = b(n.maxValue, 100), l = x(n.value / a * 100), y = 100 - l, C = M(r?.[i]?.id || `ring_${i + 1}`);
          return /* @__PURE__ */ s(nt, {
            data: [{
              name: C,
              value: l,
              fill: f[i]
            }, {
              name: `${C}_remaining`,
              value: y,
              fill: "var(--muted)"
            }],
            dataKey: "value",
            nameKey: "name",
            innerRadius: et(i),
            outerRadius: $(i),
            startAngle: k,
            endAngle: k - 360,
            cornerRadius: Math.min(_ / 2, 6),
            paddingAngle: 0,
            opacity: Q(i),
            style: q,
            isAnimationActive: !R,
            children: i === d.length - 1 && (e !== void 0 || m) && /* @__PURE__ */ s(it, { content: ({ viewBox: c }) => {
              if (c && "cx" in c && "cy" in c) return /* @__PURE__ */ p("text", {
                x: c.cx,
                y: c.cy,
                textAnchor: "middle",
                dominantBaseline: "middle",
                children: [m && /* @__PURE__ */ s("tspan", {
                  x: c.cx,
                  y: (c.cy || 0) - 10,
                  className: h("fill-muted-foreground font-medium", o === "xs" || o === "sm" ? "text-xs" : "text-sm"),
                  children: m
                }), e !== void 0 && /* @__PURE__ */ s("tspan", {
                  x: c.cx,
                  y: (c.cy || 0) + (m ? 12 : 0),
                  className: h("fill-foreground font-semibold", o === "xs" && "text-xl", o === "sm" && "text-display-xs", o === "md" && "text-display-sm", o === "lg" && "text-display-md"),
                  children: gt(e)
                })]
              });
            } })
          }, C);
        }), I && /* @__PURE__ */ s(lt, { content: ({ payload: n }) => {
          const i = n?.[0];
          if (!i) return null;
          const a = String(i.name), l = E[a.replace(/_remaining$/, "")];
          if (!l) return null;
          const y = a.includes("_remaining") ? 100 - x(Number(i.value)) : x(Number(i.value));
          return /* @__PURE__ */ s("div", {
            className: "rounded-lg border bg-background px-3 py-1.5 text-xs shadow-md",
            children: /* @__PURE__ */ p("div", {
              className: "flex items-center gap-2",
              children: [
                /* @__PURE__ */ s("div", {
                  className: "size-2 rounded-full",
                  style: { backgroundColor: l.color }
                }),
                /* @__PURE__ */ s("span", { children: l.label }),
                /* @__PURE__ */ p("span", {
                  className: "font-medium",
                  children: [y.toFixed(0), "%"]
                })
              ]
            })
          });
        } })] })
      })
    }), u !== "none" && r && /* @__PURE__ */ s(ut, {
      series: r,
      position: u === "bottom" ? "top" : "right",
      onSeriesHover: U,
      highlightedSeries: W
    })]
  });
}
H.displayName = "DonutChart";
var g = {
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
}, P = class extends HTMLElement {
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
    this.appendChild(r), this._root = pt(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, r, e) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(g).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, r) {
    const e = g[t] || "string";
    this._props[t] = at(r, e), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const r = t.replace(/([A-Z])/g, "-$1").toLowerCase(), e = g[t] || "string";
    return j(this.getAttribute(r), e);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const t = {};
    for (const [e, m] of Object.entries(g)) if (e in this._props) t[e] = this._props[e];
    else {
      const u = e.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[e] = j(this.getAttribute(u), m);
    }
    const r = D.createElement(H, {
      ...t,
      _hostElement: this
    }, D.createElement("span", {
      ref: (e) => {
        e && this._childrenContainer && e.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const t of Object.keys(g)) Object.defineProperty(P.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(r) {
    this._setProp(t, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-donut-chart") && customElements.define("hf-donut-chart", P);
export {
  P as DonutChartWC,
  P as default
};

//# sourceMappingURL=hf-donut-chart.js.map