import { t as n } from "./dist.js";
import { t as i } from "./x.js";
import { t as u } from "./Button.js";
import { f as m } from "./_shared.js";
import * as l from "react";
import { jsx as a, jsxs as d } from "react/jsx-runtime";
var c = n("", {
  variants: { size: {
    sm: "",
    md: "",
    lg: ""
  } },
  defaultVariants: { size: "sm" }
}), v = {
  sm: "icon-sm",
  md: "icon",
  lg: "icon-lg"
}, f = l.forwardRef(({ className: r, size: t = "sm", "aria-label": e = "Close", ...s }, o) => /* @__PURE__ */ d(u, {
  ref: o,
  "data-slot": "close-button",
  appearance: "ghost",
  variant: "secondary",
  size: v[t ?? "sm"],
  className: m(c({ size: t }), r),
  "aria-label": e,
  ...s,
  children: [/* @__PURE__ */ a(i, {}), /* @__PURE__ */ a("span", {
    className: "sr-only",
    children: e
  })]
}));
f.displayName = "CloseButton";
var p = n("flex shrink-0 items-center justify-center rounded-[3px] p-0.5 text-muted-foreground hover:bg-surface-1 hover:text-muted-foreground dark:text-text-quaternary dark:hover:text-text-quaternary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", {
  variants: { size: {
    sm: "[&>svg]:size-2.5",
    md: "[&>svg]:size-3",
    lg: "[&>svg]:size-3.5"
  } },
  defaultVariants: { size: "md" }
}), g = l.forwardRef(({ className: r, size: t = "md", "aria-label": e = "Remove", ...s }, o) => /* @__PURE__ */ a("button", {
  ref: o,
  type: "button",
  "data-slot": "remove-button",
  className: m(p({ size: t }), r),
  "aria-label": e,
  ...s,
  children: /* @__PURE__ */ a(i, {})
}));
g.displayName = "RemoveButton";
export {
  g as n,
  f as t
};

//# sourceMappingURL=close-button.js.map