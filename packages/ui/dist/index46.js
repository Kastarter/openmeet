import { cn } from "./index2.js";
import { jsx } from "react/jsx-runtime";
//#region src/components/atoms/layout/Card/Card.tsx
var cardRootPaddingClasses = {
	none: "",
	md: "py-6 data-[size=sm]:py-4"
};
var cardContentPaddingClasses = {
	none: "",
	md: "px-6 group-data-[size=sm]/card:px-4"
};
var cardAppearanceClasses = {
	default: "shadow-xs",
	glass: "backdrop-blur-[5px] supports-backdrop-filter:backdrop-blur-[5px] shadow-none ring-0",
	"glass-shadow": "backdrop-blur-[5px] supports-backdrop-filter:backdrop-blur-[5px] shadow-[0_2px_12px_rgba(0,0,0,0.04)] ring-0",
	"glass-elevated": "backdrop-blur-[5px] supports-backdrop-filter:backdrop-blur-[5px] shadow-[0_4px_32px_rgba(0,0,0,0.10)] ring-0"
};
function CardRoot({ className, size = "default", padding = "md", appearance = "default", ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "card",
		"data-size": size,
		"data-appearance": appearance,
		className: cn("ring-foreground/10 bg-card text-card-foreground gap-6 overflow-hidden rounded-xl text-sm ring-1 has-[>img:first-child]:pt-0 data-[size=sm]:gap-4 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl group/card flex flex-col", cardAppearanceClasses[appearance], cardRootPaddingClasses[padding], className),
		...props
	});
}
CardRoot.displayName = "Card";
function CardHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "card-header",
		className: cn("gap-1 rounded-t-xl px-6 group-data-[size=sm]/card:px-4 [.border-b]:pb-6 group-data-[size=sm]/card:[.border-b]:pb-4 group/card-header @container/card-header grid auto-rows-min items-start has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]", className),
		...props
	});
}
CardHeader.displayName = "Card.Header";
function CardTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "card-title",
		className: cn("text-base leading-normal font-medium group-data-[size=sm]/card:text-sm", className),
		...props
	});
}
CardTitle.displayName = "Card.Title";
function CardDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "card-description",
		className: cn("text-muted-foreground text-sm", className),
		...props
	});
}
CardDescription.displayName = "Card.Description";
function CardAction({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "card-action",
		className: cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className),
		...props
	});
}
CardAction.displayName = "Card.Action";
function CardContent({ className, padding = "md", ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "card-content",
		className: cn(cardContentPaddingClasses[padding], className),
		...props
	});
}
CardContent.displayName = "Card.Content";
function CardFooter({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "card-footer",
		className: cn("rounded-b-xl px-6 group-data-[size=sm]/card:px-4 [.border-t]:pt-6 group-data-[size=sm]/card:[.border-t]:pt-4 flex items-center", className),
		...props
	});
}
CardFooter.displayName = "Card.Footer";
/**
* Card with composition API.
* Attach sub-components as static properties for convenient access.
*
* @example
* ```tsx
* <Card>
*   <Card.Header>
*     <Card.Title>Title</Card.Title>
*     <Card.Description>Description</Card.Description>
*   </Card.Header>
*   <Card.Content>Content</Card.Content>
*   <Card.Footer>Footer</Card.Footer>
* </Card>
* ```
*/
var Card = Object.assign(CardRoot, {
	Root: CardRoot,
	Header: CardHeader,
	Title: CardTitle,
	Description: CardDescription,
	Action: CardAction,
	Content: CardContent,
	Footer: CardFooter
});
//#endregion
export { Card };

//# sourceMappingURL=index46.js.map