/* Modified by OpenMeet contributors, 2026: rebrand. See packages/ui/NOTICE. */
import { cn } from "./index2.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/components/molecules/data/BrandIcon/BrandIcon.tsx
var ICONS = {
	mark: {
		viewBox: "4 5 56 56",
		aspectRatio: 1,
		paths: [{
				d: "M51.73 24.82A21 21 0 0 1 26.57 52.28L12 56L11.72 37.43A21 21 0 0 1 39.18 12.27",
				fill: "none",
				stroke: "currentColor",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				strokeWidth: 8
			}, {
				d: "M37.5 32A5.5 5.5 0 1 1 26.5 32A5.5 5.5 0 1 1 37.5 32Z",
				fill: "currentColor"
			}]
	},
	"saudi-riyal": {
		viewBox: "0 0 24 24",
		aspectRatio: 1,
		paths: [{
			d: "M20 10L4 13.5M2.97803 19.351L8.52703 17.988C8.95999 17.8699 9.34067 17.6097 9.60784 17.2491C9.87501 16.8885 10.0131 16.4486 10 16V2M14.5 4V15.22C14.5 15.3719 14.5347 15.5218 14.6013 15.6583C14.6679 15.7948 14.7648 15.9143 14.8845 16.0078C15.0042 16.1013 15.1436 16.1663 15.2922 16.1979C15.4408 16.2295 15.5946 16.2268 15.742 16.19L20 15.2M20 19.5L14.5 20.7",
			stroke: "currentColor",
			strokeWidth: 1.5,
			strokeLinecap: "round",
			strokeLinejoin: "round",
			fill: "none"
		}]
	},
};
var SIZE_MAP = {
	sm: 16,
	md: 24,
	lg: 32,
	xl: 48,
	"2xl": 96
};
var BrandIcon = React.forwardRef(({ icon, size = "md", className, style, "aria-label": ariaLabel, ...props }, ref) => {
	const iconData = ICONS[icon];
	const isFluid = size === "fluid";
	const isAccessible = !!ariaLabel;
	const sizeProps = isFluid ? { style: {
		height: "1em",
		width: "auto",
		...style
	} } : {
		width: Math.round(SIZE_MAP[size] * iconData.aspectRatio),
		height: SIZE_MAP[size],
		style
	};
	return /* @__PURE__ */ jsx("svg", {
		ref,
		...isAccessible ? {
			role: "img",
			"aria-label": ariaLabel
		} : { "aria-hidden": true },
		viewBox: iconData.viewBox,
		fill: "none",
		xmlns: "http://www.w3.org/2000/svg",
		className: cn("shrink-0 transition-colors duration-200", className),
		"data-slot": "icon",
		...props,
		...sizeProps,
		children: iconData.paths.map(({ d, ...pathProps }) => /* @__PURE__ */ jsx("path", {
			d,
			...pathProps
		}, d))
	});
});
BrandIcon.displayName = "BrandIcon";
//#endregion
export { BrandIcon, ICONS, SIZE_MAP };

//# sourceMappingURL=index59.js.map