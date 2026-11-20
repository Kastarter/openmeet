"use client";
import { formatEventTime } from "./index62.js";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/molecules/data/Calendar/_shared/CurrentTimeMarker.tsx
function CurrentTimeMarker({ top, now, showLabel = true }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "current-time-marker",
		className: "pointer-events-none absolute inset-x-0 z-10 flex items-center",
		style: { top: `${top}px` },
		children: [
			showLabel && /* @__PURE__ */ jsx("span", {
				className: "absolute -start-[72px] w-16 text-end text-xs font-medium text-primary",
				children: formatEventTime(now)
			}),
			/* @__PURE__ */ jsx("div", {
				className: "relative flex items-center justify-center",
				children: /* @__PURE__ */ jsx("div", { className: "size-2 rounded-full bg-primary" })
			}),
			/* @__PURE__ */ jsx("div", { className: "h-px flex-1 bg-primary" })
		]
	});
}
CurrentTimeMarker.displayName = "CurrentTimeMarker";
//#endregion
export { CurrentTimeMarker };

//# sourceMappingURL=index63.js.map