import { cn } from "./index2.js";
import { jsx } from "react/jsx-runtime";
//#region src/components/ui/aspect-ratio.tsx
function AspectRatio({ ratio, className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "aspect-ratio",
		style: { "--ratio": ratio },
		className: cn("relative aspect-(--ratio)", className),
		...props
	});
}
AspectRatio.displayName = "AspectRatio";
//#endregion
export { AspectRatio };

//# sourceMappingURL=index45.js.map