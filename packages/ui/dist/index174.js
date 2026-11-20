import { cn } from "./index2.js";
import { Badge } from "./index3.js";
import { Button } from "./index6.js";
import { Avatar } from "./index14.js";
import { Progress } from "./index15.js";
import { Rating } from "./index16.js";
import { SparklineChart } from "./index21.js";
import { Switch } from "./index40.js";
import { dataTableTouchTargetClassName } from "./index173.js";
import { ArrowDown, ArrowUp, MoreHorizontal } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/organisms/content/DataTable/DataTableCell.tsx
var textToneClassName = {
	foreground: "text-foreground",
	secondary: "text-secondary-foreground",
	muted: "text-muted-foreground",
	success: "text-success",
	warning: "text-warning",
	destructive: "text-destructive"
};
function getSentiment(value) {
	if (value > 0) return "positive";
	if (value < 0) return "negative";
	return "neutral";
}
function formatTrendValue(value) {
	const absoluteValue = Math.abs(value);
	return `${Number.isInteger(absoluteValue) ? absoluteValue : absoluteValue.toFixed(1)}%`;
}
function getActionButtonSize({ children, icon, iconOnly, size }) {
	if (size) return size;
	return iconOnly ?? (icon && !children) ? "icon-sm" : "sm";
}
function DataTableCellRoot({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "data-table-cell-content",
		className: cn("flex min-w-0 items-center gap-3", className),
		...props
	});
}
DataTableCellRoot.displayName = "DataTableCell";
function DataTableTextCell({ className, primary, children, supportingText, lead = true, tone = lead ? "foreground" : "secondary", supportingTone = "muted", primaryClassName, supportingClassName, ...props }) {
	const primaryContent = primary ?? children;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "data-table-cell-text",
		className: cn("flex min-w-0 flex-col", className),
		...props,
		children: [/* @__PURE__ */ jsx("span", {
			className: cn("truncate text-sm", lead ? "font-medium" : "font-regular", textToneClassName[tone], primaryClassName),
			children: primaryContent
		}), supportingText ? /* @__PURE__ */ jsx("span", {
			className: cn("truncate text-sm font-light", textToneClassName[supportingTone], supportingClassName),
			children: supportingText
		}) : null]
	});
}
DataTableTextCell.displayName = "DataTableCell.Text";
function DataTableAvatarCell({ className, name, supportingText, src, alt = "", fallback, avatar, avatarSize = "lg", avatarShape = "circle", lead = true, ...props }) {
	return /* @__PURE__ */ jsxs(DataTableCellRoot, {
		className,
		...props,
		children: [avatar ?? /* @__PURE__ */ jsx(Avatar, {
			src,
			alt,
			fallback: fallback ?? (typeof name === "string" ? name : void 0),
			size: avatarSize,
			shape: avatarShape
		}), /* @__PURE__ */ jsx(DataTableTextCell, {
			className: "min-w-0",
			primary: name,
			supportingText,
			lead
		})]
	});
}
DataTableAvatarCell.displayName = "DataTableCell.Avatar";
function DataTableBadgesCell({ className, items, max = items.length, overflowLabel = (count) => `+${count}`, size = "sm", color = "secondary", variant = "soft", shape = "rounded", ...props }) {
	const visibleCount = Math.max(0, Math.min(items.length, max));
	const visibleItems = items.slice(0, visibleCount);
	const overflowCount = items.length - visibleItems.length;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "data-table-cell-badges",
		className: cn("flex min-w-0 flex-wrap items-center gap-1", className),
		...props,
		children: [visibleItems.map((item, index) => /* @__PURE__ */ jsx(Badge, {
			color: item.color ?? color,
			variant: item.variant ?? variant,
			shape: item.shape ?? shape,
			size,
			className: item.className,
			children: item.label
		}, `${String(item.label)}-${index}`)), overflowCount > 0 ? /* @__PURE__ */ jsx(Badge, {
			color: "secondary",
			variant: "soft",
			shape,
			size,
			children: overflowLabel(overflowCount)
		}) : null]
	});
}
DataTableBadgesCell.displayName = "DataTableCell.Badges";
function DataTableProgressCell({ className, value, max = 100, label, supportingText, progressClassName, ...props }) {
	const percentage = Math.min(100, Math.max(0, value / (Number.isFinite(max) && max > 0 ? max : 100) * 100));
	const visibleLabel = label ?? `${Math.round(percentage)}%`;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "data-table-cell-progress",
		className: cn("flex min-w-40 items-center gap-3", className),
		...props,
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "w-10 shrink-0 text-sm text-secondary-foreground",
				children: visibleLabel
			}),
			/* @__PURE__ */ jsx(Progress, {
				value: percentage,
				className: cn("min-w-24 flex-1", progressClassName)
			}),
			supportingText ? /* @__PURE__ */ jsx("span", {
				className: "shrink-0 text-sm text-foreground",
				children: supportingText
			}) : null
		]
	});
}
DataTableProgressCell.displayName = "DataTableCell.Progress";
function DataTableTrendCell({ className, value, sentiment = getSentiment(value), showIcon = true, formatValue = formatTrendValue, ...props }) {
	const Icon = sentiment === "positive" ? ArrowUp : sentiment === "negative" ? ArrowDown : null;
	return /* @__PURE__ */ jsxs("span", {
		"data-slot": "data-table-cell-trend",
		className: cn("inline-flex items-center gap-1 text-sm font-medium", sentiment === "positive" ? "text-success" : sentiment === "negative" ? "text-destructive" : "text-secondary-foreground", className),
		...props,
		children: [showIcon && Icon ? /* @__PURE__ */ jsx(Icon, {
			className: "size-3",
			"aria-hidden": "true"
		}) : null, formatValue(value)]
	});
}
DataTableTrendCell.displayName = "DataTableCell.Trend";
function DataTableSparklineCell({ className, data, color = "primary", width = 108, height = 24, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "data-table-cell-sparkline",
		className: cn("flex items-center", className),
		...props,
		children: /* @__PURE__ */ jsx(SparklineChart, {
			data,
			color,
			width,
			height
		})
	});
}
DataTableSparklineCell.displayName = "DataTableCell.Sparkline";
function DataTableRatingCell({ className, size = "md", ...props }) {
	return /* @__PURE__ */ jsx(Rating, {
		"data-slot": "data-table-cell-rating",
		className,
		size,
		...props
	});
}
DataTableRatingCell.displayName = "DataTableCell.Rating";
function DataTableSwitchCell(props) {
	return /* @__PURE__ */ jsx(Switch, {
		"data-slot": "data-table-cell-switch",
		size: "sm",
		...props
	});
}
DataTableSwitchCell.displayName = "DataTableCell.Switch";
function DataTableActionsCell({ className, actions, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "data-table-cell-actions",
		className: cn("flex items-center justify-end gap-1", className),
		...props,
		children: actions.map((action) => {
			const iconOnly = action.iconOnly ?? !action.children;
			const size = getActionButtonSize({
				children: action.children,
				icon: action.icon,
				iconOnly,
				size: action.size
			});
			return /* @__PURE__ */ jsx(Button, {
				appearance: action.appearance ?? "ghost",
				variant: action.variant ?? "secondary",
				size,
				iconOnly,
				"aria-label": action.label,
				onClick: action.onClick,
				className: cn(dataTableTouchTargetClassName, action.className),
				children: action.icon ?? action.children ?? /* @__PURE__ */ jsx(MoreHorizontal, {})
			}, action.label);
		})
	});
}
DataTableActionsCell.displayName = "DataTableCell.Actions";
var DataTableCell = Object.assign(DataTableCellRoot, {
	Root: DataTableCellRoot,
	Text: DataTableTextCell,
	Avatar: DataTableAvatarCell,
	Badges: DataTableBadgesCell,
	Progress: DataTableProgressCell,
	Trend: DataTableTrendCell,
	Sparkline: DataTableSparklineCell,
	Rating: DataTableRatingCell,
	Switch: DataTableSwitchCell,
	Actions: DataTableActionsCell
});
//#endregion
export { DataTableActionsCell, DataTableAvatarCell, DataTableBadgesCell, DataTableCell, DataTableCellRoot, DataTableProgressCell, DataTableRatingCell, DataTableSparklineCell, DataTableSwitchCell, DataTableTextCell, DataTableTrendCell };

//# sourceMappingURL=index174.js.map