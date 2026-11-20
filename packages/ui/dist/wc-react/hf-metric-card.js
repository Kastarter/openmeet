import { t as X } from "./dist.js";
import { t as B } from "./arrow-down.js";
import { t as H } from "./arrow-up.js";
import { c as U, f as u, s as E } from "./_shared.js";
import { n as Y } from "./LineChart.js";
import { t as G } from "./BarChart.js";
import M, { useEffect as J, useMemo as K, useRef as T, useState as Q } from "react";
import { createRoot as ee } from "react-dom/client";
import { jsx as s, jsxs as h } from "react/jsx-runtime";
var te = X("bg-background border border-border rounded-xl shadow-sm flex flex-col w-full", {
  variants: { size: {
    sm: "gap-3 p-3",
    md: "gap-5 p-5",
    lg: "gap-6 p-6"
  } },
  defaultVariants: { size: "md" }
}), re = {
  sm: "text-sm",
  md: "text-md",
  lg: "text-lg"
}, se = {
  sm: "text-display-xs",
  md: "text-display-sm",
  lg: "text-display-md"
}, V = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base"
}, ie = {
  positive: "text-success",
  negative: "text-destructive",
  neutral: "text-muted-foreground"
};
function x(e) {
  return Number.isFinite(e) ? e : 0;
}
function ne({ data: e, series: r, chartType: t, strokeWidth: a, showArea: l, showDots: C, curveType: i }) {
  if (!e || !r) return null;
  const n = {
    data: e,
    series: r,
    size: "sm",
    showYAxis: !1,
    showXAxis: !1,
    showTooltip: !1,
    className: "h-14 w-28"
  };
  return t === "bar" ? /* @__PURE__ */ s(G, { ...n }) : /* @__PURE__ */ s(Y, {
    ...n,
    strokeWidth: a,
    showDots: C,
    curveType: i,
    showArea: t === "area" || l
  });
}
function j({ value: e, title: r, description: t = "vs last month", change: a, changeOverride: l, changeSentiment: C = "neutral", data: i, series: n, chartType: F = "line", strokeWidth: k = 2, showArea: D = !0, showDots: S = !1, curveType: L = "smooth", valueFormatter: P = (o) => o.toLocaleString(), changeFormatter: O = (o) => `${Math.abs(o).toFixed(0)}%`, size: d = "md", className: R, ...$ }) {
  const o = x(e), [I, f] = Q(0), b = T(!1), w = T(null);
  J(() => {
    if (b.current) {
      f(o);
      return;
    }
    b.current = !0;
    const m = w.current?.ownerDocument.defaultView;
    if (m && m.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      f(o);
      return;
    }
    const c = 600, _ = performance.now();
    let v;
    const N = (W) => {
      const Z = W - _, A = Math.min(Z / c, 1), q = 1 - (1 - A) ** 3;
      f(Math.round(q * o)), A < 1 ? v = requestAnimationFrame(N) : f(o);
    };
    return v = requestAnimationFrame(N), () => cancelAnimationFrame(v);
  }, [o]);
  const g = K(() => {
    if (l !== void 0) return x(l);
    if (a !== void 0) return x(a);
    if (!i || i.length < 2 || !n || n.length === 0) return;
    const m = n[0].id, c = i[0].values[m], _ = i[i.length - 1].values[m];
    if (!(c === 0 || c === void 0 || !Number.isFinite(c) || !Number.isFinite(_)))
      return (_ - c) / c * 100;
  }, [
    i,
    n,
    a,
    l
  ]), y = g && g > 0 ? "up" : "down";
  return /* @__PURE__ */ h("div", {
    ref: w,
    "data-slot": "metric-card",
    className: u(te({ size: d }), "transition-shadow duration-200 ease-out hover:shadow-md motion-reduce:transition-none", R),
    ...$,
    children: [r && /* @__PURE__ */ s("h3", {
      className: u("font-semibold text-foreground", re[d || "md"]),
      children: r
    }), /* @__PURE__ */ h("div", {
      className: "flex items-end gap-4",
      children: [/* @__PURE__ */ h("div", {
        className: "flex flex-col gap-3 flex-1 min-w-0",
        children: [/* @__PURE__ */ s("div", {
          className: u("font-semibold text-foreground", se[d || "md"]),
          children: P(I)
        }), g !== void 0 && /* @__PURE__ */ h("div", {
          className: "flex items-center gap-2",
          children: [/* @__PURE__ */ h("div", {
            className: u("inline-flex items-center gap-0.5 font-medium", V[d || "md"], ie[C]),
            children: [
              y === "up" ? /* @__PURE__ */ s(H, {
                className: "size-4",
                "aria-hidden": "true"
              }) : /* @__PURE__ */ s(B, {
                className: "size-4",
                "aria-hidden": "true"
              }),
              /* @__PURE__ */ s("span", {
                className: "sr-only",
                children: y === "up" ? "Increased" : "Decreased"
              }),
              /* @__PURE__ */ s("span", { children: O(g) })
            ]
          }), t && /* @__PURE__ */ s("span", {
            className: u("font-medium text-muted-foreground", V[d || "md"]),
            children: t
          })]
        })]
      }), i && n && /* @__PURE__ */ s("div", {
        "aria-hidden": "true",
        inert: !0,
        children: /* @__PURE__ */ s(ne, {
          data: i,
          series: n,
          chartType: F,
          strokeWidth: k,
          showArea: D,
          showDots: S,
          curveType: L
        })
      })]
    })]
  });
}
j.displayName = "MetricCard";
var p = {
  size: "string",
  value: "number",
  title: "string",
  description: "string",
  change: "number",
  changeOverride: "number",
  changeSentiment: "string",
  data: "json",
  series: "json",
  chartType: "string",
  strokeWidth: "number",
  showArea: "boolean",
  showDots: "boolean",
  curveType: "string",
  valueFormatter: "json",
  changeFormatter: "json"
}, z = class extends HTMLElement {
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
    this.appendChild(r), this._root = ee(r), this._render();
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
    this._props[e] = U(r, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = p[e] || "string";
    return E(this.getAttribute(r), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, a] of Object.entries(p)) if (t in this._props) e[t] = this._props[t];
    else {
      const l = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = E(this.getAttribute(l), a);
    }
    const r = M.createElement(j, {
      ...e,
      _hostElement: this
    }, M.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const e of Object.keys(p)) Object.defineProperty(z.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-metric-card") && customElements.define("hf-metric-card", z);
export {
  z as MetricCardWC,
  z as default
};

//# sourceMappingURL=hf-metric-card.js.map