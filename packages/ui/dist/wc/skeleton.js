import { t as o } from "./vendor/react.js";
import { n as t } from "./utils.js";
var n = o();
function a({ className: e, ...r }) {
  return /* @__PURE__ */ (0, n.jsx)("div", {
    "data-slot": "skeleton",
    className: t("rounded-md bg-muted relative overflow-hidden", "before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2s_infinite] before:bg-gradient-to-r before:from-transparent before:via-foreground/[0.04] before:to-transparent", "motion-reduce:before:animate-none motion-reduce:animate-pulse", e),
    ...r
  });
}
a.displayName = "Skeleton";
export {
  a as t
};

//# sourceMappingURL=skeleton.js.map