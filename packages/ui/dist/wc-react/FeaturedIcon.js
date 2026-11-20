import { t as g } from "./dist.js";
import { f } from "./_shared.js";
import * as m from "react";
import { jsx as l } from "react/jsx-runtime";
var v = g("inline-flex items-center justify-center transition-colors duration-200 motion-reduce:transition-none", {
  variants: {
    size: {
      xs: "size-7 p-1.5 [&>svg]:size-4",
      sm: "size-8 p-2 [&>svg]:size-4",
      md: "size-9 p-2.5 [&>svg]:size-4",
      lg: "size-10 p-2.5 [&>svg]:size-5"
    },
    shape: {
      rounded: "rounded-xl",
      round: "rounded-full"
    },
    intent: {
      default: "bg-primary/10 text-primary dark:bg-primary/20",
      success: "bg-success/10 text-success dark:bg-success/20",
      warning: "bg-warning/10 text-warning dark:bg-warning/20",
      error: "bg-destructive/10 text-destructive dark:bg-destructive/20",
      info: "bg-info/10 text-info dark:bg-info/20"
    }
  },
  defaultVariants: {
    size: "md",
    shape: "rounded",
    intent: "default"
  }
}), p = m.forwardRef(({ className: i, size: t, shape: s, intent: a, icon: n, children: o, "aria-label": r, ...d }, c) => {
  const u = n ?? o, e = !r;
  return /* @__PURE__ */ l("div", {
    ref: c,
    "data-slot": "featured-icon",
    role: e ? void 0 : "img",
    "aria-hidden": e ? !0 : void 0,
    "aria-label": e ? void 0 : r,
    className: f(v({
      size: t,
      shape: s,
      intent: a
    }), i),
    ...d,
    children: u
  });
});
p.displayName = "FeaturedIcon";
export {
  p as t
};

//# sourceMappingURL=FeaturedIcon.js.map