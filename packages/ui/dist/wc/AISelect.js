import { a as d } from "./rolldown-runtime.js";
import { i as u, t as c } from "./vendor/react.js";
import { i as p, n as m } from "./utils.js";
import { a as x, i as f, n as b, o as j, r as v } from "./Select.js";
import { r as I } from "./interaction-context.js";
var t = /* @__PURE__ */ d(u(), 1), l = c();
function S({ schema: e, className: o }) {
  const { onInteraction: r } = I(), i = t.useId(), n = t.useMemo(() => p(e.options), [e.options]), s = t.useCallback((a) => {
    r?.({
      componentId: e.id,
      componentType: "select",
      action: "change",
      value: a,
      timestamp: Date.now()
    });
  }, [r, e.id]);
  return /* @__PURE__ */ (0, l.jsxs)("div", {
    "data-slot": "ai-select",
    className: m("flex flex-col gap-1.5", o),
    children: [e.label && /* @__PURE__ */ (0, l.jsxs)("span", {
      id: i,
      className: "text-sm font-medium text-foreground",
      children: [e.label, e.required && /* @__PURE__ */ (0, l.jsx)("span", {
        className: "text-destructive ml-0.5",
        "aria-hidden": "true",
        children: "*"
      })]
    }), /* @__PURE__ */ (0, l.jsxs)(f, {
      defaultValue: typeof e.defaultValue == "string" ? e.defaultValue : void 0,
      onValueChange: s,
      children: [/* @__PURE__ */ (0, l.jsx)(x, {
        "aria-labelledby": e.label ? i : void 0,
        "aria-label": e.label ? void 0 : e.placeholder ?? "Select an option",
        "aria-required": e.required,
        children: /* @__PURE__ */ (0, l.jsx)(j, { placeholder: e.placeholder })
      }), /* @__PURE__ */ (0, l.jsx)(v, { children: n.map((a) => /* @__PURE__ */ (0, l.jsx)(b, {
        value: a.value,
        disabled: a.disabled,
        children: a.label
      }, a.value)) })]
    })]
  });
}
S.displayName = "AISelect";
export {
  S as t
};

//# sourceMappingURL=AISelect.js.map