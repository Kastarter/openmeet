/* Modified by OpenMeet contributors, 2026: rebrand. See packages/ui/NOTICE. */
import { a as L } from "./rolldown-runtime.js";
import { i as u, t as Z } from "./vendor/react.js";
import { n as f } from "./utils.js";
var p = /* @__PURE__ */ L(u(), 1), l = Z(), h = {
  mark: {
    viewBox: "4 5 56 56",
    aspectRatio: 1,
    paths: [{
        d: "M51.73 24.82A21 21 0 0 1 26.57 52.28L12 56L11.72 37.43A21 21 0 0 1 39.18 12.27",
        fill: "none",
        stroke: "currentColor",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        strokeWidth: 8
      }, {
        d: "M37.5 32A5.5 5.5 0 1 1 26.5 32A5.5 5.5 0 1 1 37.5 32Z",
        fill: "currentColor"
      }]
  },
  "saudi-riyal": {
    viewBox: "0 0 24 24",
    aspectRatio: 1,
    paths: [{
      d: "M20 10L4 13.5M2.97803 19.351L8.52703 17.988C8.95999 17.8699 9.34067 17.6097 9.60784 17.2491C9.87501 16.8885 10.0131 16.4486 10 16V2M14.5 4V15.22C14.5 15.3719 14.5347 15.5218 14.6013 15.6583C14.6679 15.7948 14.7648 15.9143 14.8845 16.0078C15.0042 16.1013 15.1436 16.1663 15.2922 16.1979C15.4408 16.2295 15.5946 16.2268 15.742 16.19L20 15.2M20 19.5L14.5 20.7",
      stroke: "currentColor",
      strokeWidth: 1.5,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      fill: "none"
    }]
  },
}, C = {
  sm: 16,
  md: 24,
  lg: 32,
  xl: 48,
  "2xl": 96
}, v = p.forwardRef(({ icon: i, size: o = "md", className: V, style: e, "aria-label": r, ...n }, a) => {
  const H = h[i], s = o === "fluid", d = !!r, M = s ? { style: {
    height: "1em",
    width: "auto",
    ...e
  } } : {
    width: Math.round(C[o] * H.aspectRatio),
    height: C[o],
    style: e
  };
  return /* @__PURE__ */ (0, l.jsx)("svg", {
    ref: a,
    ...d ? {
      role: "img",
      "aria-label": r
    } : { "aria-hidden": !0 },
    viewBox: H.viewBox,
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    className: f("shrink-0 transition-colors duration-200", V),
    "data-slot": "icon",
    ...n,
    ...M,
    children: H.paths.map(({ d: t, ...c }) => /* @__PURE__ */ (0, l.jsx)("path", {
      d: t,
      ...c
    }, t))
  });
});
v.displayName = "BrandIcon";
export {
  v as t
};

//# sourceMappingURL=BrandIcon.js.map