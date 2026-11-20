"use client";
import { cn } from "./index2.js";
import { Star, StarHalf } from "lucide-react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/atoms/display/Rating/Rating.tsx
var SIZE_MAP = {
	sm: "size-4",
	md: "size-5",
	lg: "size-6"
};
var COLOR_MAP = {
	warning: "text-warning",
	primary: "text-primary"
};
function clampRating(value, max) {
	if (!Number.isFinite(value)) return 0;
	return Math.min(max, Math.max(0, value));
}
function getStarCount(max) {
	if (!Number.isFinite(max)) return 5;
	return Math.max(1, Math.floor(max));
}
function getStarState(value, position) {
	const isFull = value >= position;
	return {
		isFull,
		isHalf: !isFull && value >= position - .5
	};
}
function getInteractiveRatingValue(value, max) {
	const rounded = Math.round(value);
	if (rounded <= 0) return null;
	return Math.min(max, Math.max(1, rounded));
}
function RatingStar({ isFull, isHalf, sizeClass, filledColor, emptyColor }) {
	if (isFull) return /* @__PURE__ */ jsx(Star, {
		"aria-hidden": "true",
		className: cn(sizeClass, filledColor, "fill-current")
	});
	if (isHalf) return /* @__PURE__ */ jsxs("span", {
		className: "relative",
		children: [/* @__PURE__ */ jsx(Star, {
			"aria-hidden": "true",
			className: cn(sizeClass, emptyColor)
		}), /* @__PURE__ */ jsx(StarHalf, {
			"aria-hidden": "true",
			className: cn(sizeClass, filledColor, "fill-current absolute inset-0")
		})]
	});
	return /* @__PURE__ */ jsx(Star, {
		"aria-hidden": "true",
		className: cn(sizeClass, emptyColor)
	});
}
function Rating({ value, onChange, max = 5, size = "md", color = "warning", readOnly, name, className, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, onMouseLeave, ...props }) {
	const isInteractive = readOnly !== true && typeof onChange === "function";
	const isReadOnly = !isInteractive;
	const [hoverValue, setHoverValue] = React.useState(null);
	const generatedName = React.useId();
	const ratingName = name ?? generatedName;
	const starCount = getStarCount(max);
	const normalizedValue = clampRating(value, starCount);
	const checkedValue = getInteractiveRatingValue(normalizedValue, starCount);
	const currentValue = isInteractive ? checkedValue ?? 0 : normalizedValue;
	const roundedValue = Math.round((hoverValue ?? currentValue) * 2) / 2;
	const defaultLabel = `Rating: ${currentValue} out of ${starCount}`;
	const labelProps = ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : { "aria-label": ariaLabel ?? defaultLabel };
	const sizeClass = SIZE_MAP[size];
	const filledColor = COLOR_MAP[color];
	const emptyColor = "text-muted-foreground/30";
	function handleKeyDown(e, position) {
		let nextValue = null;
		if (e.key === "ArrowRight" || e.key === "ArrowUp") nextValue = Math.min(starCount, position + 1);
		else if (e.key === "ArrowLeft" || e.key === "ArrowDown") nextValue = Math.max(1, position - 1);
		else if (e.key === "Home") nextValue = 1;
		else if (e.key === "End") nextValue = starCount;
		if (nextValue != null) {
			e.preventDefault();
			onChange?.(nextValue);
			(e.currentTarget.closest("[data-slot=\"rating\"]")?.querySelectorAll("input[type=\"radio\"]"))?.[nextValue - 1]?.focus();
		}
	}
	const readOnlyStars = Array.from({ length: starCount }, (_, i) => {
		const { isFull, isHalf } = getStarState(roundedValue, i + 1);
		return /* @__PURE__ */ jsx("span", {
			className: "inline-flex shrink-0",
			children: /* @__PURE__ */ jsx(RatingStar, {
				isFull,
				isHalf,
				sizeClass,
				filledColor,
				emptyColor
			})
		}, i);
	});
	if (isReadOnly) return /* @__PURE__ */ jsx("div", {
		...props,
		"data-slot": "rating",
		className: cn("inline-flex items-center gap-0.5", className),
		...labelProps,
		role: "img",
		children: readOnlyStars
	});
	const interactiveStars = Array.from({ length: starCount }, (_, i) => {
		const position = i + 1;
		const { isFull, isHalf } = getStarState(roundedValue, position);
		return /* @__PURE__ */ jsxs("label", {
			className: "inline-flex shrink-0 cursor-pointer rounded-sm focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1",
			onMouseEnter: () => setHoverValue(position),
			children: [/* @__PURE__ */ jsx("input", {
				type: "radio",
				name: ratingName,
				value: position,
				checked: checkedValue === position,
				className: "sr-only",
				onChange: () => onChange?.(position),
				onKeyDown: (e) => handleKeyDown(e, position),
				"aria-label": `Rate ${position} of ${starCount}`
			}), /* @__PURE__ */ jsx(RatingStar, {
				isFull,
				isHalf,
				sizeClass,
				filledColor,
				emptyColor
			})]
		}, i);
	});
	return /* @__PURE__ */ jsx("div", {
		...props,
		"data-slot": "rating",
		className: cn("inline-flex items-center gap-0.5", className),
		onMouseLeave: (event) => {
			onMouseLeave?.(event);
			setHoverValue(null);
		},
		...labelProps,
		role: "radiogroup",
		children: interactiveStars
	});
}
Rating.displayName = "Rating";
//#endregion
export { Rating };

//# sourceMappingURL=index16.js.map