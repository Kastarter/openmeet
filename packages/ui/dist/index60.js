"use client";
import { cn } from "./index2.js";
import { Button } from "./index6.js";
import { Maximize2, Plus, X } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/molecules/data/Calendar/CalendarActions.tsx
function CalendarActions({ onAddEvent, onExpand, onClose, className }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "calendar-actions",
		className: cn("flex items-center gap-2", className),
		children: [
			onAddEvent && /* @__PURE__ */ jsx(Button, {
				size: "sm",
				appearance: "solid",
				variant: "primary",
				shape: "rounded",
				className: "h-9 rounded-xl px-4",
				startIcon: /* @__PURE__ */ jsx(Plus, { className: "size-4" }),
				onClick: onAddEvent,
				children: "Add event"
			}),
			onExpand && /* @__PURE__ */ jsx(Button, {
				size: "icon-sm",
				appearance: "ghost",
				variant: "secondary",
				shape: "rounded",
				className: "size-7 rounded-xl bg-secondary",
				onClick: onExpand,
				"aria-label": "Expand calendar",
				children: /* @__PURE__ */ jsx(Maximize2, { className: "size-4" })
			}),
			onClose && /* @__PURE__ */ jsx(Button, {
				size: "icon-sm",
				appearance: "ghost",
				variant: "secondary",
				shape: "rounded",
				className: "size-7 rounded-xl bg-secondary",
				onClick: onClose,
				"aria-label": "Close calendar",
				children: /* @__PURE__ */ jsx(X, { className: "size-4" })
			})
		]
	});
}
CalendarActions.displayName = "CalendarActions";
//#endregion
export { CalendarActions };

//# sourceMappingURL=index60.js.map