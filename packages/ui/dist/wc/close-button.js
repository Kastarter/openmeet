import { a as u } from "./rolldown-runtime.js";
import { i as d, t as v } from "./vendor/react.js";
import { t as i } from "./dist.js";
import { t as n } from "./x.js";
import { t as c } from "./Button.js";
import { n as m } from "./utils.js";
var l = /* @__PURE__ */ u(d(), 1), t = v(), f = i("", {
  variants: { size: {
    sm: "",
    md: "",
    lg: ""
  } },
  defaultVariants: { size: "sm" }
}), p = {
  sm: "icon-sm",
  md: "icon",
  lg: "icon-lg"
}, x = l.forwardRef(({ className: a, size: e = "sm", "aria-label": r = "Close", ...s }, o) => /* @__PURE__ */ (0, t.jsxs)(c, {
  ref: o,
  "data-slot": "close-button",
  appearance: "ghost",
  variant: "secondary",
  size: p[e ?? "sm"],
  className: m(f({ size: e }), a),
  "aria-label": r,
  ...s,
  children: [/* @__PURE__ */ (0, t.jsx)(n, {}), /* @__PURE__ */ (0, t.jsx)("span", {
    className: "sr-only",
    children: r
  })]
}));
x.displayName = "CloseButton";
var g = i("flex shrink-0 items-center justify-center rounded-[3px] p-0.5 text-muted-foreground hover:bg-surface-1 hover:text-muted-foreground dark:text-text-quaternary dark:hover:text-text-quaternary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", {
  variants: { size: {
    sm: "[&>svg]:size-2.5",
    md: "[&>svg]:size-3",
    lg: "[&>svg]:size-3.5"
  } },
  defaultVariants: { size: "md" }
}), b = l.forwardRef(({ className: a, size: e = "md", "aria-label": r = "Remove", ...s }, o) => /* @__PURE__ */ (0, t.jsx)("button", {
  ref: o,
  type: "button",
  "data-slot": "remove-button",
  className: m(g({ size: e }), a),
  "aria-label": r,
  ...s,
  children: /* @__PURE__ */ (0, t.jsx)(n, {})
}));
b.displayName = "RemoveButton";
export {
  b as n,
  x as t
};

//# sourceMappingURL=close-button.js.map