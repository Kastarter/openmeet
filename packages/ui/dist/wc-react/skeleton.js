import { f as r } from "./_shared.js";
import { jsx as t } from "react/jsx-runtime";
function n({ className: e, ...o }) {
  return /* @__PURE__ */ t("div", {
    "data-slot": "skeleton",
    className: r("rounded-md bg-muted relative overflow-hidden", "before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2s_infinite] before:bg-gradient-to-r before:from-transparent before:via-foreground/[0.04] before:to-transparent", "motion-reduce:before:animate-none motion-reduce:animate-pulse", e),
    ...o
  });
}
n.displayName = "Skeleton";
export {
  n as t
};

//# sourceMappingURL=skeleton.js.map