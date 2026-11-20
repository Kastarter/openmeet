import { cn } from "./index2.js";
import { createSafeContext } from "./index19.js";
import * as React from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import * as RechartsPrimitive from "recharts";
//#region src/components/ui/chart.tsx
var THEMES = {
	light: "",
	dark: ".dark"
};
var SAFE_CSS_COLOR_PATTERN = /^(?:#[\da-fA-F]{3,8}|(?:rgb|hsl|oklch|color-mix)\([^)]+\)|var\(--[a-zA-Z0-9-_]+\)|[a-zA-Z]+)$/;
/**
* Categorical chart palette resolved from the design tokens. Mode-aware via
* `--chart-*` tokens (see src/tokens.css). Use this palette by default; fall
* back to `CHART_NEUTRAL_COLOR` for baseline / "other" series.
*
* Hue order: teal (brand) → violet → amber → pink → sky.
* Each hue meets >=3:1 against both #ffffff (light) and #161616 (dark).
*/
var CHART_PALETTE = [
	"var(--chart-1)",
	"var(--chart-2)",
	"var(--chart-3)",
	"var(--chart-4)",
	"var(--chart-5)"
];
/** Neutral / baseline color for "other" or background data series. */
var CHART_NEUTRAL_COLOR = "var(--slate-500)";
var [ChartContext, useChart] = createSafeContext("ChartContainer");
function ChartContainer({ id, className, children, config, ...props }) {
	const uniqueId = React.useId();
	const chartId = `chart-${id || uniqueId.replace(/:/g, "")}`;
	const contextValue = React.useMemo(() => ({ config }), [config]);
	return /* @__PURE__ */ jsx(ChartContext.Provider, {
		value: contextValue,
		children: /* @__PURE__ */ jsxs("div", {
			"data-slot": "chart",
			"data-chart": chartId,
			className: cn("[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-radial-bar-background-sector]:fill-muted [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border flex aspect-video justify-center text-xs [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-hidden [&_.recharts-sector]:outline-hidden [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-surface]:outline-hidden", className),
			...props,
			children: [/* @__PURE__ */ jsx(ChartStyle, {
				id: chartId,
				config
			}), /* @__PURE__ */ jsx(RechartsPrimitive.ResponsiveContainer, {
				minWidth: 0,
				initialDimension: {
					width: 1,
					height: 1
				},
				children
			})]
		})
	});
}
var ChartStyle = ({ id, config }) => {
	const colorConfig = React.useMemo(() => Object.entries(config).filter(([, config]) => config.theme || config.color), [config]);
	const cssText = React.useMemo(() => {
		if (!colorConfig.length) return "";
		return Object.entries(THEMES).map(([theme, prefix]) => `
${prefix} [data-chart="${id.replace(/["\\]/g, "\\$&")}"] {
${colorConfig.map(([key, itemConfig]) => {
			const color = itemConfig.theme?.[theme] || itemConfig.color;
			return color && SAFE_CSS_COLOR_PATTERN.test(color) ? `  --color-${key}: ${color};` : null;
		}).filter(Boolean).join("\n")}
}
`).join("\n");
	}, [colorConfig, id]);
	if (!colorConfig.length) return null;
	return /* @__PURE__ */ jsx("style", { children: cssText });
};
var ChartTooltip = RechartsPrimitive.Tooltip;
function ChartTooltipContent({ active, payload, className, indicator = "dot", hideLabel = false, hideIndicator = false, label, labelFormatter, labelClassName, formatter, color, nameKey, labelKey }) {
	const { config } = useChart();
	const visiblePayload = React.useMemo(() => payload ? getVisiblePayloadItems(payload) : [], [payload]);
	const tooltipLabel = React.useMemo(() => {
		if (hideLabel || !visiblePayload.length) return null;
		const [item] = visiblePayload;
		const itemConfig = getPayloadConfigFromPayload(config, item, `${labelKey || item?.dataKey || item?.name || "value"}`);
		const value = !labelKey && typeof label === "string" ? config[label]?.label || label : itemConfig?.label;
		if (labelFormatter) return /* @__PURE__ */ jsx("div", {
			className: cn("font-medium", labelClassName),
			children: labelFormatter(value, visiblePayload)
		});
		if (!value) return null;
		return /* @__PURE__ */ jsx("div", {
			className: cn("font-medium", labelClassName),
			children: value
		});
	}, [
		label,
		labelFormatter,
		visiblePayload,
		hideLabel,
		labelClassName,
		config,
		labelKey
	]);
	if (!active || !visiblePayload.length) return null;
	const nestLabel = visiblePayload.length === 1 && indicator !== "dot";
	return /* @__PURE__ */ jsxs("div", {
		className: cn("border-border/50 bg-background gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs shadow-xl grid min-w-[8rem] items-start", className),
		children: [!nestLabel ? tooltipLabel : null, /* @__PURE__ */ jsx("div", {
			className: "grid gap-1.5",
			children: visiblePayload.map((item, index) => {
				const key = `${nameKey || item.name || item.dataKey || "value"}`;
				const itemKey = getPayloadItemKey(item, index, key);
				const itemConfig = getPayloadConfigFromPayload(config, item, key);
				const indicatorColor = color || item.payload?.fill || item.color;
				return /* @__PURE__ */ jsx("div", {
					className: cn("[&>svg]:text-muted-foreground flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5", indicator === "dot" && "items-center"),
					children: formatter && item?.value !== void 0 && item.name ? formatter(item.value, item.name, item, index, item.payload) : /* @__PURE__ */ jsxs(Fragment, { children: [itemConfig?.icon ? /* @__PURE__ */ jsx(itemConfig.icon, {}) : !hideIndicator && /* @__PURE__ */ jsx("div", {
						className: cn("shrink-0 rounded-[2px] border-(--color-border) bg-(--color-bg)", {
							"h-2.5 w-2.5": indicator === "dot",
							"w-1": indicator === "line",
							"w-0 border-[1.5px] border-dashed bg-transparent": indicator === "dashed",
							"my-0.5": nestLabel && indicator === "dashed"
						}),
						style: {
							"--color-bg": indicatorColor,
							"--color-border": indicatorColor
						}
					}), /* @__PURE__ */ jsxs("div", {
						className: cn("flex flex-1 justify-between leading-none", nestLabel ? "items-end" : "items-center"),
						children: [/* @__PURE__ */ jsxs("div", {
							className: "grid gap-1.5",
							children: [nestLabel ? tooltipLabel : null, /* @__PURE__ */ jsx("span", {
								className: "text-muted-foreground",
								children: itemConfig?.label || item.name
							})]
						}), item.value !== void 0 && item.value !== null && /* @__PURE__ */ jsx("span", {
							className: "text-foreground font-mono font-medium tabular-nums",
							children: item.value.toLocaleString()
						})]
					})] })
				}, itemKey);
			})
		})]
	});
}
var ChartLegend = RechartsPrimitive.Legend;
function ChartLegendContent({ className, hideIcon = false, payload, verticalAlign = "bottom", nameKey }) {
	const { config } = useChart();
	if (!payload?.length) return null;
	const visiblePayload = getVisiblePayloadItems(payload);
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex items-center justify-center gap-4", verticalAlign === "top" ? "pb-3" : "pt-3", className),
		children: visiblePayload.map((item, index) => {
			const key = `${nameKey || item.dataKey || "value"}`;
			const itemKey = getPayloadItemKey(item, index, key);
			const itemConfig = getPayloadConfigFromPayload(config, item, key);
			return /* @__PURE__ */ jsxs("div", {
				className: cn("[&>svg]:text-muted-foreground flex items-center gap-1.5 [&>svg]:h-3 [&>svg]:w-3"),
				children: [itemConfig?.icon && !hideIcon ? /* @__PURE__ */ jsx(itemConfig.icon, {}) : /* @__PURE__ */ jsx("div", {
					className: "h-2 w-2 shrink-0 rounded-[2px]",
					style: { backgroundColor: item.color }
				}), itemConfig?.label]
			}, itemKey);
		})
	});
}
function getVisiblePayloadItems(items) {
	const seenDataKeys = /* @__PURE__ */ new Set();
	const visibleItems = [];
	for (const item of items) {
		if (item.type === "none") continue;
		if (item.dataKey !== void 0 && item.dataKey !== null) {
			if (seenDataKeys.has(item.dataKey)) continue;
			seenDataKeys.add(item.dataKey);
		}
		visibleItems.push(item);
	}
	return visibleItems;
}
function getPayloadItemKey(item, index, fallback) {
	if (item.dataKey !== void 0 && item.dataKey !== null) return `${item.dataKey}`;
	return `${fallback}-${String(item.name ?? item.value ?? "item")}-${index}`;
}
function getPayloadConfigFromPayload(config, payload, key) {
	if (typeof payload !== "object" || payload === null) return;
	const payloadPayload = "payload" in payload && typeof payload.payload === "object" && payload.payload !== null ? payload.payload : void 0;
	let configLabelKey = key;
	if (key in payload && typeof payload[key] === "string") configLabelKey = payload[key];
	else if (payloadPayload && key in payloadPayload && typeof payloadPayload[key] === "string") configLabelKey = payloadPayload[key];
	return configLabelKey in config ? config[configLabelKey] : config[key];
}
ChartContainer.displayName = "ChartContainer";
ChartTooltipContent.displayName = "ChartTooltipContent";
ChartLegendContent.displayName = "ChartLegendContent";
//#endregion
export { CHART_NEUTRAL_COLOR, CHART_PALETTE, ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent };

//# sourceMappingURL=index20.js.map