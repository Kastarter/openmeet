import { C as U, b, g as F, v as I, y as X } from "./vendor/recharts.js";
import { t as Y } from "./dist.js";
import { f as q } from "./_shared.js";
import { a as J, i as M, n as k, o as Q, r as Z, s as P, t as tt } from "./chart.js";
import { t as at } from "./use-reduced-motion.js";
import { a as et, i as x, r as N, t as rt } from "./LineChart.js";
import { i as it, l as st, n as nt, o as S } from "./chart-data.js";
import * as d from "react";
import { jsx as t, jsxs as f } from "react/jsx-runtime";
var ot = [
  tt,
  k[1],
  k[0]
], lt = Y("relative w-full", {
  variants: { size: {
    sm: "h-40",
    default: "h-60",
    lg: "h-80",
    xl: "h-96"
  } },
  defaultVariants: { size: "default" }
});
function ct({ data: l, series: a, showYAxis: y = !0, showXAxis: L = !0, yAxisLabel: g, xAxisLabel: m, legendPosition: h = "none", yAxisTicks: p, yAxisFormat: u = (i) => i.toLocaleString(), barMode: e = "stacked", barRadius: R = 4, barGap: T = 0.2, barGroupGap: B = 4, showTooltip: A = !0, size: H, className: O, "aria-label": _, ...w }) {
  const i = at(), { highlightedSeries: C, setHighlightedSeries: v, getOpacity: G, dimTransition: j } = et(i), z = d.useMemo(() => st(l, a), [l, a]), r = S(R, 4), D = S(T, 0.2), E = it(B, 4), W = d.useMemo(() => nt({
    data: l,
    series: a,
    ticks: p,
    formatter: u,
    includeSeriesTotals: e === "stacked",
    minWidth: 48,
    maxWidth: 112
  }), [
    e,
    l,
    a,
    u,
    p
  ]), V = d.useMemo(() => {
    const s = e === "stacked" ? ot : rt, c = {};
    for (const [n, o] of a.entries()) {
      const K = x(o.id);
      c[K] = {
        label: o.label,
        color: o.color || s[n % s.length]
      };
    }
    return c;
  }, [a, e]), $ = d.useMemo(() => e === "stacked" ? [...a].reverse() : a, [e, a]);
  return /* @__PURE__ */ t("div", {
    "data-slot": "bar-chart",
    className: q(lt({ size: H }), O),
    role: "img",
    "aria-label": _ || "Bar chart",
    ...w,
    children: /* @__PURE__ */ f("div", {
      className: "flex h-full gap-1",
      children: [g && /* @__PURE__ */ t("div", {
        className: "flex items-center justify-center pb-6",
        children: /* @__PURE__ */ t("span", {
          className: "text-xs font-medium text-muted-foreground whitespace-nowrap",
          style: {
            writingMode: "vertical-rl",
            transform: "rotate(180deg)"
          },
          children: g
        })
      }), /* @__PURE__ */ f("div", {
        className: "flex-1 flex flex-col min-w-0",
        children: [
          h === "top" && /* @__PURE__ */ t("div", {
            className: "flex justify-end pb-2",
            children: /* @__PURE__ */ t(N, {
              series: a,
              position: "top",
              onSeriesHover: v,
              highlightedSeries: C
            })
          }),
          /* @__PURE__ */ f("div", {
            className: "flex-1 flex",
            children: [/* @__PURE__ */ t(Z, {
              config: V,
              className: "flex-1 min-h-0 aspect-auto",
              children: /* @__PURE__ */ f(F, {
                data: z,
                barCategoryGap: `${D * 100}%`,
                barGap: e === "grouped" ? E : 0,
                margin: {
                  top: 8,
                  right: 8,
                  bottom: m ? 20 : 0,
                  left: 0
                },
                children: [
                  /* @__PURE__ */ t(U, {
                    strokeDasharray: "0",
                    vertical: !1,
                    className: "stroke-border"
                  }),
                  L && /* @__PURE__ */ t(X, {
                    dataKey: "label",
                    tickLine: !1,
                    axisLine: !1,
                    tickMargin: 8,
                    tick: {
                      fill: "var(--muted-foreground)",
                      fontSize: 12
                    }
                  }),
                  y && /* @__PURE__ */ t(I, {
                    tickLine: !1,
                    axisLine: !1,
                    tickMargin: 8,
                    tick: {
                      fill: "var(--muted-foreground)",
                      fontSize: 12
                    },
                    tickFormatter: u,
                    ticks: p,
                    width: W
                  }),
                  A && /* @__PURE__ */ t(Q, {
                    content: /* @__PURE__ */ t(P, {}),
                    cursor: i ? !1 : { fill: "var(--muted)" }
                  }),
                  h !== "none" && /* @__PURE__ */ t(M, { content: /* @__PURE__ */ t(J, {}) }),
                  $.map((s, c) => {
                    const n = x(s.id), o = e === "stacked" && c === a.length - 1;
                    return /* @__PURE__ */ t(b, {
                      dataKey: n,
                      stackId: e === "stacked" ? "stack" : void 0,
                      fill: `var(--color-${n})`,
                      radius: e === "stacked" ? o ? [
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
                      opacity: G(s.id),
                      style: j,
                      isAnimationActive: !i
                    }, n);
                  })
                ]
              })
            }), h === "right" && /* @__PURE__ */ t("div", {
              className: "ps-3 flex items-start pt-2",
              children: /* @__PURE__ */ t(N, {
                series: a,
                position: "right",
                onSeriesHover: v,
                highlightedSeries: C
              })
            })]
          }),
          m && /* @__PURE__ */ t("div", {
            className: "flex justify-center pt-2",
            children: /* @__PURE__ */ t("span", {
              className: "text-xs font-medium text-muted-foreground",
              children: m
            })
          })
        ]
      })]
    })
  });
}
ct.displayName = "BarChart";
export {
  ct as t
};

//# sourceMappingURL=BarChart.js.map