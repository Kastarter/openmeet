import { a as L } from "./rolldown-runtime.js";
import { i as P, t as S } from "./vendor/react.js";
import { et as A, j as E, tt as M } from "./vendor/recharts.js";
import { n as d } from "./utils.js";
import { t as R } from "./create-safe-context.js";
var m = /* @__PURE__ */ L(P(), 1), n = S(), I = {
  light: "",
  dark: ".dark"
}, O = /^(?:#[\da-fA-F]{3,8}|(?:rgb|hsl|oklch|color-mix)\([^)]+\)|var\(--[a-zA-Z0-9-_]+\)|[a-zA-Z]+)$/, G = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)"
], J = "var(--slate-500)", [q, $] = R("ChartContainer");
function H({ id: a, className: r, children: t, config: e, ...o }) {
  const u = m.useId(), c = `chart-${a || u.replace(/:/g, "")}`, l = m.useMemo(() => ({ config: e }), [e]);
  return /* @__PURE__ */ (0, n.jsx)(q.Provider, {
    value: l,
    children: /* @__PURE__ */ (0, n.jsxs)("div", {
      "data-slot": "chart",
      "data-chart": c,
      className: d("[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-radial-bar-background-sector]:fill-muted [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border flex aspect-video justify-center text-xs [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-hidden [&_.recharts-sector]:outline-hidden [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-surface]:outline-hidden", r),
      ...o,
      children: [/* @__PURE__ */ (0, n.jsx)(z, {
        id: c,
        config: e
      }), /* @__PURE__ */ (0, n.jsx)(M, {
        minWidth: 0,
        initialDimension: {
          width: 1,
          height: 1
        },
        children: t
      })]
    })
  });
}
var z = ({ id: a, config: r }) => {
  const t = m.useMemo(() => Object.entries(r).filter(([, o]) => o.theme || o.color), [r]), e = m.useMemo(() => t.length ? Object.entries(I).map(([o, u]) => `
${u} [data-chart="${a.replace(/["\\]/g, "\\$&")}"] {
${t.map(([c, l]) => {
    const i = l.theme?.[o] || l.color;
    return i && O.test(i) ? `  --color-${c}: ${i};` : null;
  }).filter(Boolean).join(`
`)}
}
`).join(`
`) : "", [t, a]);
  return t.length ? /* @__PURE__ */ (0, n.jsx)("style", { children: e }) : null;
}, Q = E;
function D({ active: a, payload: r, className: t, indicator: e = "dot", hideLabel: o = !1, hideIndicator: u = !1, label: c, labelFormatter: l, labelClassName: i, formatter: g, color: b, nameKey: v, labelKey: C }) {
  const { config: p } = $(), h = m.useMemo(() => r ? w(r) : [], [r]), N = m.useMemo(() => {
    if (o || !h.length) return null;
    const [s] = h, j = y(p, s, `${C || s?.dataKey || s?.name || "value"}`), f = !C && typeof c == "string" ? p[c]?.label || c : j?.label;
    return l ? /* @__PURE__ */ (0, n.jsx)("div", {
      className: d("font-medium", i),
      children: l(f, h)
    }) : f ? /* @__PURE__ */ (0, n.jsx)("div", {
      className: d("font-medium", i),
      children: f
    }) : null;
  }, [
    c,
    l,
    h,
    o,
    i,
    p,
    C
  ]);
  if (!a || !h.length) return null;
  const x = h.length === 1 && e !== "dot";
  return /* @__PURE__ */ (0, n.jsxs)("div", {
    className: d("border-border/50 bg-background gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs shadow-xl grid min-w-[8rem] items-start", t),
    children: [x ? null : N, /* @__PURE__ */ (0, n.jsx)("div", {
      className: "grid gap-1.5",
      children: h.map((s, j) => {
        const f = `${v || s.name || s.dataKey || "value"}`, T = K(s, j, f), _ = y(p, s, f), k = b || s.payload?.fill || s.color;
        return /* @__PURE__ */ (0, n.jsx)("div", {
          className: d("[&>svg]:text-muted-foreground flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5", e === "dot" && "items-center"),
          children: g && s?.value !== void 0 && s.name ? g(s.value, s.name, s, j, s.payload) : /* @__PURE__ */ (0, n.jsxs)(n.Fragment, { children: [_?.icon ? /* @__PURE__ */ (0, n.jsx)(_.icon, {}) : !u && /* @__PURE__ */ (0, n.jsx)("div", {
            className: d("shrink-0 rounded-[2px] border-(--color-border) bg-(--color-bg)", {
              "h-2.5 w-2.5": e === "dot",
              "w-1": e === "line",
              "w-0 border-[1.5px] border-dashed bg-transparent": e === "dashed",
              "my-0.5": x && e === "dashed"
            }),
            style: {
              "--color-bg": k,
              "--color-border": k
            }
          }), /* @__PURE__ */ (0, n.jsxs)("div", {
            className: d("flex flex-1 justify-between leading-none", x ? "items-end" : "items-center"),
            children: [/* @__PURE__ */ (0, n.jsxs)("div", {
              className: "grid gap-1.5",
              children: [x ? N : null, /* @__PURE__ */ (0, n.jsx)("span", {
                className: "text-muted-foreground",
                children: _?.label || s.name
              })]
            }), s.value !== void 0 && s.value !== null && /* @__PURE__ */ (0, n.jsx)("span", {
              className: "text-foreground font-mono font-medium tabular-nums",
              children: s.value.toLocaleString()
            })]
          })] })
        }, T);
      })
    })]
  });
}
var X = A;
function F({ className: a, hideIcon: r = !1, payload: t, verticalAlign: e = "bottom", nameKey: o }) {
  const { config: u } = $();
  if (!t?.length) return null;
  const c = w(t);
  return /* @__PURE__ */ (0, n.jsx)("div", {
    className: d("flex items-center justify-center gap-4", e === "top" ? "pb-3" : "pt-3", a),
    children: c.map((l, i) => {
      const g = `${o || l.dataKey || "value"}`, b = K(l, i, g), v = y(u, l, g);
      return /* @__PURE__ */ (0, n.jsxs)("div", {
        className: d("[&>svg]:text-muted-foreground flex items-center gap-1.5 [&>svg]:h-3 [&>svg]:w-3"),
        children: [v?.icon && !r ? /* @__PURE__ */ (0, n.jsx)(v.icon, {}) : /* @__PURE__ */ (0, n.jsx)("div", {
          className: "h-2 w-2 shrink-0 rounded-[2px]",
          style: { backgroundColor: l.color }
        }), v?.label]
      }, b);
    })
  });
}
function w(a) {
  const r = /* @__PURE__ */ new Set(), t = [];
  for (const e of a)
    if (e.type !== "none") {
      if (e.dataKey !== void 0 && e.dataKey !== null) {
        if (r.has(e.dataKey)) continue;
        r.add(e.dataKey);
      }
      t.push(e);
    }
  return t;
}
function K(a, r, t) {
  return a.dataKey !== void 0 && a.dataKey !== null ? `${a.dataKey}` : `${t}-${String(a.name ?? a.value ?? "item")}-${r}`;
}
function y(a, r, t) {
  if (typeof r != "object" || r === null) return;
  const e = "payload" in r && typeof r.payload == "object" && r.payload !== null ? r.payload : void 0;
  let o = t;
  return t in r && typeof r[t] == "string" ? o = r[t] : e && t in e && typeof e[t] == "string" && (o = e[t]), o in a ? a[o] : a[t];
}
H.displayName = "ChartContainer";
D.displayName = "ChartTooltipContent";
F.displayName = "ChartLegendContent";
export {
  F as a,
  X as i,
  G as n,
  Q as o,
  H as r,
  D as s,
  J as t
};

//# sourceMappingURL=chart.js.map