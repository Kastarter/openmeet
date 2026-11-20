import { a as s } from "./rolldown-runtime.js";
import { i as c } from "./vendor/react.js";
var o = /* @__PURE__ */ s(c(), 1), d = "(prefers-reduced-motion: reduce)";
function m() {
  const [n, t] = (0, o.useState)(!1);
  return (0, o.useEffect)(() => {
    const e = window.matchMedia(d);
    t(e.matches);
    const r = (a) => {
      t(a.matches);
    };
    return e.addEventListener("change", r), () => e.removeEventListener("change", r);
  }, []), n;
}
export {
  m as t
};

//# sourceMappingURL=use-reduced-motion.js.map