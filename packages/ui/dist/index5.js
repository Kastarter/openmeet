import { cn } from "./index2.js";
import { Loader2 } from "lucide-react";
import { jsx } from "react/jsx-runtime";
//#region src/components/ui/spinner.tsx
function Spinner({ className, ...props }) {
	return /* @__PURE__ */ jsx(Loader2, {
		role: "status",
		"aria-label": "Loading",
		className: cn("size-4 animate-spin", className),
		...props
	});
}
Spinner.displayName = "Spinner";
//#endregion
export { Spinner };

//# sourceMappingURL=index5.js.map