"use client";
import { cn } from "./index2.js";
import { CHART_PALETTE } from "./index20.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/atoms/display/SparklineChart/SparklineChart.tsx
var SPARKLINE_COLOR_ORDER = [
	"primary",
	"success",
	"warning",
	"destructive",
	"info"
];
function toSparklinePoint(datum, index) {
	const value = typeof datum === "number" ? datum : datum.value;
	if (!Number.isFinite(value)) return null;
	return {
		index,
		value
	};
}
function getFinitePositiveNumber(value, fallback) {
	return Number.isFinite(value) && value > 0 ? value : fallback;
}
function getSvgPoints(points, width, height) {
	if (!points.length) return [];
	const padding = 2;
	const plotWidth = Math.max(0, width - padding * 2);
	const plotHeight = Math.max(0, height - padding * 2);
	const values = points.map((point) => point.value);
	const min = Math.min(...values);
	const range = Math.max(...values) - min;
	const denominator = Math.max(1, points.length - 1);
	return points.map((point, index) => {
		return {
			x: points.length === 1 ? padding + plotWidth / 2 : padding + index / denominator * plotWidth,
			y: padding + (1 - (range === 0 ? .5 : (point.value - min) / range)) * plotHeight
		};
	});
}
function formatPoint({ x, y }) {
	return `${Number(x.toFixed(2))} ${Number(y.toFixed(2))}`;
}
function getLinePath(points, curveType) {
	if (!points.length) return "";
	if (points.length === 1) return `M ${formatPoint(points[0])}`;
	if (curveType === "linear") return points.map((point, index) => `${index === 0 ? "M" : "L"} ${formatPoint(point)}`).join(" ");
	const [first, ...rest] = points;
	let path = `M ${formatPoint(first)}`;
	for (let index = 0; index < rest.length; index++) {
		const previous = points[index];
		const current = rest[index];
		const controlX = (previous.x + current.x) / 2;
		path += ` Q ${formatPoint({
			x: controlX,
			y: previous.y
		})} ${formatPoint({
			x: controlX,
			y: (previous.y + current.y) / 2
		})}`;
		path += ` T ${formatPoint(current)}`;
	}
	return path;
}
function getAreaPath(linePath, points, height) {
	if (!linePath || points.length === 0) return "";
	const padding = 2;
	const baseline = Math.max(padding, height - padding);
	const first = points[0];
	const last = points[points.length - 1];
	return `${linePath} L ${formatPoint({
		x: last.x,
		y: baseline
	})} L ${formatPoint({
		x: first.x,
		y: baseline
	})} Z`;
}
function SparklineChart({ data, color = "primary", width = 100, height = 32, strokeWidth = 2, curveType = "smooth", showArea = false, decorative = true, className, title, style, "aria-label": ariaLabel, ...props }) {
	const gradientId = `sparkline-${React.useId().replace(/:/g, "")}`;
	const chartWidth = getFinitePositiveNumber(width, 100);
	const chartHeight = getFinitePositiveNumber(height, 32);
	const chartStrokeWidth = getFinitePositiveNumber(strokeWidth, 2);
	const chartData = React.useMemo(() => data.map((datum, index) => toSparklinePoint(datum, index)).filter((point) => point !== null), [data]);
	const svgPoints = React.useMemo(() => getSvgPoints(chartData, chartWidth, chartHeight), [
		chartData,
		chartWidth,
		chartHeight
	]);
	const stroke = CHART_PALETTE[SPARKLINE_COLOR_ORDER.indexOf(color)] ?? CHART_PALETTE[0];
	const linePath = React.useMemo(() => getLinePath(svgPoints, curveType), [svgPoints, curveType]);
	const areaPath = React.useMemo(() => getAreaPath(linePath, svgPoints, chartHeight), [
		linePath,
		svgPoints,
		chartHeight
	]);
	const accessibilityProps = decorative ? { "aria-hidden": true } : {
		role: "img",
		"aria-label": ariaLabel ?? title ?? "Sparkline chart"
	};
	return /* @__PURE__ */ jsx("div", {
		...props,
		"data-slot": "sparkline-chart",
		className: cn("inline-block", className),
		style: {
			width: chartWidth,
			height: chartHeight,
			...style
		},
		title,
		...accessibilityProps,
		children: /* @__PURE__ */ jsxs("svg", {
			"data-testid": "sparkline-svg",
			"data-chart-data": JSON.stringify(chartData),
			width: chartWidth,
			height: chartHeight,
			viewBox: `0 0 ${chartWidth} ${chartHeight}`,
			fill: "none",
			"aria-hidden": "true",
			children: [
				showArea && /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("linearGradient", {
					id: gradientId,
					x1: "0",
					y1: "0",
					x2: "0",
					y2: "1",
					children: [/* @__PURE__ */ jsx("stop", {
						offset: "0%",
						stopColor: stroke,
						stopOpacity: .2
					}), /* @__PURE__ */ jsx("stop", {
						offset: "100%",
						stopColor: stroke,
						stopOpacity: 0
					})]
				}) }),
				showArea && areaPath && /* @__PURE__ */ jsx("path", {
					"data-testid": "sparkline-area",
					d: areaPath,
					fill: `url(#${gradientId})`
				}),
				linePath && /* @__PURE__ */ jsx("path", {
					"data-testid": "sparkline-line",
					d: linePath,
					fill: "none",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					vectorEffect: "non-scaling-stroke",
					stroke,
					strokeWidth: chartStrokeWidth
				})
			]
		})
	});
}
SparklineChart.displayName = "SparklineChart";
//#endregion
export { SparklineChart };

//# sourceMappingURL=index21.js.map