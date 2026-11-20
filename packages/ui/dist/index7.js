"use client";
import { cn } from "./index2.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Separator } from "@base-ui/react/separator";
//#region src/components/ui/separator.tsx
/** biome-ignore-all lint/a11y/useAriaPropsForRole: Separator with label uses role="separator" which is valid without aria-valuenow for non-focusable separators per WAI-ARIA spec */
/** biome-ignore-all lint/a11y/useSemanticElements: Custom separator with label requires div for flex layout to center text between lines */
/** biome-ignore-all lint/a11y/useFocusableInteractive: Non-focusable separator per WAI-ARIA spec for decorative separators */
var separatorLineClassName = "h-px min-w-px flex-1 bg-border transition-[background-color] duration-200 motion-safe:animate-[separator-line-grow_0.4s_ease-out_both]";
var separatorLabelClassNames = {
	text: "text-secondary-foreground text-sm font-medium leading-5",
	heading: "text-foreground text-lg font-semibold leading-7"
};
/**
* @llms Visual separator supporting single-line, dual-line, and background-fill Figma treatments with optional text, heading, or custom center content.
*/
var Separator$1 = React.forwardRef(({ className, orientation = "horizontal", appearance = "single", label, labelVariant = "text", children, style, ...props }, ref) => {
	const normalizedLabel = label?.trim();
	const hasCustomContent = children !== void 0 && children !== null && children !== false;
	const hasLabelContent = !hasCustomContent && Boolean(normalizedLabel);
	const hasHorizontalContent = orientation === "horizontal" && (hasCustomContent || hasLabelContent);
	const separatorAriaProps = hasLabelContent ? {
		role: "separator",
		"aria-orientation": orientation,
		"aria-label": normalizedLabel
	} : {};
	if (hasHorizontalContent) {
		const content = hasLabelContent ? /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			className: cn("shrink-0 whitespace-nowrap text-center transition-colors duration-200 motion-safe:animate-[separator-label-fade_0.3s_ease-out_0.1s_both]", separatorLabelClassNames[labelVariant]),
			children: normalizedLabel
		}) : children;
		return /* @__PURE__ */ jsxs("div", {
			ref,
			...separatorAriaProps,
			"data-slot": "separator",
			"data-orientation": orientation,
			"data-appearance": appearance,
			"data-label-variant": hasLabelContent ? labelVariant : void 0,
			className: cn("w-full shrink-0 transition-[background-color,border-color] duration-200", appearance === "single" && "flex items-center justify-center gap-2", appearance === "dual" && "flex items-center justify-center border-y border-border py-3", appearance === "filled" && "flex items-center justify-center rounded-md bg-muted py-2", className),
			style: typeof style === "function" ? void 0 : style,
			...props,
			children: [
				appearance === "single" && /* @__PURE__ */ jsx("span", {
					"data-slot": "separator-line",
					"aria-hidden": "true",
					className: cn(separatorLineClassName, "motion-safe:origin-right")
				}),
				/* @__PURE__ */ jsx("div", {
					"data-slot": "separator-content",
					className: "shrink-0",
					children: content
				}),
				appearance === "single" && /* @__PURE__ */ jsx("span", {
					"data-slot": "separator-line",
					"aria-hidden": "true",
					className: cn(separatorLineClassName, "motion-safe:origin-left")
				})
			]
		});
	}
	return /* @__PURE__ */ jsx(Separator, {
		ref,
		"data-slot": "separator",
		orientation,
		style,
		className: cn("bg-border shrink-0 transition-[background-color] duration-200 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-4 data-[orientation=vertical]:w-px", className),
		...props
	});
});
Separator$1.displayName = "Separator";
//#endregion
export { Separator$1 as Separator };

//# sourceMappingURL=index7.js.map