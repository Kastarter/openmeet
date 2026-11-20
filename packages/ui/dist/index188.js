"use client";
import { cn } from "./index2.js";
import { Button, ClearButton } from "./index6.js";
import { Avatar } from "./index14.js";
import { Kbd } from "./index94.js";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandNamespace, CommandSeparator } from "./index110.js";
import { ArrowDown, ArrowUp, CornerDownLeft, Search, Settings } from "lucide-react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/organisms/menus/CommandMenu/CommandMenu.tsx
var DEFAULT_COMMAND_MENU_MAX_HEIGHT = 336;
var DEFAULT_COMMAND_MENU_PLACEHOLDER = "Type a command or search...";
var COMMAND_MENU_SHELL_CLASS_NAME = "w-full max-w-[508px] overflow-hidden rounded-xl border border-input bg-background shadow-lg";
function getCommandMenuMaxHeight(maxHeight) {
	return Number.isFinite(maxHeight) && maxHeight >= 0 ? maxHeight : DEFAULT_COMMAND_MENU_MAX_HEIGHT;
}
function usePlatformShortcut() {
	const [shortcut, setShortcut] = React.useState("⌘/");
	React.useEffect(() => {
		if (!/Mac|iPhone|iPad/i.test(navigator.userAgent)) setShortcut("Ctrl /");
	}, []);
	return shortcut;
}
function CommandShortcutBadge({ children, className }) {
	return /* @__PURE__ */ jsx(Kbd, {
		variant: "solid",
		size: "sm",
		className: cn("shadow-xs", className),
		children
	});
}
CommandShortcutBadge.displayName = "CommandMenu.ShortcutBadge";
function FooterNavIcon({ children, className }) {
	return /* @__PURE__ */ jsx(Kbd, {
		variant: "footer",
		size: "sm",
		className: cn("p-1.5", className),
		children
	});
}
FooterNavIcon.displayName = "CommandMenu.FooterNavIcon";
function FooterNavText({ children, className }) {
	return /* @__PURE__ */ jsx("span", {
		className: cn("text-sm font-semibold text-text-quaternary", className),
		children
	});
}
FooterNavText.displayName = "CommandMenu.FooterNavText";
var defaultFooterHints = [
	{
		keys: /* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-1",
			children: [/* @__PURE__ */ jsx(FooterNavIcon, { children: /* @__PURE__ */ jsx(ArrowUp, { className: "size-2.5 text-text-quaternary" }) }), /* @__PURE__ */ jsx(FooterNavIcon, { children: /* @__PURE__ */ jsx(ArrowDown, { className: "size-2.5 text-text-quaternary" }) })]
		}),
		label: "to navigate"
	},
	{
		keys: /* @__PURE__ */ jsx(FooterNavIcon, { children: /* @__PURE__ */ jsx(CornerDownLeft, { className: "size-2.5 text-text-quaternary" }) }),
		label: "to select"
	},
	{
		keys: /* @__PURE__ */ jsx(FooterNavIcon, {
			className: "px-1.5 py-1",
			children: /* @__PURE__ */ jsx("span", {
				className: "text-xs font-semibold text-text-quaternary",
				children: "esc"
			})
		}),
		label: "to close"
	}
];
function CommandMenuFooter({ hints = defaultFooterHints, showSettingsButton = false, onSettingsClick, className }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "command-menu-footer",
		className: cn("flex items-center gap-3 border-t border-border bg-card/80 py-2 pe-2 ps-[18px] supports-backdrop-filter:backdrop-blur", className),
		children: [/* @__PURE__ */ jsx("div", {
			className: "hidden flex-1 items-start gap-4 [@media(hover:hover)]:flex",
			children: hints.map((hint) => /* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-2",
				children: [hint.keys, /* @__PURE__ */ jsx(FooterNavText, { children: hint.label })]
			}, hint.label))
		}), showSettingsButton && /* @__PURE__ */ jsx(Button, {
			appearance: "ghost",
			variant: "secondary",
			size: "icon",
			className: "group ms-auto rounded-full bg-muted",
			onClick: onSettingsClick,
			"aria-label": "Settings",
			children: /* @__PURE__ */ jsx(Settings, { className: "size-5 text-muted-foreground transition-transform duration-300 ease-out group-hover:rotate-90 motion-reduce:transition-none" })
		})]
	});
}
CommandMenuFooter.displayName = "CommandMenu.Footer";
function CommandMenuItem({ option, onSelect, className, ...props }) {
	return /* @__PURE__ */ jsxs(CommandItem, {
		value: option.id,
		disabled: option.disabled,
		showCheckIndicator: false,
		onSelect: () => onSelect?.(option.id, option),
		className: cn("flex cursor-pointer items-center gap-2 transition-colors duration-150 motion-reduce:transition-none", className),
		...props,
		children: [
			option.avatar && /* @__PURE__ */ jsx(Avatar, {
				src: option.avatar.src,
				fallback: option.avatar.fallback || option.label.charAt(0),
				size: "sm",
				className: "size-6 shrink-0"
			}),
			option.icon && !option.avatar && /* @__PURE__ */ jsx("span", {
				className: "flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4",
				children: option.icon
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex min-w-0 flex-1 items-center gap-2 text-sm leading-5",
				children: [/* @__PURE__ */ jsx("span", {
					className: "min-w-0 truncate font-normal text-foreground",
					children: option.label
				}), option.subtitle && /* @__PURE__ */ jsx("span", {
					className: "min-w-0 truncate font-normal text-muted-foreground",
					children: option.subtitle
				})]
			}),
			option.shortcut && /* @__PURE__ */ jsx(CommandShortcutBadge, {
				className: "transition-colors duration-150 group-data-[selected=true]/command-item:bg-primary/10 group-data-[selected=true]/command-item:text-primary",
				children: option.shortcut
			})
		]
	});
}
CommandMenuItem.displayName = "CommandMenu.Item";
function CommandMenuGroupHeader({ children, className, ...props }) {
	return /* @__PURE__ */ jsx("h3", {
		"data-slot": "command-menu-group-header",
		className: cn("px-2 py-1.5 text-xs font-medium text-muted-foreground", className),
		...props,
		children
	});
}
CommandMenuGroupHeader.displayName = "CommandMenu.GroupHeader";
function CommandMenuGroupSection({ group, optionRenderer }) {
	const headingId = React.useId();
	return /* @__PURE__ */ jsxs(CommandGroup, {
		"aria-labelledby": headingId,
		className: "px-2 py-1",
		children: [/* @__PURE__ */ jsx(CommandMenuGroupHeader, {
			id: headingId,
			children: group.label
		}), /* @__PURE__ */ jsx("div", {
			className: "flex flex-col",
			children: group.options.map(optionRenderer)
		})]
	});
}
CommandMenuGroupSection.displayName = "CommandMenu.GroupSection";
function CommandMenuBodyContent({ children, groups, options, optionRenderer }) {
	if (children) return children;
	if (groups.length > 0) return groups.map((group, index) => /* @__PURE__ */ jsxs(React.Fragment, { children: [index > 0 && /* @__PURE__ */ jsx(CommandSeparator, { className: "mx-0" }), /* @__PURE__ */ jsx(CommandMenuGroupSection, {
		group,
		optionRenderer
	})] }, group.id));
	return /* @__PURE__ */ jsx("div", {
		className: "flex flex-col p-2",
		children: options.map(optionRenderer)
	});
}
function CommandMenuBody({ children, groups, options, onSelect, onClose, placeholder, emptyText, emptyState, showShortcut, shortcutText, showFooter, footerHints, showSettingsButton, onSettingsClick, maxHeight, filter }) {
	const safeMaxHeight = getCommandMenuMaxHeight(maxHeight);
	const renderOption = (option) => /* @__PURE__ */ jsx(CommandMenuItem, {
		option,
		onSelect
	}, option.id);
	return /* @__PURE__ */ jsxs(CommandNamespace, {
		filter,
		className: "rounded-none border-0 shadow-none",
		"data-slot": "command-menu",
		children: [
			/* @__PURE__ */ jsx("search", {
				"aria-label": "Command menu search",
				className: "block border-b border-input bg-background",
				children: /* @__PURE__ */ jsx(CommandInput, { render: ({ clearSearch, value, ...inputProps }) => {
					const canClose = typeof onClose === "function";
					const clearOrClose = () => {
						if (value) {
							clearSearch();
							return;
						}
						onClose?.();
					};
					return /* @__PURE__ */ jsxs("div", {
						"data-slot": "command-menu-input",
						"cmdk-input-wrapper": "",
						className: "flex h-11 items-center gap-2 px-3",
						children: [
							/* @__PURE__ */ jsx(Search, {
								className: "size-4 shrink-0 text-muted-foreground opacity-50",
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ jsx("input", {
								...inputProps,
								value,
								placeholder,
								"aria-label": placeholder,
								className: "min-w-0 flex-1 bg-transparent text-sm leading-5 text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
							}),
							showShortcut && /* @__PURE__ */ jsx(CommandShortcutBadge, { children: shortcutText }),
							/* @__PURE__ */ jsx(ClearButton, {
								size: "icon-xs",
								className: "-me-1 rounded-sm p-0 opacity-50 hover:opacity-80 focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4",
								disabled: !value && !canClose,
								"aria-label": value ? "Clear search" : canClose ? "Close command menu" : "Clear search",
								onClick: clearOrClose
							})
						]
					});
				} })
			}),
			/* @__PURE__ */ jsxs(CommandList, {
				style: { maxHeight: safeMaxHeight },
				className: "overflow-y-auto p-0",
				children: [/* @__PURE__ */ jsx(CommandEmpty, {
					className: "py-6 text-center text-sm text-muted-foreground animate-in fade-in-0 duration-200 motion-reduce:animate-none",
					children: emptyState || emptyText
				}), /* @__PURE__ */ jsx(CommandMenuBodyContent, {
					groups,
					options,
					optionRenderer: renderOption,
					children
				})]
			}),
			showFooter && /* @__PURE__ */ jsx(CommandMenuFooter, {
				hints: footerHints,
				showSettingsButton,
				onSettingsClick
			})
		]
	});
}
CommandMenuBody.displayName = "CommandMenu.Body";
function CommandMenu({ open, onOpenChange, placeholder = DEFAULT_COMMAND_MENU_PLACEHOLDER, emptyText = "No results found.", emptyState, options = [], groups = [], onSelect, showShortcut = false, shortcutText, showFooter = false, footerHints, showSettingsButton = false, onSettingsClick, className, maxHeight = DEFAULT_COMMAND_MENU_MAX_HEIGHT, filter, children }) {
	const platformShortcut = usePlatformShortcut();
	const resolvedShortcut = shortcutText ?? platformShortcut;
	return /* @__PURE__ */ jsx(CommandDialog, {
		open,
		onOpenChange,
		className: cn("max-w-[508px] sm:max-w-[508px]", className),
		children: /* @__PURE__ */ jsx(CommandMenuBody, {
			placeholder,
			emptyText,
			emptyState,
			options,
			groups,
			onSelect,
			onClose: () => onOpenChange?.(false),
			showShortcut,
			shortcutText: resolvedShortcut,
			showFooter,
			footerHints,
			showSettingsButton,
			onSettingsClick,
			maxHeight,
			filter,
			children
		})
	});
}
CommandMenu.displayName = "CommandMenu";
function CommandMenuPanel({ placeholder = DEFAULT_COMMAND_MENU_PLACEHOLDER, emptyText = "No results found.", emptyState, options = [], groups = [], onSelect, showShortcut = false, shortcutText, showFooter = false, footerHints, showSettingsButton = false, onSettingsClick, className, maxHeight = DEFAULT_COMMAND_MENU_MAX_HEIGHT, filter, children }) {
	const platformShortcut = usePlatformShortcut();
	const resolvedShortcut = shortcutText ?? platformShortcut;
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "command-menu-panel",
		className: cn(COMMAND_MENU_SHELL_CLASS_NAME, className),
		children: /* @__PURE__ */ jsx(CommandMenuBody, {
			placeholder,
			emptyText,
			emptyState,
			options,
			groups,
			onSelect,
			showShortcut,
			shortcutText: resolvedShortcut,
			showFooter,
			footerHints,
			showSettingsButton,
			onSettingsClick,
			maxHeight,
			filter,
			children
		})
	});
}
CommandMenuPanel.displayName = "CommandMenu.Panel";
//#endregion
export { CommandMenu, CommandMenuFooter, CommandMenuGroupHeader, CommandMenuItem, CommandMenuPanel, CommandShortcutBadge, FooterNavIcon, FooterNavText, defaultFooterHints };

//# sourceMappingURL=index188.js.map