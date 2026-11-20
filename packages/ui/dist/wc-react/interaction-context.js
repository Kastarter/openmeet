import { t as o } from "./create-safe-context.js";
import * as t from "react";
var [n, s] = o("AIInteractionProvider");
function i({ children: r, onInteraction: e }) {
  const a = t.useMemo(() => ({ onInteraction: e }), [e]);
  return t.createElement(n.Provider, { value: a }, r);
}
i.displayName = "AIInteractionProvider";
export {
  i as n,
  s as r,
  n as t
};

//# sourceMappingURL=interaction-context.js.map