import { useEffect as s, useState as c } from "react";
var d = "(prefers-reduced-motion: reduce)";
function u() {
  const [n, t] = c(!1);
  return s(() => {
    const e = window.matchMedia(d);
    t(e.matches);
    const r = (o) => {
      t(o.matches);
    };
    return e.addEventListener("change", r), () => e.removeEventListener("change", r);
  }, []), n;
}
export {
  u as t
};

//# sourceMappingURL=use-reduced-motion.js.map