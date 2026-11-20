import { cn } from "./index2.js";
import { cva } from "class-variance-authority";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/atoms/display/LoadingIndicator/LoadingIndicator.tsx
var loadingIndicatorVariants = cva("flex flex-col items-center justify-center", {
	variants: { size: {
		sm: "gap-4",
		md: "gap-4",
		lg: "gap-4",
		xl: "gap-5"
	} },
	defaultVariants: { size: "sm" }
});
var loadingTextVariants = cva("font-medium text-secondary-foreground text-center", {
	variants: { size: {
		sm: "text-sm leading-5",
		md: "text-sm leading-5",
		lg: "text-lg leading-7",
		xl: "text-lg leading-7"
	} },
	defaultVariants: { size: "sm" }
});
var SIZE_CONFIG = {
	sm: {
		dimension: 32,
		strokeWidth: 4
	},
	md: {
		dimension: 48,
		strokeWidth: 6
	},
	lg: {
		dimension: 56,
		strokeWidth: 6
	},
	xl: {
		dimension: 64,
		strokeWidth: 8
	}
};
var LINE_SIMPLE_ARC_RATIO = .25;
var LINE_SPINNER_ARC_RATIO = .6;
var DOT_CIRCLE_DASH_SPACING = 8.1;
var DOT_CIRCLE_FADE_ARC_RATIO = 331.875 / 360;
/** Line Simple Spinner - A simple arc that rotates */
function LineSimpleSpinner({ size, color = "var(--primary)", trackColor = "var(--border)" }) {
	const config = SIZE_CONFIG[size];
	const center = config.dimension / 2;
	const radius = (config.dimension - config.strokeWidth) / 2;
	const circumference = 2 * Math.PI * radius;
	const arcLength = circumference * LINE_SIMPLE_ARC_RATIO;
	return /* @__PURE__ */ jsxs("svg", {
		width: config.dimension,
		height: config.dimension,
		viewBox: `0 0 ${config.dimension} ${config.dimension}`,
		className: "animate-spin motion-reduce:animate-none",
		style: { animationDuration: "1s" },
		"aria-hidden": "true",
		children: [/* @__PURE__ */ jsx("circle", {
			cx: center,
			cy: center,
			r: radius,
			fill: "none",
			stroke: trackColor,
			strokeWidth: config.strokeWidth,
			strokeLinecap: "round"
		}), /* @__PURE__ */ jsx("circle", {
			cx: center,
			cy: center,
			r: radius,
			fill: "none",
			stroke: color,
			strokeWidth: config.strokeWidth,
			strokeLinecap: "round",
			strokeDasharray: `${arcLength} ${circumference - arcLength}`,
			transform: `rotate(-90 ${center} ${center})`
		})]
	});
}
/** Line Spinner - A solid long arc that rotates */
function LineSpinner({ size, color = "var(--primary)", trackColor = "var(--background)" }) {
	const config = SIZE_CONFIG[size];
	const center = config.dimension / 2;
	const radius = (config.dimension - config.strokeWidth) / 2;
	const circumference = 2 * Math.PI * radius;
	const arcLength = circumference * LINE_SPINNER_ARC_RATIO;
	return /* @__PURE__ */ jsxs("svg", {
		width: config.dimension,
		height: config.dimension,
		viewBox: `0 0 ${config.dimension} ${config.dimension}`,
		className: "animate-spin motion-reduce:animate-none",
		style: { animationDuration: "0.8s" },
		"aria-hidden": "true",
		children: [/* @__PURE__ */ jsx("circle", {
			cx: center,
			cy: center,
			r: radius,
			fill: "none",
			stroke: trackColor,
			strokeWidth: config.strokeWidth,
			strokeLinecap: "round"
		}), /* @__PURE__ */ jsx("circle", {
			cx: center,
			cy: center,
			r: radius,
			fill: "none",
			stroke: color,
			strokeWidth: config.strokeWidth,
			strokeLinecap: "round",
			strokeDasharray: `${arcLength} ${circumference - arcLength}`,
			transform: `rotate(-135 ${center} ${center})`
		})]
	});
}
/** Dot Circle Spinner - A dashed circle with a fade chase effect */
function DotCircleSpinner({ size, color = "var(--primary)" }) {
	const config = SIZE_CONFIG[size];
	const center = config.dimension / 2;
	const radius = (config.dimension - config.strokeWidth) / 2;
	const circumference = 2 * Math.PI * radius;
	const dotCount = Math.round(circumference / DOT_CIRCLE_DASH_SPACING);
	const dotRadius = config.strokeWidth / 2;
	return /* @__PURE__ */ jsx("svg", {
		width: config.dimension,
		height: config.dimension,
		viewBox: `0 0 ${config.dimension} ${config.dimension}`,
		className: "animate-spin motion-reduce:animate-none",
		style: { animationDuration: "1s" },
		"aria-hidden": "true",
		children: Array.from({ length: dotCount }).map((_, index) => {
			const progress = index / dotCount;
			const radian = (progress * 360 - 90) * Math.PI / 180;
			return /* @__PURE__ */ jsx("circle", {
				cx: center + radius * Math.cos(radian),
				cy: center + radius * Math.sin(radian),
				r: dotRadius,
				fill: color,
				opacity: progress > DOT_CIRCLE_FADE_ARC_RATIO ? 0 : 1 - progress / DOT_CIRCLE_FADE_ARC_RATIO
			}, index);
		})
	});
}
/** Breathing Spinner - An organic scale/opacity oscillation that feels alive */
function BreathingSpinner({ size, color = "var(--primary)" }) {
	const config = SIZE_CONFIG[size];
	const r = config.dimension * .35;
	return /* @__PURE__ */ jsxs("svg", {
		width: config.dimension,
		height: config.dimension,
		viewBox: `0 0 ${config.dimension} ${config.dimension}`,
		"aria-hidden": "true",
		children: [/* @__PURE__ */ jsx("circle", {
			cx: config.dimension / 2,
			cy: config.dimension / 2,
			r,
			fill: color,
			opacity: .15
		}), /* @__PURE__ */ jsx("circle", {
			cx: config.dimension / 2,
			cy: config.dimension / 2,
			r: r * .6,
			fill: color,
			className: "delight-breathing"
		})]
	});
}
function LoadingSpinner({ variant, size, color, trackColor }) {
	switch (variant) {
		case "line-spinner": return /* @__PURE__ */ jsx(LineSpinner, {
			size,
			color,
			trackColor
		});
		case "dot-circle": return /* @__PURE__ */ jsx(DotCircleSpinner, {
			size,
			color
		});
		case "breathing": return /* @__PURE__ */ jsx(BreathingSpinner, {
			size,
			color
		});
		default: return /* @__PURE__ */ jsx(LineSimpleSpinner, {
			size,
			color,
			trackColor
		});
	}
}
function LoadingIndicator({ variant = "line-simple", size = "sm", showText = false, text = "Loading...", color, trackColor, className, ...props }) {
	const effectiveSize = size || "sm";
	return /* @__PURE__ */ jsxs("output", {
		"data-slot": "loading-indicator",
		className: cn(loadingIndicatorVariants({ size }), "delight-spinner-entrance", className),
		"aria-live": "polite",
		"aria-busy": "true",
		...props,
		children: [/* @__PURE__ */ jsx(LoadingSpinner, {
			variant,
			size: effectiveSize,
			color,
			trackColor
		}), showText && /* @__PURE__ */ jsxs("p", {
			className: cn(loadingTextVariants({ size }), "delight-loading-text"),
			children: [text, /* @__PURE__ */ jsx("span", {
				className: "sr-only",
				children: " in progress"
			})]
		})]
	});
}
LoadingIndicator.displayName = "LoadingIndicator";
//#endregion
export { DotCircleSpinner, LineSimpleSpinner, LineSpinner, LoadingIndicator, loadingIndicatorVariants, loadingTextVariants };

//# sourceMappingURL=index13.js.map