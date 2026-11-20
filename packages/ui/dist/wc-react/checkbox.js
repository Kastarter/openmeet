import { t as s } from "./check.js";
import { t as n } from "./minus.js";
import { f as c } from "./_shared.js";
import { n as m, t as b } from "./CheckboxIndicator.js";
import * as l from "react";
import { jsx as e } from "react/jsx-runtime";
var h = l.forwardRef(({ className: t, size: r = "sm", ...o }, i) => {
  const d = {
    sm: "size-4 rounded-[4px]",
    md: "size-5 rounded-[5px]",
    lg: "size-6 rounded-[6px]"
  }, a = {
    sm: "size-3",
    md: "size-3.5",
    lg: "size-4"
  };
  return /* @__PURE__ */ e(m, {
    ref: i,
    "data-slot": "checkbox",
    "data-size": r,
    className: c("relative flex shrink-0 items-center justify-center border shadow-xs bg-background transition-[border-color,background-color,color,box-shadow] duration-200 ease-out motion-reduce:transition-none", "border-border dark:border-border", "hover:border-primary hover:bg-primary/10 dark:hover:border-primary", "data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground", "data-checked:hover:border-primary-alt data-checked:hover:bg-primary/90", "data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground", "data-indeterminate:hover:border-primary-alt data-indeterminate:hover:bg-primary/90", "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-bg-secondary focus-visible:shadow-[0_0_0_2px_var(--card),0_0_0_4px_var(--border)]", "dark:focus-visible:ring-bg-tertiary dark:focus-visible:shadow-[0_0_0_2px_var(--card),0_0_0_4px_var(--border)]", 'before:content-[""] before:absolute before:-inset-[4px] before:rounded-[inherit]', "disabled:cursor-not-allowed disabled:opacity-50", d[r], t),
    ...o,
    children: /* @__PURE__ */ e(b, {
      "data-slot": "checkbox-indicator",
      className: "flex items-center justify-center text-current transition-transform duration-150 ease-out scale-100 motion-reduce:transition-none",
      children: o.indeterminate ? /* @__PURE__ */ e(n, {
        className: a[r],
        strokeWidth: 3
      }) : /* @__PURE__ */ e(s, {
        className: a[r],
        strokeWidth: 3
      })
    })
  });
});
h.displayName = "Checkbox";
export {
  h as t
};

//# sourceMappingURL=checkbox.js.map