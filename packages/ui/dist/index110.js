"use client";
import { cn, extractText } from "./index2.js";
import { createSafeContext } from "./index19.js";
import { DialogContent, DialogDescription, DialogHeader, DialogNamespace, DialogTitle } from "./index109.js";
import { Check, Search, X } from "lucide-react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/ui/command.tsx
var [CommandContext, useCommandContext] = createSafeContext("Command");
function defaultFilter(value, search) {
	const haystack = value.toLowerCase();
	const needle = search.toLowerCase().trim();
	if (!needle) return 1;
	return haystack.includes(needle) ? 1 : 0;
}
function composeEventHandlers(theirHandler, ourHandler) {
	return (event) => {
		theirHandler?.(event);
		if (event?.defaultPrevented) return;
		ourHandler(event);
	};
}
function Command({ className, filter, children, ...props }) {
	const [search, setSearch] = React.useState("");
	const [activeId, setActiveId] = React.useState(null);
	const listId = React.useId();
	const itemsRef = React.useRef(/* @__PURE__ */ new Map());
	const [itemsVersion, setItemsVersion] = React.useState(0);
	const registerItem = React.useCallback((record) => {
		itemsRef.current.set(record.id, record);
		setItemsVersion((v) => v + 1);
		return () => {
			itemsRef.current.delete(record.id);
			setItemsVersion((v) => v + 1);
		};
	}, []);
	const updateItem = React.useCallback((id, updates) => {
		const prev = itemsRef.current.get(id);
		if (!prev) return;
		const next = {
			...prev,
			...updates
		};
		itemsRef.current.set(id, next);
		if (prev.value !== next.value || prev.disabled !== next.disabled || prev.searchValue !== next.searchValue) setItemsVersion((v) => v + 1);
	}, []);
	const effectiveFilter = filter ?? defaultFilter;
	const getItemVisibility = React.useCallback((item) => {
		if (!search.trim()) return true;
		return effectiveFilter(item.searchValue || item.value, search) > 0;
	}, [effectiveFilter, search]);
	const visibilitySnapshot = React.useMemo(() => {
		const ids = [];
		const idSet = /* @__PURE__ */ new Set();
		let count = 0;
		for (const [id, item] of itemsRef.current) {
			if (!getItemVisibility(item)) continue;
			count += 1;
			if (item.disabled) continue;
			ids.push(id);
			idSet.add(id);
		}
		return {
			ids,
			idSet,
			count
		};
	}, [getItemVisibility, itemsVersion]);
	const visibleEnabledItemIds = visibilitySnapshot.ids;
	const visibleEnabledItemIdSet = visibilitySnapshot.idSet;
	const visibleItemCount = visibilitySnapshot.count;
	const effectiveActiveId = activeId && visibleEnabledItemIdSet.has(activeId) ? activeId : visibleEnabledItemIds[0] ?? null;
	const selectActiveItem = React.useCallback(() => {
		if (!effectiveActiveId) return;
		const item = itemsRef.current.get(effectiveActiveId);
		if (!item || item.disabled || !visibleEnabledItemIdSet.has(effectiveActiveId)) return;
		item.onSelect?.(item.value);
	}, [effectiveActiveId, visibleEnabledItemIdSet]);
	const handleKeyDown = React.useCallback((event) => {
		if (visibleEnabledItemIds.length === 0) return;
		const index = effectiveActiveId ? visibleEnabledItemIds.indexOf(effectiveActiveId) : -1;
		if (event.key === "ArrowDown") {
			event.preventDefault();
			const next = visibleEnabledItemIds[Math.min(index + 1, visibleEnabledItemIds.length - 1)];
			setActiveId(next);
			return;
		}
		if (event.key === "ArrowUp") {
			event.preventDefault();
			const next = visibleEnabledItemIds[Math.max(index - 1, 0)];
			setActiveId(next);
			return;
		}
		if (event.key === "Home") {
			event.preventDefault();
			setActiveId(visibleEnabledItemIds[0]);
			return;
		}
		if (event.key === "End") {
			event.preventDefault();
			setActiveId(visibleEnabledItemIds[visibleEnabledItemIds.length - 1]);
			return;
		}
		if (event.key === "Enter") {
			if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
			event.preventDefault();
			selectActiveItem();
		}
	}, [
		effectiveActiveId,
		selectActiveItem,
		visibleEnabledItemIds
	]);
	const contextValue = React.useMemo(() => ({
		search,
		setSearch,
		filter,
		activeId: effectiveActiveId,
		setActiveId,
		registerItem,
		updateItem,
		getItemVisibility,
		visibleEnabledItemIds,
		visibleItemCount,
		onKeyDown: handleKeyDown,
		selectActiveItem,
		listId
	}), [
		effectiveActiveId,
		filter,
		getItemVisibility,
		handleKeyDown,
		listId,
		registerItem,
		search,
		selectActiveItem,
		updateItem,
		visibleEnabledItemIds,
		visibleItemCount
	]);
	return /* @__PURE__ */ jsx(CommandContext.Provider, {
		value: contextValue,
		children: /* @__PURE__ */ jsxs("div", {
			"data-slot": "command",
			"cmdk-root": "",
			className: cn("flex size-full flex-col overflow-hidden rounded-xl border border-input bg-background text-foreground shadow-lg", className),
			...props,
			children: [children, /* @__PURE__ */ jsx("div", {
				className: "sr-only",
				"aria-live": "polite",
				"aria-atomic": "true",
				role: "status",
				children: search.trim() ? visibleItemCount === 0 ? "No results found" : `${visibleItemCount} result${visibleItemCount === 1 ? "" : "s"} available` : ""
			})]
		})
	});
}
function CommandDialog({ title = "Command Palette", description = "Search for a command to run...", children, className, showCloseButton = false, ...props }) {
	return /* @__PURE__ */ jsxs(DialogNamespace, {
		...props,
		children: [/* @__PURE__ */ jsxs(DialogHeader, {
			className: "sr-only",
			children: [/* @__PURE__ */ jsx(DialogTitle, { children: title }), /* @__PURE__ */ jsx(DialogDescription, { children: description })]
		}), /* @__PURE__ */ jsx(DialogContent, {
			className: cn("max-w-[508px] gap-0 overflow-hidden rounded-xl border border-input bg-background p-0 shadow-lg ring-0 sm:max-w-[508px]", className),
			showCloseButton,
			children
		})]
	});
}
function CommandInput({ className, render, onChange, onKeyDown, ...props }) {
	const { onKeyDown: onCommandKeyDown, search, setSearch, listId, activeId } = useCommandContext();
	const handleChange = React.useCallback((event) => {
		setSearch(event.target.value);
	}, [setSearch]);
	const clearSearch = React.useCallback(() => {
		setSearch("");
	}, [setSearch]);
	const composedOnChange = composeEventHandlers(onChange, handleChange);
	const composedOnKeyDown = composeEventHandlers(onKeyDown, onCommandKeyDown);
	if (render) return render({
		"data-slot": "command-input",
		"cmdk-input": "",
		role: "combobox",
		"aria-expanded": true,
		"aria-autocomplete": "list",
		"aria-controls": listId,
		"aria-activedescendant": activeId || void 0,
		value: search,
		onChange: composedOnChange,
		onKeyDown: composedOnKeyDown,
		clearSearch
	});
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "command-input-wrapper",
		"cmdk-input-wrapper": "",
		className: "flex items-center gap-2 border-b border-input px-3",
		children: [
			/* @__PURE__ */ jsx(Search, {
				className: "size-4 shrink-0 text-muted-foreground opacity-50",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ jsx("input", {
				"data-slot": "command-input",
				"cmdk-input": "",
				role: "combobox",
				"aria-expanded": true,
				"aria-autocomplete": "list",
				"aria-controls": listId,
				"aria-activedescendant": activeId || void 0,
				className: cn("h-11 w-full min-w-0 bg-transparent text-sm leading-5 outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50", className),
				value: search,
				onChange: composedOnChange,
				onKeyDown: composedOnKeyDown,
				...props
			}),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				"data-slot": "command-input-clear",
				className: "flex size-4 shrink-0 items-center justify-center text-muted-foreground opacity-50 outline-none transition-opacity hover:opacity-80 focus-visible:opacity-100 disabled:pointer-events-none",
				disabled: !search,
				"aria-label": "Clear search",
				onClick: clearSearch,
				children: /* @__PURE__ */ jsx(X, {
					className: "size-4",
					"aria-hidden": "true"
				})
			})
		]
	});
}
function CommandList({ className, ...props }) {
	const { listId } = useCommandContext();
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "command-list",
		"cmdk-list": "",
		role: "listbox",
		id: listId,
		className: cn("no-scrollbar max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto p-2 outline-none", className),
		...props
	});
}
function CommandEmpty({ className, ...props }) {
	const { visibleItemCount } = useCommandContext();
	if (visibleItemCount > 0) return null;
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "command-empty",
		"cmdk-empty": "",
		className: cn("py-6 text-center text-sm", className),
		...props
	});
}
function CommandGroup({ className, heading, children, ...props }) {
	const headingId = React.useId();
	return /* @__PURE__ */ jsxs("section", {
		"data-slot": "command-group",
		"cmdk-group": "",
		"aria-labelledby": heading != null ? headingId : void 0,
		className: cn("overflow-hidden text-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground", className),
		...props,
		children: [heading != null && /* @__PURE__ */ jsx("div", {
			"cmdk-group-heading": "",
			id: headingId,
			children: heading
		}), children]
	});
}
function CommandSeparator({ className, ...props }) {
	return /* @__PURE__ */ jsx("hr", {
		"data-slot": "command-separator",
		"cmdk-separator": "",
		className: cn("h-px w-auto bg-border -mx-2", className),
		...props
	});
}
function CommandItem({ className, children, value, disabled = false, onSelect, keywords, searchValue: explicitSearchValue, showCheckIndicator = true, onClick, onKeyDown, onMouseMove, ...props }) {
	const { activeId, getItemVisibility, registerItem, setActiveId, updateItem } = useCommandContext();
	const id = React.useId();
	const computedSearchValue = React.useMemo(() => {
		return [
			value,
			keywords?.join(" ") ?? "",
			extractText(children)
		].filter(Boolean).join(" ");
	}, [
		children,
		keywords,
		value
	]);
	const searchValue = explicitSearchValue ?? computedSearchValue;
	const visible = getItemVisibility({
		value,
		searchValue
	});
	const selected = activeId === id;
	React.useLayoutEffect(() => {
		return registerItem({
			id,
			value: "",
			disabled: false,
			searchValue: ""
		});
	}, [id, registerItem]);
	React.useEffect(() => {
		updateItem(id, {
			value,
			disabled,
			onSelect,
			searchValue
		});
	}, [
		disabled,
		id,
		onSelect,
		searchValue,
		updateItem,
		value
	]);
	const handleSelect = React.useCallback(() => {
		if (disabled || !visible) return;
		onSelect?.(value);
	}, [
		disabled,
		onSelect,
		value,
		visible
	]);
	return /* @__PURE__ */ jsxs("div", {
		id,
		"data-slot": "command-item",
		"cmdk-item": "",
		"data-disabled": disabled,
		"data-selected": selected,
		role: "option",
		"aria-selected": selected,
		"aria-disabled": disabled,
		hidden: !visible,
		tabIndex: -1,
		className: cn("relative flex cursor-default items-center gap-2 rounded-lg px-2 py-3 text-sm outline-hidden select-none transition-colors duration-150 data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground data-[selected=true]:**:[svg]:text-accent-foreground group/command-item data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4", className),
		onMouseMove: composeEventHandlers(onMouseMove, () => setActiveId(id)),
		onClick: composeEventHandlers(onClick, () => {
			setActiveId(id);
			handleSelect();
		}),
		onKeyDown: composeEventHandlers(onKeyDown, (event) => {
			if (disabled || !visible) return;
			if (event.key !== "Enter" && event.key !== " ") return;
			event.preventDefault();
			setActiveId(id);
			handleSelect();
		}),
		...props,
		children: [children, showCheckIndicator && /* @__PURE__ */ jsx(Check, { className: "ms-auto opacity-0 group-has-[[data-slot=command-shortcut]]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" })]
	});
}
function CommandShortcut({ className, ...props }) {
	return /* @__PURE__ */ jsx("span", {
		"data-slot": "command-shortcut",
		className: cn("text-muted-foreground group-data-[selected=true]/command-item:text-foreground ms-auto text-xs tracking-widest", className),
		...props
	});
}
CommandDialog.displayName = "Command.Dialog";
CommandInput.displayName = "Command.Input";
CommandList.displayName = "Command.List";
CommandEmpty.displayName = "Command.Empty";
CommandGroup.displayName = "Command.Group";
CommandSeparator.displayName = "Command.Separator";
CommandItem.displayName = "Command.Item";
CommandShortcut.displayName = "Command.Shortcut";
Command.displayName = "Command";
var CommandNamespace = Object.assign(Command, {
	Dialog: CommandDialog,
	Input: CommandInput,
	List: CommandList,
	Empty: CommandEmpty,
	Group: CommandGroup,
	Separator: CommandSeparator,
	Item: CommandItem,
	Shortcut: CommandShortcut
});
//#endregion
export { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandNamespace, CommandSeparator };

//# sourceMappingURL=index110.js.map