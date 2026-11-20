//#region src/components/ui/slider-utils.ts
function getFiniteSliderNumber(value, fallback) {
	return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}
function getSliderBounds(min, max) {
	const safeMin = getFiniteSliderNumber(min, 0);
	const safeMax = getFiniteSliderNumber(max, safeMin + 100);
	return safeMax > safeMin ? {
		min: safeMin,
		max: safeMax
	} : {
		min: safeMin,
		max: safeMin + 100
	};
}
function normalizeSliderValue(value, min, max) {
	return Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
}
function toSliderArray(value) {
	if (typeof value === "number") return [value];
	return value;
}
function normalizeSliderValues(values, min, max) {
	return toSliderArray(values)?.map((value) => normalizeSliderValue(value, min, max));
}
function getSliderValueCount(value) {
	return toSliderArray(value)?.length;
}
function getThumbCount(count) {
	return typeof count === "number" && Number.isFinite(count) && count > 0 ? Math.floor(count) : 1;
}
//#endregion
export { getSliderBounds, getSliderValueCount, getThumbCount, normalizeSliderValues };

//# sourceMappingURL=index35.js.map