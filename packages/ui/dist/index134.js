"use client";
import { cn } from "./index2.js";
import { estimateChartAxisWidth, getFiniteChartValue, getFinitePositiveChartValue, getNonNegativeChartValue } from "./index52.js";
import { useAIInteraction } from "./index129.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
//#region src/components/organisms/ai/AIChart/AIChart.tsx
var DEFAULT_COLORS = [
	"var(--chart-1)",
	"var(--chart-2)",
	"var(--chart-3)",
	"var(--chart-4)",
	"var(--chart-5)"
];
var DEFAULT_HEIGHT = 300;
var AXIS_TICK_STYLE = {
	fill: "var(--muted-foreground)",
	fontSize: 12
};
var TOOLTIP_CONTENT_STYLE = {
	backgroundColor: "var(--card)",
	border: "1px solid var(--border)",
	borderRadius: "8px"
};
var BAR_RADIUS = [
	4,
	4,
	0,
	0
];
/**
* Normalize yKey to always be an array
*/
function normalizeYKeys(yKey) {
	if (!yKey) return ["value"];
	return Array.isArray(yKey) ? yKey : [yKey];
}
/**
* Get color for a series index
*/
function getColor(index, colors) {
	const palette = colors && colors.length > 0 ? colors : DEFAULT_COLORS;
	return palette[index % palette.length];
}
function isChartDatum(value) {
	if (value !== null && typeof value === "object" && !Array.isArray(value)) return true;
	return false;
}
function toChartDatum(value) {
	if (isChartDatum(value)) return value;
	return {};
}
function getPayloadDatum(value) {
	const payload = toChartDatum(value).payload;
	if (isChartDatum(payload)) return payload;
}
function getStringField(datum, field) {
	const value = datum[field];
	return typeof value === "string" ? value : void 0;
}
function sanitizeChartFieldValue(value, chartType) {
	if (typeof value !== "number") return value;
	return chartType === "pie" ? getNonNegativeChartValue(value) : getFiniteChartValue(value);
}
function AIChartBody({ type, chartData, xKey, yKeys, seriesColors, colors, interactive, activeDot, onBarClick, onDatumClick }) {
	const yAxisWidth = React.useMemo(() => estimateChartAxisWidth({
		values: chartData.flatMap((datum) => yKeys.map((key) => datum[key])),
		minWidth: 48,
		maxWidth: 112
	}), [chartData, yKeys]);
	switch (type) {
		case "bar": return /* @__PURE__ */ jsxs(BarChart, {
			data: chartData,
			children: [
				/* @__PURE__ */ jsx(CartesianGrid, {
					strokeDasharray: "3 3",
					vertical: false,
					className: "stroke-border"
				}),
				/* @__PURE__ */ jsx(XAxis, {
					dataKey: xKey,
					tickLine: false,
					axisLine: false,
					tick: AXIS_TICK_STYLE
				}),
				/* @__PURE__ */ jsx(YAxis, {
					tickLine: false,
					axisLine: false,
					tick: AXIS_TICK_STYLE,
					tickMargin: 8,
					width: yAxisWidth
				}),
				/* @__PURE__ */ jsx(Tooltip, { contentStyle: TOOLTIP_CONTENT_STYLE }),
				yKeys.map((key, index) => /* @__PURE__ */ jsx(Bar, {
					dataKey: key,
					fill: seriesColors[index],
					radius: BAR_RADIUS,
					cursor: interactive ? "pointer" : void 0,
					onClick: onBarClick,
					children: chartData.map((entry, cellIndex) => /* @__PURE__ */ jsx(Cell, {
						"data-slot": "ai-chart-bar",
						fill: seriesColors[index]
					}, `bar-cell-${key}-${entry[xKey] ?? cellIndex}`))
				}, key))
			]
		});
		case "line": return /* @__PURE__ */ jsxs(LineChart, {
			data: chartData,
			children: [
				/* @__PURE__ */ jsx(CartesianGrid, {
					strokeDasharray: "3 3",
					vertical: false,
					className: "stroke-border"
				}),
				/* @__PURE__ */ jsx(XAxis, {
					dataKey: xKey,
					tickLine: false,
					axisLine: false,
					tick: AXIS_TICK_STYLE
				}),
				/* @__PURE__ */ jsx(YAxis, {
					tickLine: false,
					axisLine: false,
					tick: AXIS_TICK_STYLE,
					tickMargin: 8,
					width: yAxisWidth
				}),
				/* @__PURE__ */ jsx(Tooltip, { contentStyle: TOOLTIP_CONTENT_STYLE }),
				yKeys.map((key, index) => /* @__PURE__ */ jsx(Line, {
					type: "monotone",
					dataKey: key,
					stroke: seriesColors[index],
					strokeWidth: 2,
					dot: {
						fill: seriesColors[index],
						r: 4
					},
					activeDot
				}, key))
			]
		});
		case "area": return /* @__PURE__ */ jsxs(AreaChart, {
			data: chartData,
			children: [
				/* @__PURE__ */ jsx(CartesianGrid, {
					strokeDasharray: "3 3",
					vertical: false,
					className: "stroke-border"
				}),
				/* @__PURE__ */ jsx(XAxis, {
					dataKey: xKey,
					tickLine: false,
					axisLine: false,
					tick: AXIS_TICK_STYLE
				}),
				/* @__PURE__ */ jsx(YAxis, {
					tickLine: false,
					axisLine: false,
					tick: AXIS_TICK_STYLE,
					tickMargin: 8,
					width: yAxisWidth
				}),
				/* @__PURE__ */ jsx(Tooltip, { contentStyle: TOOLTIP_CONTENT_STYLE }),
				yKeys.map((key, index) => /* @__PURE__ */ jsx(Area, {
					type: "monotone",
					dataKey: key,
					stroke: seriesColors[index],
					fill: seriesColors[index],
					fillOpacity: .3,
					strokeWidth: 2,
					activeDot
				}, key))
			]
		});
		case "pie": return /* @__PURE__ */ jsxs(PieChart, { children: [/* @__PURE__ */ jsx(Pie, {
			data: chartData,
			dataKey: yKeys[0],
			nameKey: xKey,
			cx: "50%",
			cy: "50%",
			outerRadius: "80%",
			label: ({ name }) => name,
			labelLine: false,
			cursor: interactive ? "pointer" : void 0,
			onClick: (pieData) => {
				const datum = toChartDatum(pieData);
				onDatumClick(datum, getStringField(datum, "name"));
			},
			children: chartData.map((entry, index) => /* @__PURE__ */ jsx(Cell, { fill: getColor(index, colors) }, `cell-${entry[xKey] ?? index}`))
		}), /* @__PURE__ */ jsx(Tooltip, { contentStyle: TOOLTIP_CONTENT_STYLE })] });
		default: return null;
	}
}
/**
* AIChart - Renders charts from JSON schema in AI chat messages.
*
* Supports bar, line, pie, and area chart types with optional interactivity.
* When interactive mode is enabled, click events are emitted through the
* AIInteractionContext.
*/
function AIChart({ schema, className }) {
	const { onInteraction } = useAIInteraction();
	const { id, type, title, data, xKey = "name", yKey, colors, interactive = false, height = DEFAULT_HEIGHT } = schema;
	const yKeys = React.useMemo(() => normalizeYKeys(yKey), [yKey]);
	const chartData = React.useMemo(() => (Array.isArray(data) ? data : []).map((datum) => {
		const chartDatum = toChartDatum(datum);
		const sanitizedDatum = { ...chartDatum };
		for (const key of yKeys) sanitizedDatum[key] = sanitizeChartFieldValue(chartDatum[key], type);
		return sanitizedDatum;
	}), [
		data,
		type,
		yKeys
	]);
	const seriesColors = React.useMemo(() => yKeys.map((_, index) => getColor(index, colors)), [colors, yKeys]);
	const chartHeight = getFinitePositiveChartValue(height, DEFAULT_HEIGHT);
	const chartHeightStyle = React.useMemo(() => ({ height: chartHeight }), [chartHeight]);
	const handleClick = React.useCallback((clickedData, label) => {
		if (!interactive) return;
		onInteraction?.({
			componentId: id,
			componentType: "chart",
			action: "click",
			value: {
				label: label ?? clickedData[xKey],
				...clickedData
			},
			timestamp: Date.now()
		});
	}, [
		interactive,
		onInteraction,
		id,
		xKey
	]);
	const handleBarClick = React.useCallback((barData) => {
		handleClick(getPayloadDatum(barData) ?? toChartDatum(barData));
	}, [handleClick]);
	const handleActiveDotClick = React.useCallback((_event, payload) => {
		const datum = getPayloadDatum(payload);
		if (datum) handleClick(datum);
	}, [handleClick]);
	const activeDot = React.useMemo(() => ({
		r: 6,
		cursor: interactive ? "pointer" : void 0,
		onClick: handleActiveDotClick
	}), [handleActiveDotClick, interactive]);
	const chartLabel = title ? `${title} - ${type} chart with ${chartData.length} data points` : `${type} chart with ${chartData.length} data points`;
	if (chartData.length === 0) return /* @__PURE__ */ jsx("div", {
		"data-slot": "ai-chart",
		role: "img",
		"aria-label": title ? `${title} - No data available` : "Chart - No data available",
		className: cn("flex items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground", className),
		style: chartHeightStyle,
		children: "No data available"
	});
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "ai-chart",
		role: "img",
		"aria-label": chartLabel,
		className: cn("flex flex-col gap-2", className),
		children: [title && /* @__PURE__ */ jsx("h3", {
			className: "text-sm font-medium text-foreground",
			children: title
		}), /* @__PURE__ */ jsx("div", {
			style: chartHeightStyle,
			children: /* @__PURE__ */ jsx(ResponsiveContainer, {
				width: "100%",
				height: "100%",
				minWidth: 0,
				initialDimension: {
					width: 1,
					height: 1
				},
				children: /* @__PURE__ */ jsx(AIChartBody, {
					type,
					chartData,
					xKey,
					yKeys,
					seriesColors,
					colors,
					interactive,
					activeDot,
					onBarClick: handleBarClick,
					onDatumClick: handleClick
				})
			})
		})]
	});
}
AIChart.displayName = "AIChart";
//#endregion
export { AIChart as default };

//# sourceMappingURL=index134.js.map