import { et as P, j as A, tt as S } from "./vendor/recharts.js";
import { f as d } from "./_shared.js";
import { t as R } from "./create-safe-context.js";
import * as m from "react";
import { Fragment as E, jsx as s, jsxs as g } from "react/jsx-runtime";
var I = {
  light: "",
  dark: ".dark"
}, M = /^(?:#[\da-fA-F]{3,8}|(?:rgb|hsl|oklch|color-mix)\([^)]+\)|var\(--[a-zA-Z0-9-_]+\)|[a-zA-Z]+)$/, U = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)"
], W = "var(--slate-500)", [O, K] = R("ChartContainer");
function F({ id: n, className: t, children: r, config: e, ...o }) {
  const u = m.useId(), c = `chart-${n || u.replace(/:/g, "")}`, l = m.useMemo(() => ({ config: e }), [e]);
  return /* @__PURE__ */ s(O.Provider, {
    value: l,
    children: /* @__PURE__ */ g("div", {
      "data-slot": "chart",
      "data-chart": c,
      className: d("[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-radial-bar-background-sector]:fill-muted [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border flex aspect-video justify-center text-xs [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-hidden [&_.recharts-sector]:outline-hidden [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-surface]:outline-hidden", t),
      ...o,
      children: [/* @__PURE__ */ s(H, {
        id: c,
        config: e
      }), /* @__PURE__ */ s(S, {
        minWidth: 0,
        initialDimension: {
          width: 1,
          height: 1
        },
        children: r
      })]
    })
  });
}
var H = ({ id: n, config: t }) => {
  const r = m.useMemo(() => Object.entries(t).filter(([, o]) => o.theme || o.color), [t]), e = m.useMemo(() => r.length ? Object.entries(I).map(([o, u]) => `
${u} [data-chart="${n.replace(/["\\]/g, "\\$&")}"] {
${r.map(([c, l]) => {
    const i = l.theme?.[o] || l.color;
    return i && M.test(i) ? `  --color-${c}: ${i};` : null;
  }).filter(Boolean).join(`
`)}
}
`).join(`
`) : "", [r, n]);
  return r.length ? /* @__PURE__ */ s("style", { children: e }) : null;
}, G = A;
function z({ active: n, payload: t, className: r, indicator: e = "dot", hideLabel: o = !1, hideIndicator: u = !1, label: c, labelFormatter: l, labelClassName: i, formatter: v, color: x, nameKey: p, labelKey: _ }) {
  const { config: b } = K(), h = m.useMemo(() => t ? T(t) : [], [t]), k = m.useMemo(() => {
    if (o || !h.length) return null;
    const [a] = h, y = $(b, a, `${_ || a?.dataKey || a?.name || "value"}`), f = !_ && typeof c == "string" ? b[c]?.label || c : y?.label;
    return l ? /* @__PURE__ */ s("div", {
      className: d("font-medium", i),
      children: l(f, h)
    }) : f ? /* @__PURE__ */ s("div", {
      className: d("font-medium", i),
      children: f
    }) : null;
  }, [
    c,
    l,
    h,
    o,
    i,
    b,
    _
  ]);
  if (!n || !h.length) return null;
  const C = h.length === 1 && e !== "dot";
  return /* @__PURE__ */ g("div", {
    className: d("border-border/50 bg-background gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs shadow-xl grid min-w-[8rem] items-start", r),
    children: [C ? null : k, /* @__PURE__ */ s("div", {
      className: "grid gap-1.5",
      children: h.map((a, y) => {
        const f = `${p || a.name || a.dataKey || "value"}`, L = j(a, y, f), N = $(b, a, f), w = x || a.payload?.fill || a.color;
        return /* @__PURE__ */ s("div", {
          className: d("[&>svg]:text-muted-foreground flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5", e === "dot" && "items-center"),
          children: v && a?.value !== void 0 && a.name ? v(a.value, a.name, a, y, a.payload) : /* @__PURE__ */ g(E, { children: [N?.icon ? /* @__PURE__ */ s(N.icon, {}) : !u && /* @__PURE__ */ s("div", {
            className: d("shrink-0 rounded-[2px] border-(--color-border) bg-(--color-bg)", {
              "h-2.5 w-2.5": e === "dot",
              "w-1": e === "line",
              "w-0 border-[1.5px] border-dashed bg-transparent": e === "dashed",
              "my-0.5": C && e === "dashed"
            }),
            style: {
              "--color-bg": w,
              "--color-border": w
            }
          }), /* @__PURE__ */ g("div", {
            className: d("flex flex-1 justify-between leading-none", C ? "items-end" : "items-center"),
            children: [/* @__PURE__ */ g("div", {
              className: "grid gap-1.5",
              children: [C ? k : null, /* @__PURE__ */ s("span", {
                className: "text-muted-foreground",
                children: N?.label || a.name
              })]
            }), a.value !== void 0 && a.value !== null && /* @__PURE__ */ s("span", {
              className: "text-foreground font-mono font-medium tabular-nums",
              children: a.value.toLocaleString()
            })]
          })] })
        }, L);
      })
    })]
  });
}
var J = P;
function D({ className: n, hideIcon: t = !1, payload: r, verticalAlign: e = "bottom", nameKey: o }) {
  const { config: u } = K();
  if (!r?.length) return null;
  const c = T(r);
  return /* @__PURE__ */ s("div", {
    className: d("flex items-center justify-center gap-4", e === "top" ? "pb-3" : "pt-3", n),
    children: c.map((l, i) => {
      const v = `${o || l.dataKey || "value"}`, x = j(l, i, v), p = $(u, l, v);
      return /* @__PURE__ */ g("div", {
        className: d("[&>svg]:text-muted-foreground flex items-center gap-1.5 [&>svg]:h-3 [&>svg]:w-3"),
        children: [p?.icon && !t ? /* @__PURE__ */ s(p.icon, {}) : /* @__PURE__ */ s("div", {
          className: "h-2 w-2 shrink-0 rounded-[2px]",
          style: { backgroundColor: l.color }
        }), p?.label]
      }, x);
    })
  });
}
function T(n) {
  const t = /* @__PURE__ */ new Set(), r = [];
  for (const e of n)
    if (e.type !== "none") {
      if (e.dataKey !== void 0 && e.dataKey !== null) {
        if (t.has(e.dataKey)) continue;
        t.add(e.dataKey);
      }
      r.push(e);
    }
  return r;
}
function j(n, t, r) {
  return n.dataKey !== void 0 && n.dataKey !== null ? `${n.dataKey}` : `${r}-${String(n.name ?? n.value ?? "item")}-${t}`;
}
function $(n, t, r) {
  if (typeof t != "object" || t === null) return;
  const e = "payload" in t && typeof t.payload == "object" && t.payload !== null ? t.payload : void 0;
  let o = r;
  return r in t && typeof t[r] == "string" ? o = t[r] : e && r in e && typeof e[r] == "string" && (o = e[r]), o in n ? n[o] : n[r];
}
F.displayName = "ChartContainer";
z.displayName = "ChartTooltipContent";
D.displayName = "ChartLegendContent";
export {
  D as a,
  J as i,
  U as n,
  G as o,
  F as r,
  z as s,
  W as t
};

//# sourceMappingURL=chart.js.map