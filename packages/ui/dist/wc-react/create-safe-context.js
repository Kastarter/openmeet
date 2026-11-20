import * as o from "react";
function c(t) {
  const e = o.createContext(null);
  e.displayName = t;
  function r() {
    const n = o.useContext(e);
    if (!n) throw new Error(`${t} compound components must be used within <${t}>`);
    return n;
  }
  return [e, r];
}
export {
  c as t
};

//# sourceMappingURL=create-safe-context.js.map