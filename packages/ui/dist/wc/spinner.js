import { a as v } from "./rolldown-runtime.js";
import { i as p, t as x } from "./vendor/react.js";
import { t as g } from "./createLucideIcon.js";
import { n as i } from "./utils.js";
var _ = [["path", {
  d: "M21 12a9 9 0 1 1-6.219-8.56",
  key: "13zald"
}]], j = g("loader-circle", _), N = /* @__PURE__ */ v(p(), 1), a = x(), h = N.forwardRef(({ animated: r = !1, focused: t = !1, active: l = !1, disabled: e = !1, borderRadius: o = "rounded-full", className: c, innerClassName: m, children: d }, f) => {
  const n = (t || l || r) && !e, u = n ? 2 : 1.25, s = n;
  return /* @__PURE__ */ (0, a.jsxs)("div", {
    ref: f,
    className: i("relative w-full overflow-hidden transition-all", o, !e && s && "bg-air-400", e && "bg-surface-2", !s && "bg-surface-2", c),
    style: { padding: `${u}px` },
    children: [
      s && !r && /* @__PURE__ */ (0, a.jsx)("div", { className: i("absolute inset-0", o, "bg-linear-to-b from-oasis-300 via-air-400 to-air-600") }),
      r && !e && s && /* @__PURE__ */ (0, a.jsx)("div", {
        className: "absolute inset-0 flex items-center justify-center",
        children: /* @__PURE__ */ (0, a.jsx)("div", {
          className: "aspect-square animate-spin",
          style: {
            animationDuration: "2s",
            width: "max(500%, 500px)",
            background: "conic-gradient(from 0deg, var(--oasis-300), var(--air-400), var(--air-600), var(--oasis-300))"
          }
        })
      }),
      /* @__PURE__ */ (0, a.jsx)("div", {
        className: i("relative bg-background w-full h-full", o, e && "bg-muted", m),
        children: d
      })
    ]
  });
});
h.displayName = "GradientBorder";
function b({ className: r, ...t }) {
  return /* @__PURE__ */ (0, a.jsx)(j, {
    role: "status",
    "aria-label": "Loading",
    className: i("size-4 animate-spin", r),
    ...t
  });
}
b.displayName = "Spinner";
export {
  h as n,
  j as r,
  b as t
};

//# sourceMappingURL=spinner.js.map