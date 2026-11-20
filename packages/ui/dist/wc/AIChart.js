import { a as P } from "./rolldown-runtime.js";
import { i as z, t as H } from "./vendor/react.js";
import { A as w, C as L, S as V, T as Y, _ as U, b as q, g as G, h as X, j as C, p as J, tt as K, v as _, x as Q, y as S } from "./vendor/recharts.js";
import { n as $ } from "./utils.js";
import { a as Z, i as tt, n as at, o as et } from "./chart-data.js";
import { r as rt } from "./interaction-context.js";
var d = /* @__PURE__ */ P(z(), 1), t = H(), it = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)"
], D = 300, x = {
  fill: "var(--muted-foreground)",
  fontSize: 12
}, b = {
  backgroundColor: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: "8px"
}, nt = [
  4,
  4,
  0,
  0
];
function st(a) {
  return a ? Array.isArray(a) ? a : [a] : ["value"];
}
function W(a, e) {
  const n = e && e.length > 0 ? e : it;
  return n[a % n.length];
}
function B(a) {
  return a !== null && typeof a == "object" && !Array.isArray(a);
}
function y(a) {
  return B(a) ? a : {};
}
function E(a) {
  const e = y(a).payload;
  if (B(e)) return e;
}
function ot(a, e) {
  const n = a[e];
  return typeof n == "string" ? n : void 0;
}
function lt(a, e) {
  return typeof a != "number" ? a : e === "pie" ? et(a) : tt(a);
}
function ct({ type: a, chartData: e, xKey: n, yKeys: o, seriesColors: s, colors: u, interactive: m, activeDot: f, onBarClick: v, onDatumClick: j }) {
  const l = d.useMemo(() => at({
    values: e.flatMap((i) => o.map((r) => i[r])),
    minWidth: 48,
    maxWidth: 112
  }), [e, o]);
  switch (a) {
    case "bar":
      return /* @__PURE__ */ (0, t.jsxs)(G, {
        data: e,
        children: [
          /* @__PURE__ */ (0, t.jsx)(L, {
            strokeDasharray: "3 3",
            vertical: !1,
            className: "stroke-border"
          }),
          /* @__PURE__ */ (0, t.jsx)(S, {
            dataKey: n,
            tickLine: !1,
            axisLine: !1,
            tick: x
          }),
          /* @__PURE__ */ (0, t.jsx)(_, {
            tickLine: !1,
            axisLine: !1,
            tick: x,
            tickMargin: 8,
            width: l
          }),
          /* @__PURE__ */ (0, t.jsx)(C, { contentStyle: b }),
          o.map((i, r) => /* @__PURE__ */ (0, t.jsx)(q, {
            dataKey: i,
            fill: s[r],
            radius: nt,
            cursor: m ? "pointer" : void 0,
            onClick: v,
            children: e.map((p, A) => /* @__PURE__ */ (0, t.jsx)(w, {
              "data-slot": "ai-chart-bar",
              fill: s[r]
            }, `bar-cell-${i}-${p[n] ?? A}`))
          }, i))
        ]
      });
    case "line":
      return /* @__PURE__ */ (0, t.jsxs)(U, {
        data: e,
        children: [
          /* @__PURE__ */ (0, t.jsx)(L, {
            strokeDasharray: "3 3",
            vertical: !1,
            className: "stroke-border"
          }),
          /* @__PURE__ */ (0, t.jsx)(S, {
            dataKey: n,
            tickLine: !1,
            axisLine: !1,
            tick: x
          }),
          /* @__PURE__ */ (0, t.jsx)(_, {
            tickLine: !1,
            axisLine: !1,
            tick: x,
            tickMargin: 8,
            width: l
          }),
          /* @__PURE__ */ (0, t.jsx)(C, { contentStyle: b }),
          o.map((i, r) => /* @__PURE__ */ (0, t.jsx)(V, {
            type: "monotone",
            dataKey: i,
            stroke: s[r],
            strokeWidth: 2,
            dot: {
              fill: s[r],
              r: 4
            },
            activeDot: f
          }, i))
        ]
      });
    case "area":
      return /* @__PURE__ */ (0, t.jsxs)(J, {
        data: e,
        children: [
          /* @__PURE__ */ (0, t.jsx)(L, {
            strokeDasharray: "3 3",
            vertical: !1,
            className: "stroke-border"
          }),
          /* @__PURE__ */ (0, t.jsx)(S, {
            dataKey: n,
            tickLine: !1,
            axisLine: !1,
            tick: x
          }),
          /* @__PURE__ */ (0, t.jsx)(_, {
            tickLine: !1,
            axisLine: !1,
            tick: x,
            tickMargin: 8,
            width: l
          }),
          /* @__PURE__ */ (0, t.jsx)(C, { contentStyle: b }),
          o.map((i, r) => /* @__PURE__ */ (0, t.jsx)(Q, {
            type: "monotone",
            dataKey: i,
            stroke: s[r],
            fill: s[r],
            fillOpacity: 0.3,
            strokeWidth: 2,
            activeDot: f
          }, i))
        ]
      });
    case "pie":
      return /* @__PURE__ */ (0, t.jsxs)(X, { children: [/* @__PURE__ */ (0, t.jsx)(Y, {
        data: e,
        dataKey: o[0],
        nameKey: n,
        cx: "50%",
        cy: "50%",
        outerRadius: "80%",
        label: ({ name: i }) => i,
        labelLine: !1,
        cursor: m ? "pointer" : void 0,
        onClick: (i) => {
          const r = y(i);
          j(r, ot(r, "name"));
        },
        children: e.map((i, r) => /* @__PURE__ */ (0, t.jsx)(w, { fill: W(r, u) }, `cell-${i[n] ?? r}`))
      }), /* @__PURE__ */ (0, t.jsx)(C, { contentStyle: b })] });
    default:
      return null;
  }
}
function dt({ schema: a, className: e }) {
  const { onInteraction: n } = rt(), { id: o, type: s, title: u, data: m, xKey: f = "name", yKey: v, colors: j, interactive: l = !1, height: i = D } = a, r = d.useMemo(() => st(v), [v]), p = d.useMemo(() => (Array.isArray(m) ? m : []).map((c) => {
    const h = y(c), g = { ...h };
    for (const M of r) g[M] = lt(h[M], s);
    return g;
  }), [
    m,
    s,
    r
  ]), A = d.useMemo(() => r.map((c, h) => W(h, j)), [j, r]), N = Z(i, D), T = d.useMemo(() => ({ height: N }), [N]), k = d.useCallback((c, h) => {
    l && n?.({
      componentId: o,
      componentType: "chart",
      action: "click",
      value: {
        label: h ?? c[f],
        ...c
      },
      timestamp: Date.now()
    });
  }, [
    l,
    n,
    o,
    f
  ]), F = d.useCallback((c) => {
    k(E(c) ?? y(c));
  }, [k]), I = d.useCallback((c, h) => {
    const g = E(h);
    g && k(g);
  }, [k]), O = d.useMemo(() => ({
    r: 6,
    cursor: l ? "pointer" : void 0,
    onClick: I
  }), [I, l]), R = u ? `${u} - ${s} chart with ${p.length} data points` : `${s} chart with ${p.length} data points`;
  return p.length === 0 ? /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "ai-chart",
    role: "img",
    "aria-label": u ? `${u} - No data available` : "Chart - No data available",
    className: $("flex items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground", e),
    style: T,
    children: "No data available"
  }) : /* @__PURE__ */ (0, t.jsxs)("div", {
    "data-slot": "ai-chart",
    role: "img",
    "aria-label": R,
    className: $("flex flex-col gap-2", e),
    children: [u && /* @__PURE__ */ (0, t.jsx)("h3", {
      className: "text-sm font-medium text-foreground",
      children: u
    }), /* @__PURE__ */ (0, t.jsx)("div", {
      style: T,
      children: /* @__PURE__ */ (0, t.jsx)(K, {
        width: "100%",
        height: "100%",
        minWidth: 0,
        initialDimension: {
          width: 1,
          height: 1
        },
        children: /* @__PURE__ */ (0, t.jsx)(ct, {
          type: s,
          chartData: p,
          xKey: f,
          yKeys: r,
          seriesColors: A,
          colors: j,
          interactive: l,
          activeDot: O,
          onBarClick: F,
          onDatumClick: k
        })
      })
    })]
  });
}
dt.displayName = "AIChart";
export {
  dt as t
};

//# sourceMappingURL=AIChart.js.map