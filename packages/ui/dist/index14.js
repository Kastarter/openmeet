"use client";
import { cn } from "./index2.js";
import { cva } from "class-variance-authority";
import { Check, Pencil, Plus, Star, User } from "lucide-react";
import * as React from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Avatar } from "@base-ui/react/avatar";
//#region src/components/molecules/data/Avatar/Avatar.tsx
var AvatarGroupContext = React.createContext(null);
function useAvatarGroupContext() {
	return React.useContext(AvatarGroupContext);
}
function getAvatarGroupMax(max) {
	return typeof max === "number" && Number.isFinite(max) && max > 0 ? Math.floor(max) : null;
}
var avatarVariants = cva("relative flex shrink-0", {
	variants: {
		size: {
			xs: "size-6",
			sm: "size-8",
			md: "size-10",
			lg: "size-12",
			xl: "size-14",
			"2xl": "size-16"
		},
		shape: {
			circle: "rounded-full",
			rounded: "rounded-lg"
		}
	},
	defaultVariants: {
		size: "sm",
		shape: "rounded"
	}
});
var ringColorMap = {
	primary: "ring-2 ring-ring",
	success: "ring-2 ring-success",
	warning: "ring-2 ring-warning",
	destructive: "ring-2 ring-destructive"
};
var softColorMap = {
	primary: {
		bg: "bg-primary/10",
		text: "text-primary"
	},
	indigo: {
		bg: "bg-indigo-500/10",
		text: "text-indigo-500"
	},
	purple: {
		bg: "bg-purple-500/10",
		text: "text-purple-500"
	},
	success: {
		bg: "bg-success/10",
		text: "text-success"
	},
	warning: {
		bg: "bg-warning/10",
		text: "text-warning"
	},
	slate: {
		bg: "bg-slate-400/10",
		text: "text-slate-400"
	}
};
var DEFAULT_FALLBACK_BG = "bg-muted";
var DEFAULT_FALLBACK_TEXT = "text-foreground";
var GROUP_FALLBACK_BG = "bg-[color-mix(in_srgb,var(--background)_97%,var(--foreground)_3%)]";
var initialsSizeMap = {
	xs: "text-[10px]",
	sm: "text-xs",
	md: "text-sm",
	lg: "text-base",
	xl: "text-lg",
	"2xl": "text-xl"
};
var groupTextSizeMap = {
	xs: "text-xs leading-4",
	sm: "text-xs leading-4",
	md: "text-xs leading-4",
	lg: "text-xs leading-4",
	xl: "text-xs leading-4",
	"2xl": "text-xs leading-4"
};
var placeholderIconSizeMap = {
	xs: "size-3",
	sm: "size-4",
	md: "size-5",
	lg: "size-6",
	xl: "size-7",
	"2xl": "size-8"
};
var statusIndicatorSizeMap = {
	xs: "size-2",
	sm: "size-2.5",
	md: "size-3",
	lg: "size-3.5",
	xl: "size-4",
	"2xl": "size-5"
};
var badgeSizeMap = {
	xs: "size-3.5",
	sm: "size-4",
	md: "size-5",
	lg: "size-6",
	xl: "size-7",
	"2xl": "size-8"
};
var indicatorLabelMap = {
	online: "Online",
	away: "Away",
	busy: "Busy",
	offline: "Offline",
	success: "Success",
	verified: "Verified",
	upload: "Upload",
	edit: "Edit"
};
var badgeIconSizeMap = {
	xs: "size-2",
	sm: "size-2.5",
	md: "size-3",
	lg: "size-3.5",
	xl: "size-4",
	"2xl": "size-5"
};
var groupAvatarSizeMap = {
	xs: "size-7",
	sm: "size-8",
	md: "size-9",
	lg: "size-12",
	xl: "size-14",
	"2xl": "size-16"
};
var groupAddIconSizeMap = {
	xs: "size-6",
	sm: "size-6",
	md: "size-6",
	lg: "size-6",
	xl: "size-7",
	"2xl": "size-8"
};
var groupSpacingMap = {
	xs: "-space-x-2.5",
	sm: "-space-x-3",
	md: "-space-x-3.5",
	lg: "-space-x-5",
	xl: "-space-x-6",
	"2xl": "-space-x-7"
};
var pillPaddingMap = {
	xs: "px-0.5 py-0.5",
	sm: "px-1 py-1",
	md: "px-1 py-1",
	lg: "p-1",
	xl: "px-2 py-2",
	"2xl": "px-2.5 py-2.5"
};
var pillTextPaddingMap = {
	xs: "px-1",
	sm: "px-1.5",
	md: "px-2",
	lg: "px-2",
	xl: "px-3",
	"2xl": "px-3.5"
};
function getInitials(name) {
	if (!name) return "";
	const parts = name.split(" ");
	if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
	return name.slice(0, 2).toUpperCase();
}
function AvatarIndicator({ indicator, indicatorPosition, sizeKey }) {
	if (!indicator) return null;
	const indicatorSize = statusIndicatorSizeMap[sizeKey];
	const badgeSize = badgeSizeMap[sizeKey];
	const badgeIconSize = badgeIconSizeMap[sizeKey];
	const dotPosition = indicatorPosition === "top-right" ? "absolute top-0 end-0" : "absolute bottom-0 end-0";
	const badgePosition = indicatorPosition === "top-right" ? "absolute -top-1 -end-1" : "absolute -bottom-0.5 -end-0.5";
	const dotColor = {
		online: "bg-success",
		away: "bg-warning",
		busy: "bg-destructive",
		offline: "bg-muted"
	}[indicator];
	if (dotColor) {
		const isActive = indicator !== "offline";
		return /* @__PURE__ */ jsx("span", {
			role: "status",
			"aria-label": indicatorLabelMap[indicator],
			className: cn(dotPosition, "block rounded-full border-2 border-background", dotColor, indicatorSize, isActive && "delight-status-pulse")
		});
	}
	switch (indicator) {
		case "success": return /* @__PURE__ */ jsx("div", {
			role: "img",
			"aria-label": indicatorLabelMap[indicator],
			className: cn(badgePosition, "flex items-center justify-center rounded-full bg-success", badgeSize),
			children: /* @__PURE__ */ jsx(Check, {
				"aria-hidden": "true",
				className: cn("text-white stroke-[3]", badgeIconSize)
			})
		});
		case "verified": return /* @__PURE__ */ jsx("div", {
			role: "img",
			"aria-label": indicatorLabelMap[indicator],
			className: cn(badgePosition, "flex items-center justify-center rounded-full bg-warning delight-badge-shimmer", badgeSize),
			children: /* @__PURE__ */ jsx(Star, {
				"aria-hidden": "true",
				className: cn("text-white fill-current", badgeIconSize)
			})
		});
		case "upload": return /* @__PURE__ */ jsx("div", {
			role: "img",
			"aria-label": indicatorLabelMap[indicator],
			className: cn(badgePosition, "flex items-center justify-center rounded-full bg-slate-400 border border-background", badgeSize),
			children: /* @__PURE__ */ jsx(Plus, {
				"aria-hidden": "true",
				className: cn("text-white", badgeIconSize)
			})
		});
		case "edit": return /* @__PURE__ */ jsx("div", {
			role: "img",
			"aria-label": indicatorLabelMap[indicator],
			className: cn(badgePosition, "flex items-center justify-center rounded-full bg-background border-2 border-border", badgeSize),
			children: /* @__PURE__ */ jsx(Pencil, {
				"aria-hidden": "true",
				className: cn("text-foreground", badgeIconSize)
			})
		});
		default: return null;
	}
}
var Avatar$1 = React.forwardRef(function Avatar$2({ src, alt, fallback, icon, size: sizeProp = "sm", shape: shapeProp = "rounded", type, ring, indicator, indicatorPosition = "top-right", softColor, className }, ref) {
	const groupContext = useAvatarGroupContext();
	const size = groupContext?.size ?? sizeProp;
	const shape = groupContext?.shape ?? shapeProp;
	const sizeKey = size || "sm";
	const resolvedType = type ?? (src ? "image" : icon ? "icon" : fallback || alt ? "initials" : "icon");
	const getRingClasses = () => {
		if (!ring) return "";
		if (ring === true) return ringColorMap.primary;
		return ringColorMap[ring];
	};
	const shapeClass = shape === "circle" ? "rounded-full" : "rounded-lg";
	const sizeClasses = groupContext ? cn("relative flex shrink-0", groupAvatarSizeMap[sizeKey], shapeClass) : avatarVariants({
		size,
		shape
	});
	const getFallbackStyles = () => {
		if (softColor) return cn(softColorMap[softColor].bg, softColorMap[softColor].text);
		return cn(groupContext ? GROUP_FALLBACK_BG : DEFAULT_FALLBACK_BG, DEFAULT_FALLBACK_TEXT);
	};
	const getBackgroundClass = () => {
		if (resolvedType === "image" && src) return "";
		if (softColor) return softColorMap[softColor].bg;
		return groupContext ? GROUP_FALLBACK_BG : DEFAULT_FALLBACK_BG;
	};
	return /* @__PURE__ */ jsxs("div", {
		ref,
		"data-slot": "avatar",
		className: cn("relative inline-block", sizeClasses, getBackgroundClass(), getRingClasses(), className),
		children: [/* @__PURE__ */ jsxs(Avatar.Root, {
			"data-slot": "avatar-root",
			"data-size": size,
			className: cn("relative flex size-full shrink-0 select-none overflow-hidden", shapeClass),
			children: [resolvedType === "image" && src && /* @__PURE__ */ jsx(Avatar.Image, {
				"data-slot": "avatar-image",
				src,
				alt: alt ?? "",
				className: cn("aspect-square size-full object-cover delight-fade-in", shapeClass)
			}), /* @__PURE__ */ jsx(Avatar.Fallback, {
				"data-slot": "avatar-fallback",
				className: cn("flex size-full items-center justify-center font-normal", shapeClass, getFallbackStyles(), initialsSizeMap[sizeKey]),
				children: fallback || alt ? getInitials(fallback || alt) : icon ?? /* @__PURE__ */ jsx(User, { className: cn(softColor ? softColorMap[softColor].text : "text-muted-foreground", placeholderIconSizeMap[sizeKey]) })
			})]
		}), /* @__PURE__ */ jsx(AvatarIndicator, {
			indicator,
			indicatorPosition,
			sizeKey
		})]
	});
});
Avatar$1.displayName = "Avatar";
function getVisibleAvatarKey(child, position) {
	return React.isValidElement(child) && child.key !== null ? child.key : `avatar-slot-${position}`;
}
function AvatarGroupPillText({ pillText, remainingCount, sizeKey }) {
	if (!pillText) return /* @__PURE__ */ jsxs("span", {
		className: cn("text-foreground", groupTextSizeMap[sizeKey]),
		children: ["+", remainingCount]
	});
	const parts = pillText.split("{count}");
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		parts[0] && /* @__PURE__ */ jsx("span", {
			className: "text-muted-foreground",
			children: parts[0]
		}),
		/* @__PURE__ */ jsxs("span", {
			"data-slot": "avatar-group-pill-count",
			className: "text-foreground",
			children: ["+", remainingCount]
		}),
		parts[1] && /* @__PURE__ */ jsx("span", {
			className: "text-muted-foreground",
			children: parts[1]
		})
	] });
}
function AvatarGroup({ max, size = "lg", children, className, variant = "default", pillText, showAddButton, onAddClick, ...props }) {
	const childArray = React.Children.toArray(children);
	const safeMax = getAvatarGroupMax(max);
	const visibleChildren = safeMax === null ? childArray : childArray.slice(0, safeMax);
	const remainingCount = safeMax === null ? 0 : Math.max(0, childArray.length - safeMax);
	const sizeKey = size || "lg";
	const contextValue = React.useMemo(() => ({
		size,
		shape: "circle"
	}), [size]);
	const avatarsContent = /* @__PURE__ */ jsxs("div", {
		"data-slot": "avatar-group-stack",
		className: cn("flex items-center", groupSpacingMap[sizeKey]),
		children: [
			visibleChildren.map((child, position) => /* @__PURE__ */ jsx("div", {
				className: "ring-2 ring-background rounded-full delight-stagger",
				style: {
					zIndex: position + 1,
					"--delight-delay": `${position * 50}ms`
				},
				children: child
			}, getVisibleAvatarKey(child, position))),
			remainingCount > 0 && variant === "default" && /* @__PURE__ */ jsx("div", {
				role: "img",
				"aria-label": `${remainingCount} more`,
				className: cn("relative flex shrink-0 items-center justify-center rounded-full ring-2 ring-background", GROUP_FALLBACK_BG, groupAvatarSizeMap[sizeKey]),
				style: { zIndex: visibleChildren.length + 1 },
				children: /* @__PURE__ */ jsxs("span", {
					"aria-hidden": "true",
					className: cn("text-foreground font-normal", groupTextSizeMap[sizeKey]),
					children: ["+", remainingCount]
				})
			}),
			showAddButton && variant === "default" && /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onAddClick,
				"aria-label": "Add avatar",
				className: cn("flex shrink-0 items-center justify-center rounded-full ring-2 ring-background hover:bg-muted-foreground/10 transition-colors", GROUP_FALLBACK_BG, groupAvatarSizeMap[sizeKey]),
				style: { zIndex: visibleChildren.length + 1 },
				children: /* @__PURE__ */ jsx(Plus, { className: cn("text-muted-foreground", groupAddIconSizeMap[sizeKey]) })
			})
		]
	});
	if (variant === "pill") return /* @__PURE__ */ jsx(AvatarGroupContext.Provider, {
		value: contextValue,
		children: /* @__PURE__ */ jsxs("div", {
			"data-slot": "avatar-group",
			className: cn("inline-flex items-center rounded-full bg-background border border-border shadow-sm", pillPaddingMap[sizeKey], className),
			...props,
			children: [avatarsContent, remainingCount > 0 && /* @__PURE__ */ jsx("span", {
				"data-slot": "avatar-group-pill-text",
				className: cn(pillTextPaddingMap[sizeKey], groupTextSizeMap[sizeKey]),
				children: /* @__PURE__ */ jsx(AvatarGroupPillText, {
					pillText,
					remainingCount,
					sizeKey
				})
			})]
		})
	});
	return /* @__PURE__ */ jsx(AvatarGroupContext.Provider, {
		value: contextValue,
		children: /* @__PURE__ */ jsx("div", {
			"data-slot": "avatar-group",
			className: cn("inline-flex items-center", className),
			...props,
			children: avatarsContent
		})
	});
}
AvatarGroup.displayName = "AvatarGroup";
//#endregion
export { Avatar$1 as Avatar, AvatarGroup };

//# sourceMappingURL=index14.js.map