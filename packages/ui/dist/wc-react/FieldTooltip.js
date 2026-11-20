import { t as e } from "./info.js";
import * as r from "react";
import { jsx as o, jsxs as l } from "react/jsx-runtime";
function s({ content: i }) {
  const t = r.useId();
  return /* @__PURE__ */ l("span", {
    "data-slot": "field-tooltip",
    className: "relative inline-flex align-middle ms-1 group/tooltip",
    children: [/* @__PURE__ */ o("button", {
      type: "button",
      "aria-describedby": t,
      className: "rounded text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      children: /* @__PURE__ */ o(e, { className: "size-4" })
    }), /* @__PURE__ */ o("span", {
      id: t,
      role: "tooltip",
      className: "invisible opacity-0 group-hover/tooltip:visible group-hover/tooltip:opacity-100 group-focus-within/tooltip:visible group-focus-within/tooltip:opacity-100 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 text-xs rounded-lg bg-popover text-popover-foreground shadow-md border border-border whitespace-normal max-w-xs z-(--z-tooltip) transition-opacity duration-150 pointer-events-none",
      children: i
    })]
  });
}
s.displayName = "FieldTooltip";
export {
  s as t
};

//# sourceMappingURL=FieldTooltip.js.map