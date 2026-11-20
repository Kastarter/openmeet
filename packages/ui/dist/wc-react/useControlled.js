import * as e from "react";
function c({ controlled: t, default: s, name: n, state: r = "value" }) {
  const { current: a } = e.useRef(t !== void 0), [u, o] = e.useState(s);
  return [a ? t : u, e.useCallback((l) => {
    a || o(l);
  }, [])];
}
export {
  c as t
};

//# sourceMappingURL=useControlled.js.map