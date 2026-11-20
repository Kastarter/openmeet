import { a as o } from "./rolldown-runtime.js";
import { i } from "./vendor/react.js";
import { t as n } from "./create-safe-context.js";
var e = /* @__PURE__ */ o(i(), 1), [c, p] = n("AIInteractionProvider");
function m({ children: t, onInteraction: r }) {
  const a = e.useMemo(() => ({ onInteraction: r }), [r]);
  return e.createElement(c.Provider, { value: a }, t);
}
m.displayName = "AIInteractionProvider";
export {
  m as n,
  p as r,
  c as t
};

//# sourceMappingURL=interaction-context.js.map