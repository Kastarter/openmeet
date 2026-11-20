import { a as I } from "./rolldown-runtime.js";
import { i as K, t as H } from "./vendor/react.js";
import { C as V, S as q, _ as G, v as F, x as U, y as X } from "./vendor/recharts.js";
import { t as Y } from "./dist.js";
import { n as v } from "./utils.js";
import { a as B, i as J, n as P, o as Q, r as Z, s as tt } from "./chart.js";
import { t as et } from "./use-reduced-motion.js";
import { a as at, c as it, l as rt, n as ot } from "./chart-data.js";
var h = /* @__PURE__ */ I(K(), 1), st = { transition: "opacity 200ms ease-out" };
function nt(i) {
  const [e, l] = (0, h.useState)(null);
  return {
    highlightedSeries: e,
    setHighlightedSeries: l,
    getOpacity: (o) => e && e !== o ? 0.2 : 1,
    dimTransition: i ? void 0 : st
  };
}
var t = H(), p = [...P], lt = Y("relative w-full", {
  variants: { size: {
    sm: "h-40",
    default: "h-60",
    lg: "h-80",
    xl: "h-96"
  } },
  defaultVariants: { size: "default" }
}), u = it, $ = ({ series: i, position: e, maxLabelWidth: l, onSeriesHover: n, highlightedSeries: o }) => {
  const c = i.map((r, d) => r.color || p[d % p.length]);
  return /* @__PURE__ */ (0, t.jsx)("ul", {
    className: v("flex gap-3 overflow-hidden list-none m-0 p-0", e === "top" ? "justify-center flex-wrap" : "flex-col"),
    children: i.map((r, d) => {
      const m = !o || o === r.id;
      return /* @__PURE__ */ (0, t.jsxs)("li", {
        className: v("flex items-center gap-2 min-w-0 transition-opacity duration-200 ease-smooth motion-reduce:transition-none", !n && "hover:opacity-80"),
        style: n ? { opacity: m ? 1 : 0.35 } : void 0,
        onMouseEnter: () => n?.(r.id),
        onMouseLeave: () => n?.(null),
        children: [/* @__PURE__ */ (0, t.jsx)("div", {
          className: "size-2 rounded-full shrink-0",
          style: { backgroundColor: c[d] }
        }), /* @__PURE__ */ (0, t.jsx)("span", {
          className: "text-sm text-muted-foreground truncate",
          style: { maxWidth: l ?? 120 },
          title: r.label,
          children: r.label
        })]
      }, r.id);
    })
  });
};
function ct({ cx: i = 0, cy: e = 0, stroke: l, fill: n }) {
  const o = l || n || "currentColor";
  return /* @__PURE__ */ (0, t.jsxs)("g", { children: [/* @__PURE__ */ (0, t.jsx)("circle", {
    cx: i,
    cy: e,
    r: 10,
    fill: o,
    fillOpacity: 0.15
  }), /* @__PURE__ */ (0, t.jsx)("circle", {
    cx: i,
    cy: e,
    r: 5,
    fill: o,
    stroke: "var(--background)",
    strokeWidth: 2
  })] });
}
function dt({ data: i, series: e, showYAxis: l = !0, showXAxis: n = !0, yAxisLabel: o, xAxisLabel: c, legendPosition: r = "none", yAxisTicks: d, yAxisFormat: m = (f) => f.toLocaleString(), showArea: g = !0, strokeWidth: _ = 2, showDots: L = !1, curveType: M = "smooth", showTooltip: b = !0, size: T, className: O, "aria-label": W, ...w }) {
  const f = et(), j = h.useId().replace(/:/g, ""), { highlightedSeries: y, setHighlightedSeries: C, getOpacity: k, dimTransition: N } = nt(f), z = h.useMemo(() => rt(i, e), [i, e]), D = at(_, 2), A = h.useMemo(() => ot({
    data: i,
    series: e,
    ticks: d,
    formatter: m,
    minWidth: 48,
    maxWidth: 112
  }), [
    i,
    e,
    m,
    d
  ]), R = h.useMemo(() => {
    const s = {};
    for (const [a, x] of e.entries()) {
      const E = u(x.id);
      s[E] = {
        label: x.label,
        color: x.color || p[a % p.length]
      };
    }
    return s;
  }, [e]), S = M === "smooth" ? "monotone" : "linear";
  return /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "line-chart",
    className: v(lt({ size: T }), O),
    role: "img",
    "aria-label": W || "Line chart",
    ...w,
    children: /* @__PURE__ */ (0, t.jsxs)("div", {
      className: "flex h-full gap-1",
      children: [o && /* @__PURE__ */ (0, t.jsx)("div", {
        className: "flex items-center justify-center pb-6",
        children: /* @__PURE__ */ (0, t.jsx)("span", {
          className: "text-xs font-medium text-muted-foreground whitespace-nowrap",
          style: {
            writingMode: "vertical-rl",
            transform: "rotate(180deg)"
          },
          children: o
        })
      }), /* @__PURE__ */ (0, t.jsxs)("div", {
        className: "flex-1 flex flex-col min-w-0",
        children: [
          r === "top" && /* @__PURE__ */ (0, t.jsx)("div", {
            className: "flex justify-end pb-2",
            children: /* @__PURE__ */ (0, t.jsx)($, {
              series: e,
              position: "top",
              onSeriesHover: C,
              highlightedSeries: y
            })
          }),
          /* @__PURE__ */ (0, t.jsxs)("div", {
            className: "flex-1 flex",
            children: [/* @__PURE__ */ (0, t.jsx)(Z, {
              config: R,
              className: "flex-1 min-h-0 aspect-auto",
              children: /* @__PURE__ */ (0, t.jsxs)(G, {
                data: z,
                margin: {
                  top: 8,
                  right: 8,
                  bottom: c ? 20 : 0,
                  left: 0
                },
                children: [
                  /* @__PURE__ */ (0, t.jsx)(V, {
                    strokeDasharray: "0",
                    vertical: !1,
                    className: "stroke-border"
                  }),
                  n && /* @__PURE__ */ (0, t.jsx)(X, {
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
                  l && /* @__PURE__ */ (0, t.jsx)(F, {
                    tickLine: !1,
                    axisLine: !1,
                    tickMargin: 8,
                    tick: {
                      fill: "var(--muted-foreground)",
                      fontSize: 12
                    },
                    tickFormatter: m,
                    ticks: d,
                    width: A
                  }),
                  b && /* @__PURE__ */ (0, t.jsx)(Q, {
                    content: /* @__PURE__ */ (0, t.jsx)(tt, {}),
                    cursor: f ? !1 : { stroke: "var(--border)" }
                  }),
                  r !== "none" && /* @__PURE__ */ (0, t.jsx)(J, { content: /* @__PURE__ */ (0, t.jsx)(B, {}) }),
                  g && e.map((s) => {
                    const a = u(s.id);
                    return /* @__PURE__ */ (0, t.jsx)("defs", { children: /* @__PURE__ */ (0, t.jsxs)("linearGradient", {
                      id: `fill-${j}-${a}`,
                      x1: "0",
                      y1: "0",
                      x2: "0",
                      y2: "1",
                      children: [/* @__PURE__ */ (0, t.jsx)("stop", {
                        offset: "0%",
                        stopColor: `var(--color-${a})`,
                        stopOpacity: 0.2
                      }), /* @__PURE__ */ (0, t.jsx)("stop", {
                        offset: "100%",
                        stopColor: `var(--color-${a})`,
                        stopOpacity: 0.02
                      })]
                    }) }, `gradient-${a}`);
                  }),
                  g && e.map((s) => {
                    const a = u(s.id);
                    return /* @__PURE__ */ (0, t.jsx)(U, {
                      id: `area-${a}`,
                      dataKey: a,
                      type: S,
                      fill: `url(#fill-${j}-${a})`,
                      stroke: "none",
                      opacity: k(s.id),
                      style: N,
                      isAnimationActive: !f
                    }, `area-${a}`);
                  }),
                  e.map((s) => {
                    const a = u(s.id);
                    return /* @__PURE__ */ (0, t.jsx)(q, {
                      id: `line-${a}`,
                      dataKey: a,
                      type: S,
                      stroke: `var(--color-${a})`,
                      strokeWidth: D,
                      dot: L ? {
                        fill: `var(--color-${a})`,
                        r: 4
                      } : !1,
                      activeDot: /* @__PURE__ */ (0, t.jsx)(ct, {}),
                      opacity: k(s.id),
                      style: N,
                      isAnimationActive: !f
                    }, `line-${a}`);
                  })
                ]
              })
            }), r === "right" && /* @__PURE__ */ (0, t.jsx)("div", {
              className: "ps-3 flex items-start pt-2",
              children: /* @__PURE__ */ (0, t.jsx)($, {
                series: e,
                position: "right",
                onSeriesHover: C,
                highlightedSeries: y
              })
            })]
          }),
          c && /* @__PURE__ */ (0, t.jsx)("div", {
            className: "flex justify-center pt-2",
            children: /* @__PURE__ */ (0, t.jsx)("span", {
              className: "text-xs font-medium text-muted-foreground",
              children: c
            })
          })
        ]
      })]
    })
  });
}
dt.displayName = "LineChart";
export {
  nt as a,
  u as i,
  dt as n,
  $ as r,
  p as t
};

//# sourceMappingURL=LineChart.js.map