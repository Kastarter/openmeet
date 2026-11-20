import { f as c, m as u } from "./_shared.js";
import { a as p, i as f, n as m, o as b, r as I } from "./Select.js";
import { r as g } from "./interaction-context.js";
import * as t from "react";
import { jsx as a, jsxs as o } from "react/jsx-runtime";
function v({ schema: e, className: n }) {
  const { onInteraction: r } = g(), i = t.useId(), d = t.useMemo(() => u(e.options), [e.options]), s = t.useCallback((l) => {
    r?.({
      componentId: e.id,
      componentType: "select",
      action: "change",
      value: l,
      timestamp: Date.now()
    });
  }, [r, e.id]);
  return /* @__PURE__ */ o("div", {
    "data-slot": "ai-select",
    className: c("flex flex-col gap-1.5", n),
    children: [e.label && /* @__PURE__ */ o("span", {
      id: i,
      className: "text-sm font-medium text-foreground",
      children: [e.label, e.required && /* @__PURE__ */ a("span", {
        className: "text-destructive ml-0.5",
        "aria-hidden": "true",
        children: "*"
      })]
    }), /* @__PURE__ */ o(f, {
      defaultValue: typeof e.defaultValue == "string" ? e.defaultValue : void 0,
      onValueChange: s,
      children: [/* @__PURE__ */ a(p, {
        "aria-labelledby": e.label ? i : void 0,
        "aria-label": e.label ? void 0 : e.placeholder ?? "Select an option",
        "aria-required": e.required,
        children: /* @__PURE__ */ a(b, { placeholder: e.placeholder })
      }), /* @__PURE__ */ a(I, { children: d.map((l) => /* @__PURE__ */ a(m, {
        value: l.value,
        disabled: l.disabled,
        children: l.label
      }, l.value)) })]
    })]
  });
}
v.displayName = "AISelect";
export {
  v as t
};

//# sourceMappingURL=AISelect.js.map