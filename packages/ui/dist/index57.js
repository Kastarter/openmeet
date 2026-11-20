import { cn } from "./index2.js";
import { CHART_NEUTRAL_COLOR, CHART_PALETTE, ChartContainer, ChartTooltip, ChartTooltipContent } from "./index20.js";
import { useReducedMotion } from "./index50.js";
import { useSeriesHighlight } from "./index51.js";
import { getFiniteChartValue, getNonNegativeChartValue } from "./index52.js";
import { WrapperChartLegend, sanitizeKey } from "./index53.js";
import { cva } from "class-variance-authority";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Cell, Pie, PieChart } from "recharts";
//#region src/components/molecules/charts/PieChart/PieChart.tsx
var DEFAULT_PIE_COLORS = [...CHART_PALETTE, CHART_NEUTRAL_COLOR];
var pieChartVariants = cva("relative flex items-center max-w-full", {
	variants: { size: {
		xxs: "size-[120px]",
		xs: "size-[160px]",
		sm: "size-[200px]",
		md: "size-[240px]",
		lg: "size-[280px]"
	} },
	defaultVariants: { size: "md" }
});
function PieChart$1({ data, series, legendPosition = "none", hole = "none", startAngle = 90, showTooltip = true, paddingAngle = 2, size, className, "aria-label": ariaLabel, ...props }) {
	const prefersReducedMotion = useReducedMotion();
	const { highlightedSeries, setHighlightedSeries, getOpacity, dimTransition } = useSeriesHighlight(prefersReducedMotion);
	const finiteStartAngle = getFiniteChartValue(startAngle, 90);
	const finitePaddingAngle = getNonNegativeChartValue(paddingAngle, 2);
	const colors = React.useMemo(() => data.map((d, i) => d.color || DEFAULT_PIE_COLORS[i % DEFAULT_PIE_COLORS.length]), [data]);
	const innerRadiusPercent = React.useMemo(() => {
		switch (hole) {
			case "25%": return 25;
			case "50%": return 50;
			case "75%": return 75;
			default: return 0;
		}
	}, [hole]);
	const chartConfig = React.useMemo(() => {
		const config = {};
		data.forEach((d, i) => {
			const key = sanitizeKey(d.id);
			config[key] = {
				label: d.label,
				color: colors[i]
			};
		});
		return config;
	}, [data, colors]);
	const legendSeries = React.useMemo(() => series ?? data.map((d, i) => ({
		id: d.id,
		label: d.label,
		color: colors[i]
	})), [
		colors,
		data,
		series
	]);
	const chartData = React.useMemo(() => data.map((d, i) => ({
		name: sanitizeKey(d.id),
		displayName: d.label,
		value: getNonNegativeChartValue(d.value),
		fill: colors[i]
	})), [data, colors]);
	const totalValue = React.useMemo(() => chartData.reduce((sum, d) => sum + d.value, 0), [chartData]);
	const tooltipFormatter = React.useCallback((value, name) => {
		const displayName = chartData.find((d) => d.name === name)?.displayName || name;
		const percentage = totalValue === 0 ? "0.0" : (Number(value) / totalValue * 100).toFixed(1);
		return /* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-2",
			children: [
				/* @__PURE__ */ jsx("div", {
					className: "size-2 rounded-full",
					style: { backgroundColor: chartConfig[name]?.color }
				}),
				/* @__PURE__ */ jsx("span", { children: displayName }),
				/* @__PURE__ */ jsxs("span", {
					className: "font-medium",
					children: [
						Number(value).toLocaleString(),
						" (",
						percentage,
						"%)"
					]
				})
			]
		});
	}, [
		chartConfig,
		chartData,
		totalValue
	]);
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "pie-chart",
		className: cn("flex", legendPosition === "right" ? "flex-row gap-4" : "flex-col gap-4"),
		role: "img",
		"aria-label": ariaLabel || "Pie chart",
		...props,
		children: [/* @__PURE__ */ jsx("div", {
			"data-slot": "pie-chart-plot",
			className: cn(pieChartVariants({ size }), className),
			children: /* @__PURE__ */ jsx(ChartContainer, {
				config: chartConfig,
				className: "w-full h-full",
				children: /* @__PURE__ */ jsxs(PieChart, { children: [/* @__PURE__ */ jsx(Pie, {
					data: chartData,
					dataKey: "value",
					nameKey: "name",
					cx: "50%",
					cy: "50%",
					innerRadius: `${innerRadiusPercent}%`,
					outerRadius: "100%",
					startAngle: finiteStartAngle,
					endAngle: finiteStartAngle - 360,
					paddingAngle: finitePaddingAngle,
					isAnimationActive: !prefersReducedMotion,
					children: chartData.map((entry, index) => /* @__PURE__ */ jsx(Cell, {
						fill: colors[index],
						opacity: getOpacity(data[index].id),
						style: dimTransition
					}, `cell-${entry.name}`))
				}), showTooltip && /* @__PURE__ */ jsx(ChartTooltip, { content: /* @__PURE__ */ jsx(ChartTooltipContent, {
					hideLabel: true,
					formatter: tooltipFormatter
				}) })] })
			})
		}), legendPosition !== "none" && /* @__PURE__ */ jsx(WrapperChartLegend, {
			series: legendSeries,
			position: "right",
			onSeriesHover: setHighlightedSeries,
			highlightedSeries
		})]
	});
}
PieChart$1.displayName = "PieChart";
//#endregion
export { DEFAULT_PIE_COLORS, PieChart$1 as PieChart, pieChartVariants };

//# sourceMappingURL=index57.js.map