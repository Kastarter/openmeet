"use client";
import { cn } from "./index2.js";
import { useControllableState } from "./index11.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { Popover } from "@base-ui/react/popover";
//#region src/components/organisms/overlays/Popover/Popover.tsx
function PopoverRoot({ ...props }) {
	return /* @__PURE__ */ jsx(Popover.Root, {
		"data-slot": "popover",
		...props
	});
}
function PopoverTrigger({ ...props }) {
	return /* @__PURE__ */ jsx(Popover.Trigger, {
		"data-slot": "popover-trigger",
		...props
	});
}
function PopoverPopup({ className, align = "center", alignOffset = 0, side = "bottom", sideOffset = 4, anchor, collisionAvoidance, positionMethod, ...props }) {
	return /* @__PURE__ */ jsx(Popover.Portal, { children: /* @__PURE__ */ jsx(Popover.Positioner, {
		align,
		alignOffset,
		side,
		sideOffset,
		anchor,
		collisionAvoidance,
		positionMethod,
		className: "isolate z-50",
		children: /* @__PURE__ */ jsx(Popover.Popup, {
			"data-slot": "popover-popup",
			className: cn("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 motion-reduce:animate-none ring-foreground/10 flex flex-col gap-4 rounded-md p-4 text-sm shadow-lg ring-1 duration-150 z-50 w-72 origin-(--transform-origin) outline-hidden", className),
			...props
		})
	}) });
}
function PopoverHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "popover-header",
		className: cn("flex flex-col gap-1 text-sm", className),
		...props
	});
}
function PopoverTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx(Popover.Title, {
		"data-slot": "popover-title",
		className: cn("font-medium delight-stagger motion-reduce:!animate-none", className),
		...props,
		style: { "--delight-delay": "50ms" }
	});
}
function PopoverDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx(Popover.Description, {
		"data-slot": "popover-description",
		className: cn("text-muted-foreground delight-stagger motion-reduce:!animate-none", className),
		...props,
		style: { "--delight-delay": "100ms" }
	});
}
function Popover$1({ trigger, open: controlledOpen, defaultOpen = false, onOpenChange, children, ...props }) {
	const [open, handleOpenChange] = useControllableState({
		value: controlledOpen,
		defaultValue: defaultOpen,
		onChange: onOpenChange
	});
	return /* @__PURE__ */ jsxs(PopoverRoot, {
		open,
		onOpenChange: handleOpenChange,
		...props,
		children: [/* @__PURE__ */ jsx(PopoverTrigger, { render: trigger }), children]
	});
}
Popover$1.displayName = "Popover";
PopoverRoot.displayName = "Popover.Root";
PopoverTrigger.displayName = "Popover.Trigger";
PopoverPopup.displayName = "Popover.Popup";
PopoverHeader.displayName = "Popover.Header";
PopoverTitle.displayName = "Popover.Title";
PopoverDescription.displayName = "Popover.Description";
/**
* Popover component with dot notation for compound parts.
*
* @example
* ```tsx
* <Popover trigger={<Button>Open</Button>}>
*   <Popover.Popup>
*     <Popover.Header>
*       <Popover.Title>Title</Popover.Title>
*       <Popover.Description>Description</Popover.Description>
*     </Popover.Header>
*   </Popover.Popup>
* </Popover>
* ```
*/
var PopoverCompound = Object.assign(Popover$1, {
	Root: PopoverRoot,
	Trigger: PopoverTrigger,
	Popup: PopoverPopup,
	Header: PopoverHeader,
	Title: PopoverTitle,
	Description: PopoverDescription
});
//#endregion
export { PopoverCompound, PopoverDescription, PopoverHeader, PopoverPopup, PopoverRoot, PopoverTitle, PopoverTrigger };

//# sourceMappingURL=index195.js.map