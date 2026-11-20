import { cn } from "./index2.js";
import { Button } from "./index6.js";
import { Input } from "./index31.js";
import { dataTableTouchTargetClassName } from "./index173.js";
import { DropdownMenu } from "./index176.js";
import { MoreVertical, Search } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/organisms/content/DataTable/DataTableToolbar.tsx
function DataTableToolbarRoot({ className, children, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "data-table-toolbar",
		className: cn("grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1 border-b border-border px-6 py-4", className),
		...props,
		children
	});
}
DataTableToolbarRoot.displayName = "DataTableToolbar";
function Title({ className, icon, children, ...props }) {
	return /* @__PURE__ */ jsxs("h3", {
		"data-slot": "data-table-toolbar",
		className: cn("col-start-1 row-start-1 flex min-w-0 items-center gap-2 text-lg font-semibold text-foreground", className),
		...props,
		children: [icon && /* @__PURE__ */ jsx("span", {
			className: "flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary [&>svg]:size-5",
			children: icon
		}), children]
	});
}
Title.displayName = "DataTableToolbar.Title";
function Description({ className, children, ...props }) {
	return /* @__PURE__ */ jsx("p", {
		"data-slot": "data-table-toolbar",
		className: cn("col-start-1 row-start-2 min-w-0 text-sm text-muted-foreground", className),
		...props,
		children
	});
}
Description.displayName = "DataTableToolbar.Description";
function Actions({ className, children, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "data-table-toolbar",
		className: cn("col-start-2 row-span-2 row-start-1 ms-auto flex flex-wrap items-center justify-end gap-2", className),
		...props,
		children
	});
}
Actions.displayName = "DataTableToolbar.Actions";
function Kebab({ className, children, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "data-table-toolbar",
		className,
		...props,
		children: /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenu.Trigger, { render: /* @__PURE__ */ jsx(Button, {
			appearance: "ghost",
			size: "icon-sm",
			"aria-label": "More options",
			className: dataTableTouchTargetClassName,
			children: /* @__PURE__ */ jsx(MoreVertical, {})
		}) }), /* @__PURE__ */ jsx(DropdownMenu.Portal, { children: /* @__PURE__ */ jsx(DropdownMenu.Popup, { children }) })] })
	});
}
Kebab.displayName = "DataTableToolbar.Kebab";
function Filters({ className, children, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "data-table-toolbar",
		className: cn("col-span-full mt-3 flex w-full flex-wrap items-center gap-3", className),
		...props,
		children
	});
}
Filters.displayName = "DataTableToolbar.Filters";
function SearchInput({ className, ...props }) {
	return /* @__PURE__ */ jsx(Input, {
		"data-slot": "data-table-toolbar",
		size: "sm",
		startIcon: /* @__PURE__ */ jsx(Search, {}),
		className: cn("w-56", className),
		placeholder: "Search...",
		"aria-label": "Search",
		...props
	});
}
SearchInput.displayName = "DataTableToolbar.Search";
var DataTableToolbar = Object.assign(DataTableToolbarRoot, {
	Title,
	Description,
	Actions,
	Kebab,
	Filters,
	Search: SearchInput
});
//#endregion
export { DataTableToolbar };

//# sourceMappingURL=index177.js.map