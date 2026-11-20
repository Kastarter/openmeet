import { a as W } from "./rolldown-runtime.js";
import { i as Z, n as X, t as B } from "./vendor/react.js";
import { t as H } from "./dist.js";
import { t as U } from "./arrow-down.js";
import { t as Y } from "./arrow-up.js";
import { n as h } from "./utils.js";
import { c as G, s as A } from "./_shared.js";
import { n as J } from "./LineChart.js";
import { t as K } from "./BarChart.js";
var d = /* @__PURE__ */ W(Z(), 1), s = B(), Q = H("bg-background border border-border rounded-xl shadow-sm flex flex-col w-full", {
  variants: { size: {
    sm: "gap-3 p-3",
    md: "gap-5 p-5",
    lg: "gap-6 p-6"
  } },
  defaultVariants: { size: "md" }
}), ee = {
  sm: "text-sm",
  md: "text-md",
  lg: "text-lg"
}, te = {
  sm: "text-display-xs",
  md: "text-display-sm",
  lg: "text-display-md"
}, E = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base"
}, re = {
  positive: "text-success",
  negative: "text-destructive",
  neutral: "text-muted-foreground"
};
function C(e) {
  return Number.isFinite(e) ? e : 0;
}
function se({ data: e, series: r, chartType: t, strokeWidth: a, showArea: l, showDots: _, curveType: i }) {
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
  return t === "bar" ? /* @__PURE__ */ (0, s.jsx)(K, { ...n }) : /* @__PURE__ */ (0, s.jsx)(J, {
    ...n,
    strokeWidth: a,
    showDots: _,
    curveType: i,
    showArea: t === "area" || l
  });
}
function M({ value: e, title: r, description: t = "vs last month", change: a, changeOverride: l, changeSentiment: _ = "neutral", data: i, series: n, chartType: V = "line", strokeWidth: z = 2, showArea: F = !0, showDots: S = !1, curveType: k = "smooth", valueFormatter: D = (o) => o.toLocaleString(), changeFormatter: L = (o) => `${Math.abs(o).toFixed(0)}%`, size: m = "md", className: P, ...q }) {
  const o = C(e), [O, f] = (0, d.useState)(0), b = (0, d.useRef)(!1), j = (0, d.useRef)(null);
  (0, d.useEffect)(() => {
    if (b.current) {
      f(o);
      return;
    }
    b.current = !0;
    const u = j.current?.ownerDocument.defaultView;
    if (u && u.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      f(o);
      return;
    }
    const c = 600, x = performance.now();
    let v;
    const y = (R) => {
      const $ = R - x, N = Math.min($ / c, 1), I = 1 - (1 - N) ** 3;
      f(Math.round(I * o)), N < 1 ? v = requestAnimationFrame(y) : f(o);
    };
    return v = requestAnimationFrame(y), () => cancelAnimationFrame(v);
  }, [o]);
  const g = (0, d.useMemo)(() => {
    if (l !== void 0) return C(l);
    if (a !== void 0) return C(a);
    if (!i || i.length < 2 || !n || n.length === 0) return;
    const u = n[0].id, c = i[0].values[u], x = i[i.length - 1].values[u];
    if (!(c === 0 || c === void 0 || !Number.isFinite(c) || !Number.isFinite(x)))
      return (x - c) / c * 100;
  }, [
    i,
    n,
    a,
    l
  ]), w = g && g > 0 ? "up" : "down";
  return /* @__PURE__ */ (0, s.jsxs)("div", {
    ref: j,
    "data-slot": "metric-card",
    className: h(Q({ size: m }), "transition-shadow duration-200 ease-out hover:shadow-md motion-reduce:transition-none", P),
    ...q,
    children: [r && /* @__PURE__ */ (0, s.jsx)("h3", {
      className: h("font-semibold text-foreground", ee[m || "md"]),
      children: r
    }), /* @__PURE__ */ (0, s.jsxs)("div", {
      className: "flex items-end gap-4",
      children: [/* @__PURE__ */ (0, s.jsxs)("div", {
        className: "flex flex-col gap-3 flex-1 min-w-0",
        children: [/* @__PURE__ */ (0, s.jsx)("div", {
          className: h("font-semibold text-foreground", te[m || "md"]),
          children: D(O)
        }), g !== void 0 && /* @__PURE__ */ (0, s.jsxs)("div", {
          className: "flex items-center gap-2",
          children: [/* @__PURE__ */ (0, s.jsxs)("div", {
            className: h("inline-flex items-center gap-0.5 font-medium", E[m || "md"], re[_]),
            children: [
              w === "up" ? /* @__PURE__ */ (0, s.jsx)(Y, {
                className: "size-4",
                "aria-hidden": "true"
              }) : /* @__PURE__ */ (0, s.jsx)(U, {
                className: "size-4",
                "aria-hidden": "true"
              }),
              /* @__PURE__ */ (0, s.jsx)("span", {
                className: "sr-only",
                children: w === "up" ? "Increased" : "Decreased"
              }),
              /* @__PURE__ */ (0, s.jsx)("span", { children: L(g) })
            ]
          }), t && /* @__PURE__ */ (0, s.jsx)("span", {
            className: h("font-medium text-muted-foreground", E[m || "md"]),
            children: t
          })]
        })]
      }), i && n && /* @__PURE__ */ (0, s.jsx)("div", {
        "aria-hidden": "true",
        inert: !0,
        children: /* @__PURE__ */ (0, s.jsx)(se, {
          data: i,
          series: n,
          chartType: V,
          strokeWidth: z,
          showArea: F,
          showDots: S,
          curveType: k
        })
      })]
    })]
  });
}
M.displayName = "MetricCard";
var ie = X(), p = {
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
    const e = [];
    for (const t of Array.from(this.childNodes))
      t.nodeType === Node.TEXT_NODE && !t.textContent?.trim() || e.push(t);
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((t) => this._childrenContainer.appendChild(t)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = (0, ie.createRoot)(r), this._render();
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
    this._props[e] = G(r, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = p[e] || "string";
    return A(this.getAttribute(r), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, a] of Object.entries(p)) if (t in this._props) e[t] = this._props[t];
    else {
      const l = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = A(this.getAttribute(l), a);
    }
    const r = d.createElement(M, {
      ...e,
      _hostElement: this
    }, d.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const e of Object.keys(p)) Object.defineProperty(T.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-metric-card") && customElements.define("hf-metric-card", T);
export {
  T as MetricCardWC,
  T as default
};

//# sourceMappingURL=hf-metric-card.js.map