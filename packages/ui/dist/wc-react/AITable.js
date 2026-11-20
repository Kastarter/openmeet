import { f as x } from "./_shared.js";
import { r as z } from "./interaction-context.js";
import { t as y } from "./checkbox.js";
import { a as A, i as j, n as k, o as C, r as v, t as H } from "./table2.js";
import * as f from "react";
import { jsx as a, jsxs as u } from "react/jsx-runtime";
function I(i, o, b) {
  if (i.id !== void 0) {
    const t = String(i.id);
    if (t) return t;
  }
  if (o.length > 0) {
    const t = o[0].key, n = String(i[t] ?? "");
    if (n) return n;
  }
  return `row-${b + 1}`;
}
function B({ schema: i, className: o }) {
  const { onInteraction: b } = z(), [t, n] = f.useState(/* @__PURE__ */ new Set()), { id: S, title: w, columns: c, data: d, selectable: g = !1 } = i, l = f.useMemo(() => d.map((e, m) => I(e, c, m)), [d, c]), h = f.useCallback((e) => {
    b?.({
      componentId: S,
      componentType: "table",
      action: "select",
      value: { selectedRows: e },
      timestamp: Date.now()
    });
  }, [S, b]), N = f.useCallback((e, m) => {
    n((r) => {
      const s = new Set(r);
      return m ? s.add(e) : s.delete(e), h(Array.from(s)), s;
    });
  }, [h]), T = f.useCallback((e) => {
    e ? (n(new Set(l)), h(l)) : (n(/* @__PURE__ */ new Set()), h([]));
  }, [l, h]), R = l.length > 0 && t.size === l.length, $ = t.size > 0 && t.size < l.length;
  return !d || d.length === 0 ? /* @__PURE__ */ a("div", {
    "data-slot": "ai-table",
    role: "status",
    className: x("flex items-center justify-center rounded-lg border border-border bg-muted p-8 text-muted-foreground", o),
    children: "No data available"
  }) : /* @__PURE__ */ u("div", {
    "data-slot": "ai-table",
    className: x("flex flex-col gap-2", o),
    children: [
      w && /* @__PURE__ */ a("h3", {
        className: "text-sm font-medium text-foreground",
        children: w
      }),
      g && /* @__PURE__ */ a("div", {
        className: "sr-only",
        "aria-live": "polite",
        "aria-atomic": "true",
        children: t.size > 0 ? `${t.size} of ${l.length} rows selected` : "No rows selected"
      }),
      /* @__PURE__ */ u(A, {
        "aria-label": w ?? "Interactive data table",
        children: [/* @__PURE__ */ a(j, { children: /* @__PURE__ */ u(C, { children: [g && /* @__PURE__ */ a(v, {
          className: "w-[40px]",
          children: /* @__PURE__ */ a(y, {
            checked: R,
            indeterminate: $,
            onCheckedChange: T,
            "aria-label": "Select all rows"
          })
        }), c.map((e) => /* @__PURE__ */ a(v, {
          style: { width: typeof e.width == "number" ? `${e.width}px` : e.width },
          children: e.label
        }, e.key))] }) }), /* @__PURE__ */ a(H, { children: d.map((e, m) => {
          const r = I(e, c, m), s = t.has(r);
          return /* @__PURE__ */ u(C, {
            "data-state": s ? "selected" : void 0,
            className: "transition-colors",
            children: [g && /* @__PURE__ */ a(k, { children: /* @__PURE__ */ a(y, {
              checked: s,
              onCheckedChange: (p) => N(r, p === !0),
              "aria-label": `Select row ${r}`
            }) }), c.map((p) => /* @__PURE__ */ a(k, { children: String(e[p.key] ?? "") }, p.key))]
          }, r);
        }) })]
      })
    ]
  });
}
B.displayName = "AITable";
export {
  B as t
};

//# sourceMappingURL=AITable.js.map