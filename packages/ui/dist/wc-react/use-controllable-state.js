import * as l from "react";
function i({ value: e, defaultValue: o, onChange: a }) {
  const [r, n] = l.useState(o), t = e !== void 0;
  return [t ? e : r, l.useCallback((s) => {
    t || n(s), a?.(s);
  }, [t, a])];
}
export {
  i as t
};

//# sourceMappingURL=use-controllable-state.js.map