import { cn } from "./index2.js";
import { Badge } from "./index3.js";
import { Avatar } from "./index14.js";
import { Tag as Tag$1 } from "./index97.js";
import { TooltipCompound } from "./index112.js";
import { HelpCircle } from "lucide-react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/molecules/forms/DisplayValue/DisplayValue.tsx
function getDisplayTagKey(tag) {
	return tag.id ?? `${tag.label}:${tag.avatarAlt ?? "no-avatar"}`;
}
function DisplayValueLabel({ label, helpIcon, helpTooltip }) {
	if (!label) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: "flex items-center gap-0.5",
		children: [/* @__PURE__ */ jsx("span", {
			className: "text-sm font-medium leading-5 text-secondary-foreground dark:text-text-quaternary",
			children: label
		}), helpIcon && /* @__PURE__ */ jsx(TooltipCompound, {
			trigger: /* @__PURE__ */ jsx("button", {
				type: "button",
				className: "text-muted-foreground hover:text-text-quaternary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full transition-colors duration-200 ease-smooth motion-reduce:transition-none",
				"aria-label": helpTooltip || `Help for ${label}`,
				children: /* @__PURE__ */ jsx(HelpCircle, { className: "size-4" })
			}),
			content: helpTooltip || label
		})]
	});
}
function DisplayValueHint({ hint }) {
	if (!hint) return null;
	return /* @__PURE__ */ jsx("p", {
		className: "text-sm font-normal leading-5 text-muted-foreground dark:text-muted-foreground w-full",
		children: hint
	});
}
function DisplayValueContent({ type, icon, value, children, leadingText, trailingText, displayPaddingY, linkHref, tags, avatarProps, avatarSupportingText, badgeProps, badgeLabel }) {
	switch (type) {
		case "icon-leading": return /* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-2 flex-1 min-w-0",
			children: [icon && /* @__PURE__ */ jsx("span", {
				className: "shrink-0 text-text-quaternary [&>svg]:size-5",
				children: icon
			}), /* @__PURE__ */ jsx("span", {
				className: "text-base font-normal leading-6 text-foreground dark:text-foreground truncate",
				children: value ?? children
			})]
		});
		case "leading-text": return /* @__PURE__ */ jsxs("div", {
			className: "flex items-start w-full",
			children: [leadingText && /* @__PURE__ */ jsx("div", {
				className: cn("flex items-center gap-1 overflow-hidden", displayPaddingY),
				children: /* @__PURE__ */ jsx("span", {
					className: "text-base font-normal leading-6 text-secondary-foreground dark:text-text-quaternary whitespace-nowrap",
					children: leadingText
				})
			}), /* @__PURE__ */ jsx("div", {
				className: cn("flex-1 flex items-center gap-2 min-w-0", displayPaddingY, "ps-3"),
				children: /* @__PURE__ */ jsx("span", {
					className: "text-base font-normal leading-6 text-foreground dark:text-foreground truncate",
					children: value ?? children
				})
			})]
		});
		case "trailing-text": return /* @__PURE__ */ jsxs("div", {
			className: "flex items-start w-full",
			children: [/* @__PURE__ */ jsx("div", {
				className: cn("flex-1 flex items-center gap-2 min-w-0", displayPaddingY),
				children: /* @__PURE__ */ jsx("span", {
					className: "text-base font-normal leading-6 text-foreground dark:text-foreground truncate",
					children: value ?? children
				})
			}), trailingText && /* @__PURE__ */ jsx("div", {
				className: cn("flex items-center gap-1 overflow-hidden px-3", displayPaddingY),
				children: /* @__PURE__ */ jsx("span", {
					className: "text-base font-normal leading-6 text-secondary-foreground dark:text-text-quaternary whitespace-nowrap",
					children: trailingText
				})
			})]
		});
		case "link": return /* @__PURE__ */ jsx("div", {
			className: "flex items-center gap-2 flex-1 min-w-0",
			children: linkHref ? /* @__PURE__ */ jsx("a", {
				href: linkHref,
				className: "text-sm font-normal leading-5 text-primary hover:text-primary dark:text-primary dark:hover:text-primary truncate transition-colors duration-200 ease-smooth motion-reduce:transition-none hover:underline",
				target: "_blank",
				rel: "noopener noreferrer",
				children: value ?? children ?? linkHref
			}) : /* @__PURE__ */ jsx("span", {
				className: "text-sm font-normal leading-5 text-primary dark:text-primary truncate",
				children: value ?? children
			})
		});
		case "tags": return /* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-1.5 flex-wrap",
			children: [tags?.map((tag) => /* @__PURE__ */ jsx(Tag$1, {
				size: "md",
				avatar: tag.avatar,
				...tag,
				children: tag.label
			}, getDisplayTagKey(tag))), children]
		});
		case "avatar": return /* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ jsx(Avatar, {
				size: "lg",
				...avatarProps
			}), /* @__PURE__ */ jsxs("div", {
				className: "flex flex-col",
				children: [/* @__PURE__ */ jsx("span", {
					className: "text-sm font-semibold leading-5 text-foreground dark:text-foreground",
					children: value ?? children ?? avatarProps?.fallback
				}), avatarSupportingText && /* @__PURE__ */ jsx("span", {
					className: "text-sm font-normal leading-5 text-muted-foreground dark:text-muted-foreground",
					children: avatarSupportingText
				})]
			})]
		});
		case "badge": return /* @__PURE__ */ jsx("div", {
			className: "flex items-center gap-2 flex-1 min-w-0",
			children: /* @__PURE__ */ jsx(Badge, {
				variant: "dot",
				color: "success",
				...badgeProps,
				children: badgeLabel ?? value ?? children
			})
		});
		default: return /* @__PURE__ */ jsx("div", {
			className: "flex items-center gap-2 flex-1 min-w-0",
			children: /* @__PURE__ */ jsx("span", {
				className: "text-base font-normal leading-6 text-foreground dark:text-foreground truncate",
				children: value ?? children ?? /* @__PURE__ */ jsx("span", {
					className: "text-muted-foreground dark:text-text-quaternary italic",
					children: "—"
				})
			})
		});
	}
}
var DisplayValue = React.forwardRef(({ className, label, value, hint, helpIcon = false, helpTooltip, icon, size = "sm", type = "default", rtl = false, leadingText, trailingText, linkHref, avatarProps, avatarSupportingText, badgeProps, badgeLabel, tags, children, ...props }, ref) => {
	const isRTL = rtl;
	const displayPaddingY = size === "md" ? "py-2.5" : "py-2";
	return /* @__PURE__ */ jsxs("div", {
		ref,
		"data-slot": "display-value",
		dir: isRTL ? "rtl" : void 0,
		className: cn("flex flex-col gap-1.5", type === "tags" || type === "avatar" || type === "badge" ? "w-[400px]" : "w-[320px]", className),
		...props,
		children: [
			/* @__PURE__ */ jsx(DisplayValueLabel, {
				label,
				helpIcon,
				helpTooltip
			}),
			/* @__PURE__ */ jsx("div", {
				"data-slot": "display-value-content",
				className: cn("flex items-center gap-2 w-full rounded-md", type !== "leading-text" && type !== "trailing-text" && displayPaddingY),
				children: /* @__PURE__ */ jsx(DisplayValueContent, {
					type,
					icon,
					value,
					leadingText,
					trailingText,
					displayPaddingY,
					linkHref,
					tags,
					avatarProps,
					avatarSupportingText,
					badgeProps,
					badgeLabel,
					children
				})
			}),
			/* @__PURE__ */ jsx(DisplayValueHint, { hint })
		]
	});
});
DisplayValue.displayName = "DisplayValue";
//#endregion
export { DisplayValue };

//# sourceMappingURL=index113.js.map