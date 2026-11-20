"use client";
import { cn } from "./index2.js";
import { Tag } from "./index97.js";
import * as React from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/components/molecules/data/Tag/TagGroup.tsx
function normalizeMax(max) {
	if (max == null || !Number.isFinite(max)) return null;
	return Math.max(0, Math.floor(max));
}
function defaultOverflowLabel(count) {
	return `+${count}`;
}
var TagGroup = React.forwardRef(function TagGroup({ children, max, overflowLabel = defaultOverflowLabel, overflowSize = "md", className, ...props }, ref) {
	const childArray = React.Children.toArray(children);
	const clampedMax = normalizeMax(max);
	const hasMax = clampedMax !== null;
	const visibleChildren = hasMax ? childArray.slice(0, clampedMax) : childArray;
	const overflowCount = hasMax ? Math.max(0, childArray.length - clampedMax) : 0;
	return /* @__PURE__ */ jsxs("div", {
		ref,
		...props,
		"data-slot": "tag-group",
		className: cn("inline-flex flex-wrap items-center gap-1", className),
		children: [visibleChildren, overflowCount > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Tag, {
			"aria-hidden": "true",
			className: "bg-muted text-muted-foreground dark:bg-muted dark:text-muted-foreground",
			size: overflowSize,
			children: overflowLabel(overflowCount)
		}), /* @__PURE__ */ jsxs("span", {
			className: "sr-only",
			children: [overflowCount, " more tags"]
		})] })]
	});
});
TagGroup.displayName = "TagGroup";
//#endregion
export { TagGroup };

//# sourceMappingURL=index98.js.map