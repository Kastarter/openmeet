import { t as v } from "./createLucideIcon.js";
import { f as s } from "./_shared.js";
import * as p from "react";
import { jsx as r, jsxs as g } from "react/jsx-runtime";
var N = [["path", {
  d: "M21 12a9 9 0 1 1-6.219-8.56",
  key: "13zald"
}]], h = v("loader-circle", N), b = p.forwardRef(({ animated: a = !1, focused: t = !1, active: l = !1, disabled: e = !1, borderRadius: o = "rounded-full", className: c, innerClassName: f, children: d }, m) => {
  const n = (t || l || a) && !e, u = n ? 2 : 1.25, i = n;
  return /* @__PURE__ */ g("div", {
    ref: m,
    className: s("relative w-full overflow-hidden transition-all", o, !e && i && "bg-air-400", e && "bg-surface-2", !i && "bg-surface-2", c),
    style: { padding: `${u}px` },
    children: [
      i && !a && /* @__PURE__ */ r("div", { className: s("absolute inset-0", o, "bg-linear-to-b from-oasis-300 via-air-400 to-air-600") }),
      a && !e && i && /* @__PURE__ */ r("div", {
        className: "absolute inset-0 flex items-center justify-center",
        children: /* @__PURE__ */ r("div", {
          className: "aspect-square animate-spin",
          style: {
            animationDuration: "2s",
            width: "max(500%, 500px)",
            background: "conic-gradient(from 0deg, var(--oasis-300), var(--air-400), var(--air-600), var(--oasis-300))"
          }
        })
      }),
      /* @__PURE__ */ r("div", {
        className: s("relative bg-background w-full h-full", o, e && "bg-muted", f),
        children: d
      })
    ]
  });
});
b.displayName = "GradientBorder";
function x({ className: a, ...t }) {
  return /* @__PURE__ */ r(h, {
    role: "status",
    "aria-label": "Loading",
    className: s("size-4 animate-spin", a),
    ...t
  });
}
x.displayName = "Spinner";
export {
  b as n,
  h as r,
  x as t
};

//# sourceMappingURL=spinner.js.map