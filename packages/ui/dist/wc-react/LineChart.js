import { C as E, S as H, _ as V, v as G, x as F, y as U } from "./vendor/recharts.js";
import { t as X } from "./dist.js";
import { f as y } from "./_shared.js";
import { a as Y, i as q, n as B, o as J, r as P, s as Q } from "./chart.js";
import { t as Z } from "./use-reduced-motion.js";
import { a as tt, c as et, l as at, n as it } from "./chart-data.js";
import * as u from "react";
import { useState as rt } from "react";
import { jsx as t, jsxs as f } from "react/jsx-runtime";
var ot = { transition: "opacity 200ms ease-out" };
function nt(i) {
  const [e, s] = rt(null);
  return {
    highlightedSeries: e,
    setHighlightedSeries: s,
    getOpacity: (o) => e && e !== o ? 0.2 : 1,
    dimTransition: i ? void 0 : ot
  };
}
var g = [...B], lt = X("relative w-full", {
  variants: { size: {
    sm: "h-40",
    default: "h-60",
    lg: "h-80",
    xl: "h-96"
  } },
  defaultVariants: { size: "default" }
}), p = et, b = ({ series: i, position: e, maxLabelWidth: s, onSeriesHover: l, highlightedSeries: o }) => {
  const c = i.map((r, d) => r.color || g[d % g.length]);
  return /* @__PURE__ */ t("ul", {
    className: y("flex gap-3 overflow-hidden list-none m-0 p-0", e === "top" ? "justify-center flex-wrap" : "flex-col"),
    children: i.map((r, d) => {
      const h = !o || o === r.id;
      return /* @__PURE__ */ f("li", {
        className: y("flex items-center gap-2 min-w-0 transition-opacity duration-200 ease-smooth motion-reduce:transition-none", !l && "hover:opacity-80"),
        style: l ? { opacity: h ? 1 : 0.35 } : void 0,
        onMouseEnter: () => l?.(r.id),
        onMouseLeave: () => l?.(null),
        children: [/* @__PURE__ */ t("div", {
          className: "size-2 rounded-full shrink-0",
          style: { backgroundColor: c[d] }
        }), /* @__PURE__ */ t("span", {
          className: "text-sm text-muted-foreground truncate",
          style: { maxWidth: s ?? 120 },
          title: r.label,
          children: r.label
        })]
      }, r.id);
    })
  });
};
function st({ cx: i = 0, cy: e = 0, stroke: s, fill: l }) {
  const o = s || l || "currentColor";
  return /* @__PURE__ */ f("g", { children: [/* @__PURE__ */ t("circle", {
    cx: i,
    cy: e,
    r: 10,
    fill: o,
    fillOpacity: 0.15
  }), /* @__PURE__ */ t("circle", {
    cx: i,
    cy: e,
    r: 5,
    fill: o,
    stroke: "var(--background)",
    strokeWidth: 2
  })] });
}
function ct({ data: i, series: e, showYAxis: s = !0, showXAxis: l = !0, yAxisLabel: o, xAxisLabel: c, legendPosition: r = "none", yAxisTicks: d, yAxisFormat: h = (m) => m.toLocaleString(), showArea: C = !0, strokeWidth: M = 2, showDots: T = !1, curveType: O = "smooth", showTooltip: W = !0, size: w, className: z, "aria-label": D, ...R }) {
  const m = Z(), x = u.useId().replace(/:/g, ""), { highlightedSeries: k, setHighlightedSeries: N, getOpacity: $, dimTransition: S } = nt(m), j = u.useMemo(() => at(i, e), [i, e]), A = tt(M, 2), I = u.useMemo(() => it({
    data: i,
    series: e,
    ticks: d,
    formatter: h,
    minWidth: 48,
    maxWidth: 112
  }), [
    i,
    e,
    h,
    d
  ]), K = u.useMemo(() => {
    const n = {};
    for (const [a, v] of e.entries()) {
      const _ = p(v.id);
      n[_] = {
        label: v.label,
        color: v.color || g[a % g.length]
      };
    }
    return n;
  }, [e]), L = O === "smooth" ? "monotone" : "linear";
  return /* @__PURE__ */ t("div", {
    "data-slot": "line-chart",
    className: y(lt({ size: w }), z),
    role: "img",
    "aria-label": D || "Line chart",
    ...R,
    children: /* @__PURE__ */ f("div", {
      className: "flex h-full gap-1",
      children: [o && /* @__PURE__ */ t("div", {
        className: "flex items-center justify-center pb-6",
        children: /* @__PURE__ */ t("span", {
          className: "text-xs font-medium text-muted-foreground whitespace-nowrap",
          style: {
            writingMode: "vertical-rl",
            transform: "rotate(180deg)"
          },
          children: o
        })
      }), /* @__PURE__ */ f("div", {
        className: "flex-1 flex flex-col min-w-0",
        children: [
          r === "top" && /* @__PURE__ */ t("div", {
            className: "flex justify-end pb-2",
            children: /* @__PURE__ */ t(b, {
              series: e,
              position: "top",
              onSeriesHover: N,
              highlightedSeries: k
            })
          }),
          /* @__PURE__ */ f("div", {
            className: "flex-1 flex",
            children: [/* @__PURE__ */ t(P, {
              config: K,
              className: "flex-1 min-h-0 aspect-auto",
              children: /* @__PURE__ */ f(V, {
                data: j,
                margin: {
                  top: 8,
                  right: 8,
                  bottom: c ? 20 : 0,
                  left: 0
                },
                children: [
                  /* @__PURE__ */ t(E, {
                    strokeDasharray: "0",
                    vertical: !1,
                    className: "stroke-border"
                  }),
                  l && /* @__PURE__ */ t(U, {
                    dataKey: "label",
                    tickLine: !1,
                    axisLine: !1,
                    tickMargin: 8,
                    tick: {
                      fill: "var(--muted-foreground)",
                      fontSize: 12
                    },
                    label: c ? {
                      value: c,
                      position: "bottom",
                      offset: 0,
                      style: {
                        fill: "var(--muted-foreground)",
                        fontSize: 12
                      }
                    } : void 0
                  }),
                  s && /* @__PURE__ */ t(G, {
                    tickLine: !1,
                    axisLine: !1,
                    tickMargin: 8,
                    tick: {
                      fill: "var(--muted-foreground)",
                      fontSize: 12
                    },
                    tickFormatter: h,
                    ticks: d,
                    width: I
                  }),
                  W && /* @__PURE__ */ t(J, {
                    content: /* @__PURE__ */ t(Q, {}),
                    cursor: m ? !1 : { stroke: "var(--border)" }
                  }),
                  r !== "none" && /* @__PURE__ */ t(q, { content: /* @__PURE__ */ t(Y, {}) }),
                  C && e.map((n) => {
                    const a = p(n.id);
                    return /* @__PURE__ */ t("defs", { children: /* @__PURE__ */ f("linearGradient", {
                      id: `fill-${x}-${a}`,
                      x1: "0",
                      y1: "0",
                      x2: "0",
                      y2: "1",
                      children: [/* @__PURE__ */ t("stop", {
                        offset: "0%",
                        stopColor: `var(--color-${a})`,
                        stopOpacity: 0.2
                      }), /* @__PURE__ */ t("stop", {
                        offset: "100%",
                        stopColor: `var(--color-${a})`,
                        stopOpacity: 0.02
                      })]
                    }) }, `gradient-${a}`);
                  }),
                  C && e.map((n) => {
                    const a = p(n.id);
                    return /* @__PURE__ */ t(F, {
                      id: `area-${a}`,
                      dataKey: a,
                      type: L,
                      fill: `url(#fill-${x}-${a})`,
                      stroke: "none",
                      opacity: $(n.id),
                      style: S,
                      isAnimationActive: !m
                    }, `area-${a}`);
                  }),
                  e.map((n) => {
                    const a = p(n.id);
                    return /* @__PURE__ */ t(H, {
                      id: `line-${a}`,
                      dataKey: a,
                      type: L,
                      stroke: `var(--color-${a})`,
                      strokeWidth: A,
                      dot: T ? {
                        fill: `var(--color-${a})`,
                        r: 4
                      } : !1,
                      activeDot: /* @__PURE__ */ t(st, {}),
                      opacity: $(n.id),
                      style: S,
                      isAnimationActive: !m
                    }, `line-${a}`);
                  })
                ]
              })
            }), r === "right" && /* @__PURE__ */ t("div", {
              className: "ps-3 flex items-start pt-2",
              children: /* @__PURE__ */ t(b, {
                series: e,
                position: "right",
                onSeriesHover: N,
                highlightedSeries: k
              })
            })]
          }),
          c && /* @__PURE__ */ t("div", {
            className: "flex justify-center pt-2",
            children: /* @__PURE__ */ t("span", {
              className: "text-xs font-medium text-muted-foreground",
              children: c
            })
          })
        ]
      })]
    })
  });
}
ct.displayName = "LineChart";
export {
  nt as a,
  p as i,
  ct as n,
  b as r,
  g as t
};

//# sourceMappingURL=LineChart.js.map