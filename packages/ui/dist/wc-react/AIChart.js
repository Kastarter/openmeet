import { A as D, C as S, S as z, T as H, _ as V, b as Y, g as U, h as G, j as A, p as X, tt as q, v as T, x as J, y as I } from "./vendor/recharts.js";
import { f as R } from "./_shared.js";
import { a as K, i as Q, n as Z, o as tt } from "./chart-data.js";
import { r as at } from "./interaction-context.js";
import * as d from "react";
import { jsx as a, jsxs as b } from "react/jsx-runtime";
var et = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)"
], W = 300, k = {
  fill: "var(--muted-foreground)",
  fontSize: 12
}, L = {
  backgroundColor: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: "8px"
}, rt = [
  4,
  4,
  0,
  0
];
function it(t) {
  return t ? Array.isArray(t) ? t : [t] : ["value"];
}
function E(t, e) {
  const n = e && e.length > 0 ? e : et;
  return n[t % n.length];
}
function F(t) {
  return t !== null && typeof t == "object" && !Array.isArray(t);
}
function x(t) {
  return F(t) ? t : {};
}
function B(t) {
  const e = x(t).payload;
  if (F(e)) return e;
}
function nt(t, e) {
  const n = t[e];
  return typeof n == "string" ? n : void 0;
}
function ot(t, e) {
  return typeof t != "number" ? t : e === "pie" ? tt(t) : Q(t);
}
function lt({ type: t, chartData: e, xKey: n, yKeys: l, seriesColors: o, colors: h, interactive: f, activeDot: m, onBarClick: y, onDatumClick: g }) {
  const s = d.useMemo(() => Z({
    values: e.flatMap((i) => l.map((r) => i[r])),
    minWidth: 48,
    maxWidth: 112
  }), [e, l]);
  switch (t) {
    case "bar":
      return /* @__PURE__ */ b(U, {
        data: e,
        children: [
          /* @__PURE__ */ a(S, {
            strokeDasharray: "3 3",
            vertical: !1,
            className: "stroke-border"
          }),
          /* @__PURE__ */ a(I, {
            dataKey: n,
            tickLine: !1,
            axisLine: !1,
            tick: k
          }),
          /* @__PURE__ */ a(T, {
            tickLine: !1,
            axisLine: !1,
            tick: k,
            tickMargin: 8,
            width: s
          }),
          /* @__PURE__ */ a(A, { contentStyle: L }),
          l.map((i, r) => /* @__PURE__ */ a(Y, {
            dataKey: i,
            fill: o[r],
            radius: rt,
            cursor: f ? "pointer" : void 0,
            onClick: y,
            children: e.map((p, N) => /* @__PURE__ */ a(D, {
              "data-slot": "ai-chart-bar",
              fill: o[r]
            }, `bar-cell-${i}-${p[n] ?? N}`))
          }, i))
        ]
      });
    case "line":
      return /* @__PURE__ */ b(V, {
        data: e,
        children: [
          /* @__PURE__ */ a(S, {
            strokeDasharray: "3 3",
            vertical: !1,
            className: "stroke-border"
          }),
          /* @__PURE__ */ a(I, {
            dataKey: n,
            tickLine: !1,
            axisLine: !1,
            tick: k
          }),
          /* @__PURE__ */ a(T, {
            tickLine: !1,
            axisLine: !1,
            tick: k,
            tickMargin: 8,
            width: s
          }),
          /* @__PURE__ */ a(A, { contentStyle: L }),
          l.map((i, r) => /* @__PURE__ */ a(z, {
            type: "monotone",
            dataKey: i,
            stroke: o[r],
            strokeWidth: 2,
            dot: {
              fill: o[r],
              r: 4
            },
            activeDot: m
          }, i))
        ]
      });
    case "area":
      return /* @__PURE__ */ b(X, {
        data: e,
        children: [
          /* @__PURE__ */ a(S, {
            strokeDasharray: "3 3",
            vertical: !1,
            className: "stroke-border"
          }),
          /* @__PURE__ */ a(I, {
            dataKey: n,
            tickLine: !1,
            axisLine: !1,
            tick: k
          }),
          /* @__PURE__ */ a(T, {
            tickLine: !1,
            axisLine: !1,
            tick: k,
            tickMargin: 8,
            width: s
          }),
          /* @__PURE__ */ a(A, { contentStyle: L }),
          l.map((i, r) => /* @__PURE__ */ a(J, {
            type: "monotone",
            dataKey: i,
            stroke: o[r],
            fill: o[r],
            fillOpacity: 0.3,
            strokeWidth: 2,
            activeDot: m
          }, i))
        ]
      });
    case "pie":
      return /* @__PURE__ */ b(G, { children: [/* @__PURE__ */ a(H, {
        data: e,
        dataKey: l[0],
        nameKey: n,
        cx: "50%",
        cy: "50%",
        outerRadius: "80%",
        label: ({ name: i }) => i,
        labelLine: !1,
        cursor: f ? "pointer" : void 0,
        onClick: (i) => {
          const r = x(i);
          g(r, nt(r, "name"));
        },
        children: e.map((i, r) => /* @__PURE__ */ a(D, { fill: E(r, h) }, `cell-${i[n] ?? r}`))
      }), /* @__PURE__ */ a(A, { contentStyle: L })] });
    default:
      return null;
  }
}
function st({ schema: t, className: e }) {
  const { onInteraction: n } = at(), { id: l, type: o, title: h, data: f, xKey: m = "name", yKey: y, colors: g, interactive: s = !1, height: i = W } = t, r = d.useMemo(() => it(y), [y]), p = d.useMemo(() => (Array.isArray(f) ? f : []).map((c) => {
    const u = x(c), v = { ...u };
    for (const w of r) v[w] = ot(u[w], o);
    return v;
  }), [
    f,
    o,
    r
  ]), N = d.useMemo(() => r.map((c, u) => E(u, g)), [g, r]), M = K(i, W), _ = d.useMemo(() => ({ height: M }), [M]), C = d.useCallback((c, u) => {
    s && n?.({
      componentId: l,
      componentType: "chart",
      action: "click",
      value: {
        label: u ?? c[m],
        ...c
      },
      timestamp: Date.now()
    });
  }, [
    s,
    n,
    l,
    m
  ]), O = d.useCallback((c) => {
    C(B(c) ?? x(c));
  }, [C]), $ = d.useCallback((c, u) => {
    const v = B(u);
    v && C(v);
  }, [C]), j = d.useMemo(() => ({
    r: 6,
    cursor: s ? "pointer" : void 0,
    onClick: $
  }), [$, s]), P = h ? `${h} - ${o} chart with ${p.length} data points` : `${o} chart with ${p.length} data points`;
  return p.length === 0 ? /* @__PURE__ */ a("div", {
    "data-slot": "ai-chart",
    role: "img",
    "aria-label": h ? `${h} - No data available` : "Chart - No data available",
    className: R("flex items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground", e),
    style: _,
    children: "No data available"
  }) : /* @__PURE__ */ b("div", {
    "data-slot": "ai-chart",
    role: "img",
    "aria-label": P,
    className: R("flex flex-col gap-2", e),
    children: [h && /* @__PURE__ */ a("h3", {
      className: "text-sm font-medium text-foreground",
      children: h
    }), /* @__PURE__ */ a("div", {
      style: _,
      children: /* @__PURE__ */ a(q, {
        width: "100%",
        height: "100%",
        minWidth: 0,
        initialDimension: {
          width: 1,
          height: 1
        },
        children: /* @__PURE__ */ a(lt, {
          type: o,
          chartData: p,
          xKey: m,
          yKeys: r,
          seriesColors: N,
          colors: g,
          interactive: s,
          activeDot: j,
          onBarClick: O,
          onDatumClick: C
        })
      })
    })]
  });
}
st.displayName = "AIChart";
export {
  st as t
};

//# sourceMappingURL=AIChart.js.map