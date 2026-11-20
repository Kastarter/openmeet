//#region src/components/molecules/charts/chart-data.ts
var DEFAULT_AXIS_WIDTH = 48;
var DEFAULT_AXIS_MAX_WIDTH = 112;
var DEFAULT_AXIS_TICK_MARGIN = 8;
var DEFAULT_AXIS_PADDING = 12;
var DEFAULT_AXIS_CHARACTER_WIDTH = 7;
/** Sanitize series id for use as CSS variable and Recharts data keys. */
function sanitizeChartKey(id) {
	if (!id) return "";
	return id.replace(/\s+/g, "_");
}
function getFiniteChartValue(value, fallback = 0) {
	return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}
function getNonNegativeChartValue(value, fallback = 0) {
	return Math.max(0, getFiniteChartValue(value, fallback));
}
function getFinitePositiveChartValue(value, fallback) {
	return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : fallback;
}
function clampChartPercent(value) {
	return Math.min(100, getNonNegativeChartValue(value));
}
function getZeroBasedChartDomain(values) {
	const finiteValues = values.filter(Number.isFinite);
	if (finiteValues.length === 0) return [0, 0];
	return [0, Math.max(0, ...finiteValues)];
}
function getFiniteChartDomain(domain) {
	if (!domain) return;
	const [min, max] = domain;
	return Number.isFinite(min) && Number.isFinite(max) ? [min, max] : void 0;
}
function toSeriesChartData(data, series) {
	return data.map((dataPoint) => {
		const point = { label: dataPoint.label };
		for (const chartSeries of series) point[sanitizeChartKey(chartSeries.id)] = getFiniteChartValue(dataPoint.values[chartSeries.id]);
		return point;
	});
}
function collectFiniteAxisValues(values) {
	if (!values) return [];
	return values.filter((value) => typeof value === "number" && Number.isFinite(value));
}
function collectSeriesAxisValues({ data, series, includeSeriesTotals }) {
	if (!data || !series) return [];
	const values = [];
	for (const dataPoint of data) {
		let positiveTotal = 0;
		let negativeTotal = 0;
		let hasFiniteSeriesValue = false;
		for (const chartSeries of series) {
			const value = dataPoint.values[chartSeries.id];
			if (!Number.isFinite(value)) continue;
			values.push(value);
			hasFiniteSeriesValue = true;
			if (value >= 0) positiveTotal += value;
			else negativeTotal += value;
		}
		if (includeSeriesTotals && hasFiniteSeriesValue) {
			values.push(positiveTotal);
			if (negativeTotal !== 0) values.push(negativeTotal);
		}
	}
	return values;
}
function formatAxisValue(value, formatter) {
	return formatter ? formatter(value) : value.toLocaleString();
}
function normalizeAxisLabels(labels) {
	if (!labels) return [];
	return labels.filter((label) => label !== null && label !== void 0).map((label) => String(label)).filter(Boolean);
}
function estimateChartAxisWidth({ data, series, values, labels, ticks, formatter, includeSeriesTotals = false, minWidth = DEFAULT_AXIS_WIDTH, maxWidth = DEFAULT_AXIS_MAX_WIDTH, tickMargin = DEFAULT_AXIS_TICK_MARGIN, padding = DEFAULT_AXIS_PADDING, characterWidth = DEFAULT_AXIS_CHARACTER_WIDTH }) {
	const resolvedMinWidth = getFinitePositiveChartValue(minWidth, DEFAULT_AXIS_WIDTH);
	const resolvedMaxWidth = Math.max(resolvedMinWidth, getFinitePositiveChartValue(maxWidth, DEFAULT_AXIS_MAX_WIDTH));
	const resolvedTickMargin = getNonNegativeChartValue(tickMargin, DEFAULT_AXIS_TICK_MARGIN);
	const resolvedPadding = getNonNegativeChartValue(padding, DEFAULT_AXIS_PADDING);
	const resolvedCharacterWidth = getFinitePositiveChartValue(characterWidth, DEFAULT_AXIS_CHARACTER_WIDTH);
	const numericValues = ticks && ticks.length > 0 ? collectFiniteAxisValues(ticks) : [...collectSeriesAxisValues({
		data,
		series,
		includeSeriesTotals
	}), ...collectFiniteAxisValues(values)];
	const measuredLabels = [...normalizeAxisLabels(labels), ...numericValues.map((value) => formatAxisValue(value, formatter))];
	if (measuredLabels.length === 0) return resolvedMinWidth;
	const widestLabelLength = Math.max(...measuredLabels.map((label) => label.length));
	const estimatedWidth = Math.ceil(widestLabelLength * resolvedCharacterWidth + resolvedTickMargin + resolvedPadding);
	return Math.min(resolvedMaxWidth, Math.max(resolvedMinWidth, estimatedWidth));
}
//#endregion
export { clampChartPercent, estimateChartAxisWidth, getFiniteChartDomain, getFiniteChartValue, getFinitePositiveChartValue, getNonNegativeChartValue, getZeroBasedChartDomain, sanitizeChartKey, toSeriesChartData };

//# sourceMappingURL=index52.js.map