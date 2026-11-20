import { cn } from "./index2.js";
import { ChevronDown } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Collapsible } from "@base-ui/react/collapsible";
//#region src/components/ui/collapsible.tsx
function Collapsible$1({ className, ...props }) {
	return /* @__PURE__ */ jsx(Collapsible.Root, {
		"data-slot": "collapsible",
		className: cn("w-full rounded bg-background p-2.5", className),
		...props
	});
}
function CollapsibleTrigger({ className, children, hideIcon = false, icon, iconContainerClassName, iconPosition = "end", ...props }) {
	const triggerIcon = hideIcon ? null : /* @__PURE__ */ jsx("span", {
		"data-slot": "collapsible-trigger-icon-wrap",
		className: cn("flex size-7 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-[background-color,transform] duration-200 ease-smooth group-hover/collapsible-trigger:bg-accent/80 group-active/collapsible-trigger:scale-95 group-aria-expanded/collapsible-trigger:bg-accent motion-reduce:transition-none motion-reduce:group-active/collapsible-trigger:scale-100", iconContainerClassName),
		children: icon ?? /* @__PURE__ */ jsx(ChevronDown, {
			"aria-hidden": "true",
			"data-slot": "collapsible-trigger-icon",
			className: "size-4 transition-transform duration-200 ease-smooth group-aria-expanded/collapsible-trigger:rotate-180 motion-reduce:transition-none"
		})
	});
	return /* @__PURE__ */ jsxs(Collapsible.Trigger, {
		"data-slot": "collapsible-trigger",
		className: cn("group/collapsible-trigger flex min-h-7 w-full items-center gap-2 rounded-[10px] text-left text-base font-medium leading-6 text-foreground outline-none transition-[color,box-shadow,transform] duration-200 ease-smooth active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100", className),
		...props,
		children: [
			iconPosition === "start" && triggerIcon,
			/* @__PURE__ */ jsx("span", {
				"data-slot": "collapsible-trigger-label",
				className: "min-w-0 flex-1",
				children
			}),
			iconPosition === "end" && triggerIcon
		]
	});
}
function CollapsibleContent({ className, children, ...props }) {
	return /* @__PURE__ */ jsx(Collapsible.Panel, {
		"data-slot": "collapsible-content",
		className: "grid overflow-hidden text-base leading-6 text-foreground transition-[grid-template-rows] duration-300 ease-decelerate motion-reduce:transition-none data-closed:grid-rows-[0fr] data-open:grid-rows-[1fr]",
		...props,
		children: /* @__PURE__ */ jsx("div", {
			className: "min-h-0",
			children: /* @__PURE__ */ jsx("div", {
				className: cn("pt-3", className),
				children
			})
		})
	});
}
Collapsible$1.displayName = "Collapsible";
CollapsibleTrigger.displayName = "CollapsibleTrigger";
CollapsibleContent.displayName = "CollapsibleContent";
//#endregion
export { Collapsible$1 as Collapsible, CollapsibleContent, CollapsibleTrigger };

//# sourceMappingURL=index124.js.map