import { a as _ } from "./rolldown-runtime.js";
import { i as R, t as z } from "./vendor/react.js";
import { n as g } from "./utils.js";
import { r as A } from "./interaction-context.js";
import { t as j } from "./checkbox.js";
import { a as $, i as q, n as S, o as y, r as k, t as H } from "./table2.js";
var x = /* @__PURE__ */ _(R(), 1), t = z();
function v(n, o, b) {
  if (n.id !== void 0) {
    const a = String(n.id);
    if (a) return a;
  }
  if (o.length > 0) {
    const a = o[0].key, r = String(n[a] ?? "");
    if (r) return r;
  }
  return `row-${b + 1}`;
}
function M({ schema: n, className: o }) {
  const { onInteraction: b } = A(), [a, r] = x.useState(/* @__PURE__ */ new Set()), { id: w, title: u, columns: c, data: d, selectable: p = !1 } = n, s = x.useMemo(() => d.map((e, h) => v(e, c, h)), [d, c]), m = x.useCallback((e) => {
    b?.({
      componentId: w,
      componentType: "table",
      action: "select",
      value: { selectedRows: e },
      timestamp: Date.now()
    });
  }, [w, b]), C = x.useCallback((e, h) => {
    r((i) => {
      const l = new Set(i);
      return h ? l.add(e) : l.delete(e), m(Array.from(l)), l;
    });
  }, [m]), I = x.useCallback((e) => {
    e ? (r(new Set(s)), m(s)) : (r(/* @__PURE__ */ new Set()), m([]));
  }, [s, m]), N = s.length > 0 && a.size === s.length, T = a.size > 0 && a.size < s.length;
  return !d || d.length === 0 ? /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "ai-table",
    role: "status",
    className: g("flex items-center justify-center rounded-lg border border-border bg-muted p-8 text-muted-foreground", o),
    children: "No data available"
  }) : /* @__PURE__ */ (0, t.jsxs)("div", {
    "data-slot": "ai-table",
    className: g("flex flex-col gap-2", o),
    children: [
      u && /* @__PURE__ */ (0, t.jsx)("h3", {
        className: "text-sm font-medium text-foreground",
        children: u
      }),
      p && /* @__PURE__ */ (0, t.jsx)("div", {
        className: "sr-only",
        "aria-live": "polite",
        "aria-atomic": "true",
        children: a.size > 0 ? `${a.size} of ${s.length} rows selected` : "No rows selected"
      }),
      /* @__PURE__ */ (0, t.jsxs)($, {
        "aria-label": u ?? "Interactive data table",
        children: [/* @__PURE__ */ (0, t.jsx)(q, { children: /* @__PURE__ */ (0, t.jsxs)(y, { children: [p && /* @__PURE__ */ (0, t.jsx)(k, {
          className: "w-[40px]",
          children: /* @__PURE__ */ (0, t.jsx)(j, {
            checked: N,
            indeterminate: T,
            onCheckedChange: I,
            "aria-label": "Select all rows"
          })
        }), c.map((e) => /* @__PURE__ */ (0, t.jsx)(k, {
          style: { width: typeof e.width == "number" ? `${e.width}px` : e.width },
          children: e.label
        }, e.key))] }) }), /* @__PURE__ */ (0, t.jsx)(H, { children: d.map((e, h) => {
          const i = v(e, c, h), l = a.has(i);
          return /* @__PURE__ */ (0, t.jsxs)(y, {
            "data-state": l ? "selected" : void 0,
            className: "transition-colors",
            children: [p && /* @__PURE__ */ (0, t.jsx)(S, { children: /* @__PURE__ */ (0, t.jsx)(j, {
              checked: l,
              onCheckedChange: (f) => C(i, f === !0),
              "aria-label": `Select row ${i}`
            }) }), c.map((f) => /* @__PURE__ */ (0, t.jsx)(S, { children: String(e[f.key] ?? "") }, f.key))]
          }, i);
        }) })]
      })
    ]
  });
}
M.displayName = "AITable";
export {
  M as t
};

//# sourceMappingURL=AITable.js.map