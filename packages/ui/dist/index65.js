"use client";
import { cn } from "./index2.js";
import { formatHour } from "./index62.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var VISIBLE_HOURS = 8;
function TimeGrid({ startHour, endHour, children, className, autoScrollToNow = true, initialScrollHour }) {
	const hours = React.useMemo(() => Array.from({ length: endHour - startHour }, (_, i) => startHour + i), [startHour, endHour]);
	const scrollRef = React.useRef(null);
	React.useEffect(() => {
		function scrollToHour(hour) {
			if (!scrollRef.current) return;
			const target = (hour - startHour) * 96;
			const maxScroll = Math.max(0, scrollRef.current.scrollHeight - scrollRef.current.clientHeight);
			scrollRef.current.scrollTop = Math.max(0, Math.min(target, maxScroll));
		}
		if (initialScrollHour !== void 0) {
			scrollToHour(initialScrollHour);
			return;
		}
		if (!autoScrollToNow) return;
		const currentHour = (/* @__PURE__ */ new Date()).getHours();
		if (scrollRef.current && currentHour >= startHour && currentHour < endHour) {
			const offset = (currentHour - startHour) * 96 - 96;
			scrollRef.current.scrollTop = Math.max(0, offset);
		}
	}, [
		startHour,
		endHour,
		autoScrollToNow,
		initialScrollHour
	]);
	return /* @__PURE__ */ jsx("div", {
		ref: scrollRef,
		"data-slot": "time-grid",
		"aria-label": "Time grid",
		role: "region",
		className: cn("relative overflow-y-auto focus:outline-none", className),
		style: { maxHeight: `${VISIBLE_HOURS * 96}px` },
		children: /* @__PURE__ */ jsxs("div", {
			className: "relative",
			style: { height: `${hours.length * 96}px` },
			children: [
				/* @__PURE__ */ jsx("div", { className: "absolute inset-y-0 start-0 w-[72px] border-e border-border bg-secondary" }),
				hours.map((hour) => /* @__PURE__ */ jsx("div", {
					className: "absolute start-0 w-[72px] pe-2 text-end",
					style: { top: `${(hour - startHour) * 96}px` },
					children: /* @__PURE__ */ jsx("span", {
						className: "relative -top-2 text-xs font-medium text-muted-foreground",
						children: formatHour(hour)
					})
				}, hour)),
				hours.map((hour) => /* @__PURE__ */ jsxs(React.Fragment, { children: [/* @__PURE__ */ jsx("div", {
					className: "absolute start-[72px] end-0 border-b border-border/50",
					style: { top: `${(hour - startHour) * 96}px` }
				}), /* @__PURE__ */ jsx("div", {
					className: "absolute start-[72px] end-0 border-b border-border/40",
					style: { top: `${(hour - startHour) * 96 + 96 / 2}px` }
				})] }, `grid-${hour}`)),
				/* @__PURE__ */ jsx("div", {
					className: "absolute start-[72px] end-0 top-0 bottom-0",
					children
				})
			]
		})
	});
}
TimeGrid.displayName = "TimeGrid";
//#endregion
export { TimeGrid };

//# sourceMappingURL=index65.js.map