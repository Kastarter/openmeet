"use client";
import { FieldsetLegend, FieldsetRoot } from "./index27.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/molecules/forms/Field/Fieldset.tsx
var Fieldset = React.forwardRef(({ legend, description, children, className, disabled, ...props }, ref) => {
	const descriptionId = React.useId();
	const describedBy = description ? [props["aria-describedby"], descriptionId].filter(Boolean).join(" ") : props["aria-describedby"];
	return /* @__PURE__ */ jsxs(FieldsetRoot, {
		ref,
		"data-slot": "fieldset",
		className,
		disabled,
		...props,
		"aria-describedby": describedBy || void 0,
		children: [
			legend && /* @__PURE__ */ jsx(FieldsetLegend, { children: legend }),
			description && /* @__PURE__ */ jsx("p", {
				id: descriptionId,
				className: "text-muted-foreground -mt-2 mb-4 text-sm",
				children: description
			}),
			children
		]
	});
});
Fieldset.displayName = "Fieldset";
//#endregion
export { Fieldset };

//# sourceMappingURL=index28.js.map