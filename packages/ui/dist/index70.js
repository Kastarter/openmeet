"use client";
import { cn } from "./index2.js";
import { formatEventTime, parseEventDate } from "./index62.js";
import { FOCUS_RING } from "./index68.js";
import { EVENT_COLOR_CLASSES } from "./index69.js";
import { cva } from "class-variance-authority";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/molecules/data/Calendar/_shared/EventBlock.tsx
var eventBlockVariants = cva(["cursor-pointer overflow-hidden rounded-md px-2 py-1.5 text-xs opacity-80 transition-[opacity,transform,box-shadow] duration-200 ease-smooth hover:opacity-100 hover:-translate-y-px hover:shadow-md active:translate-y-0 active:shadow-sm motion-reduce:transition-none motion-reduce:hover:translate-y-0", FOCUS_RING].join(" "), {
	variants: { color: EVENT_COLOR_CLASSES },
	defaultVariants: { color: "brand" }
});
function EventBlock({ event, top, height, onClick, onMoveStart, onResizeStart, className, style }) {
	const startDate = parseEventDate(event.start);
	const endDate = event.end ? parseEventDate(event.end) : null;
	const startLabel = formatEventTime(startDate);
	const accessibleTimeLabel = endDate ? `${startLabel} to ${formatEventTime(endDate)}` : startLabel;
	const visibleTimeLabel = endDate ? `${startLabel} - ${formatEventTime(endDate)}` : startLabel;
	const showVisibleTime = height >= 40;
	const pointerStart = React.useRef(null);
	const suppressClick = React.useRef(false);
	function handlePointerDown(e) {
		if (e.button !== 0) return;
		if (!onMoveStart) return;
		pointerStart.current = {
			x: e.clientX,
			y: e.clientY
		};
		suppressClick.current = false;
		e.stopPropagation();
		onMoveStart(e);
	}
	function handlePointerMove(e) {
		if (!pointerStart.current) return;
		if (Math.hypot(e.clientX - pointerStart.current.x, e.clientY - pointerStart.current.y) >= 2) suppressClick.current = true;
	}
	function handlePointerUp() {
		pointerStart.current = null;
	}
	function handleClick(e) {
		e.stopPropagation();
		if (suppressClick.current) {
			suppressClick.current = false;
			return;
		}
		onClick?.(event);
	}
	function handleResizePointerDown(e) {
		if (e.button !== 0) return;
		suppressClick.current = true;
		e.stopPropagation();
		onResizeStart?.(e);
	}
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		"data-slot": "event-block",
		"aria-label": `${event.title}, ${accessibleTimeLabel}`,
		onPointerDown: handlePointerDown,
		onPointerMove: handlePointerMove,
		onPointerUp: handlePointerUp,
		onClick: handleClick,
		className: cn(eventBlockVariants({ color: event.color }), "absolute text-start", className),
		style: {
			top: `${top}px`,
			height: `${Math.max(height, 24)}px`,
			...style
		},
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "font-semibold",
				children: event.title
			}),
			showVisibleTime && /* @__PURE__ */ jsx("div", {
				className: "mt-0.5 text-xs",
				children: visibleTimeLabel
			}),
			onResizeStart && /* @__PURE__ */ jsx("span", {
				"data-slot": "event-resize-handle",
				"aria-hidden": "true",
				className: "absolute inset-x-1 bottom-0 h-2 cursor-ns-resize rounded-b-sm",
				onPointerDown: handleResizePointerDown
			})
		]
	});
}
EventBlock.displayName = "EventBlock";
//#endregion
export { EventBlock };

//# sourceMappingURL=index70.js.map