import { a as U } from "./rolldown-runtime.js";
import { i as $, t as b } from "./vendor/react.js";
import { C as q, b as F, g as I, v as M, y as X } from "./vendor/recharts.js";
import { t as Y } from "./dist.js";
import { n as J } from "./utils.js";
import { a as Q, i as Z, n as v, o as P, r as tt, s as et, t as at } from "./chart.js";
import { t as rt } from "./use-reduced-motion.js";
import { a as st, i as j, r as C, t as it } from "./LineChart.js";
import { i as nt, l as ot, n as lt, o as k } from "./chart-data.js";
var m = /* @__PURE__ */ U($(), 1), t = b(), ct = [
  at,
  v[1],
  v[0]
], mt = Y("relative w-full", {
  variants: { size: {
    sm: "h-40",
    default: "h-60",
    lg: "h-80",
    xl: "h-96"
  } },
  defaultVariants: { size: "default" }
});
function dt({ data: l, series: e, showYAxis: N = !0, showXAxis: _ = !0, yAxisLabel: p, xAxisLabel: d, legendPosition: f = "none", yAxisTicks: h, yAxisFormat: u = (s) => s.toLocaleString(), barMode: a = "stacked", barRadius: S = 4, barGap: y = 0.2, barGroupGap: L = 4, showTooltip: R = !0, size: T, className: B, "aria-label": A, ...H }) {
  const s = rt(), { highlightedSeries: x, setHighlightedSeries: g, getOpacity: O, dimTransition: w } = st(s), E = m.useMemo(() => ot(l, e), [l, e]), r = k(S, 4), G = k(y, 0.2), z = nt(L, 4), D = m.useMemo(() => lt({
    data: l,
    series: e,
    ticks: h,
    formatter: u,
    includeSeriesTotals: a === "stacked",
    minWidth: 48,
    maxWidth: 112
  }), [
    a,
    l,
    e,
    u,
    h
  ]), W = m.useMemo(() => {
    const i = a === "stacked" ? ct : it, c = {};
    for (const [n, o] of e.entries()) {
      const K = j(o.id);
      c[K] = {
        label: o.label,
        color: o.color || i[n % i.length]
      };
    }
    return c;
  }, [e, a]), V = m.useMemo(() => a === "stacked" ? [...e].reverse() : e, [a, e]);
  return /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "bar-chart",
    className: J(mt({ size: T }), B),
    role: "img",
    "aria-label": A || "Bar chart",
    ...H,
    children: /* @__PURE__ */ (0, t.jsxs)("div", {
      className: "flex h-full gap-1",
      children: [p && /* @__PURE__ */ (0, t.jsx)("div", {
        className: "flex items-center justify-center pb-6",
        children: /* @__PURE__ */ (0, t.jsx)("span", {
          className: "text-xs font-medium text-muted-foreground whitespace-nowrap",
          style: {
            writingMode: "vertical-rl",
            transform: "rotate(180deg)"
          },
          children: p
        })
      }), /* @__PURE__ */ (0, t.jsxs)("div", {
        className: "flex-1 flex flex-col min-w-0",
        children: [
          f === "top" && /* @__PURE__ */ (0, t.jsx)("div", {
            className: "flex justify-end pb-2",
            children: /* @__PURE__ */ (0, t.jsx)(C, {
              series: e,
              position: "top",
              onSeriesHover: g,
              highlightedSeries: x
            })
          }),
          /* @__PURE__ */ (0, t.jsxs)("div", {
            className: "flex-1 flex",
            children: [/* @__PURE__ */ (0, t.jsx)(tt, {
              config: W,
              className: "flex-1 min-h-0 aspect-auto",
              children: /* @__PURE__ */ (0, t.jsxs)(I, {
                data: E,
                barCategoryGap: `${G * 100}%`,
                barGap: a === "grouped" ? z : 0,
                margin: {
                  top: 8,
                  right: 8,
                  bottom: d ? 20 : 0,
                  left: 0
                },
                children: [
                  /* @__PURE__ */ (0, t.jsx)(q, {
                    strokeDasharray: "0",
                    vertical: !1,
                    className: "stroke-border"
                  }),
                  _ && /* @__PURE__ */ (0, t.jsx)(X, {
                    dataKey: "label",
                    tickLine: !1,
                    axisLine: !1,
                    tickMargin: 8,
                    tick: {
                      fill: "var(--muted-foreground)",
                      fontSize: 12
                    }
                  }),
                  N && /* @__PURE__ */ (0, t.jsx)(M, {
                    tickLine: !1,
                    axisLine: !1,
                    tickMargin: 8,
                    tick: {
                      fill: "var(--muted-foreground)",
                      fontSize: 12
                    },
                    tickFormatter: u,
                    ticks: h,
                    width: D
                  }),
                  R && /* @__PURE__ */ (0, t.jsx)(P, {
                    content: /* @__PURE__ */ (0, t.jsx)(et, {}),
                    cursor: s ? !1 : { fill: "var(--muted)" }
                  }),
                  f !== "none" && /* @__PURE__ */ (0, t.jsx)(Z, { content: /* @__PURE__ */ (0, t.jsx)(Q, {}) }),
                  V.map((i, c) => {
                    const n = j(i.id), o = a === "stacked" && c === e.length - 1;
                    return /* @__PURE__ */ (0, t.jsx)(F, {
                      dataKey: n,
                      stackId: a === "stacked" ? "stack" : void 0,
                      fill: `var(--color-${n})`,
                      radius: a === "stacked" ? o ? [
                        r,
                        r,
                        0,
                        0
                      ] : [
                        0,
                        0,
                        0,
                        0
                      ] : [
                        r,
                        r,
                        r,
                        r
                      ],
                      opacity: O(i.id),
                      style: w,
                      isAnimationActive: !s
                    }, n);
                  })
                ]
              })
            }), f === "right" && /* @__PURE__ */ (0, t.jsx)("div", {
              className: "ps-3 flex items-start pt-2",
              children: /* @__PURE__ */ (0, t.jsx)(C, {
                series: e,
                position: "right",
                onSeriesHover: g,
                highlightedSeries: x
              })
            })]
          }),
          d && /* @__PURE__ */ (0, t.jsx)("div", {
            className: "flex justify-center pt-2",
            children: /* @__PURE__ */ (0, t.jsx)("span", {
              className: "text-xs font-medium text-muted-foreground",
              children: d
            })
          })
        ]
      })]
    })
  });
}
dt.displayName = "BarChart";
export {
  dt as t
};

//# sourceMappingURL=BarChart.js.map