import { cn } from "./index2.js";
import * as React from "react";
//#region src/components/ui/label.tsx
var Label = React.forwardRef(({ className, htmlFor, ...props }, ref) => {
	return React.createElement("label", {
		ref,
		htmlFor,
		"data-slot": "label",
		className: cn("gap-2 text-sm leading-none font-medium group-data-[disabled=true]:opacity-50 peer-disabled:opacity-50 flex items-center select-none group-data-[disabled=true]:pointer-events-none peer-disabled:cursor-not-allowed", className),
		...props
	});
});
Label.displayName = "Label";
//#endregion
export { Label };

//# sourceMappingURL=index10.js.map