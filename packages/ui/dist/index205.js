//#region src/components/templates/AppShell/AppShellResize.ts
var DEFAULT_PANEL_SIZES = [35, 65];
function isFinitePositive(value) {
	return Number.isFinite(value) && value > 0;
}
function normalizePanelSizes(sizes) {
	if (!sizes) return DEFAULT_PANEL_SIZES;
	const [first, second] = sizes;
	if (!isFinitePositive(first) || !isFinitePositive(second)) return DEFAULT_PANEL_SIZES;
	const total = first + second;
	return [Number((first / total * 100).toFixed(4)), Number((second / total * 100).toFixed(4))];
}
function toResizablePercentageSize(size) {
	return String(size);
}
function toResizableMinSize(minWidth) {
	if (minWidth === void 0) return void 0;
	return typeof minWidth === "number" ? `${minWidth}px` : minWidth;
}
function layoutMapToTuple(layout) {
	return normalizePanelSizes([layout.panel0, layout.panel1]);
}
function getExpandedPanelFromLayout(layout, threshold = 85) {
	const first = layout.panel0;
	const second = layout.panel1;
	if (first >= threshold) return 0;
	if (second >= threshold) return 1;
	return null;
}
//#endregion
export { getExpandedPanelFromLayout, layoutMapToTuple, normalizePanelSizes, toResizableMinSize, toResizablePercentageSize };

//# sourceMappingURL=index205.js.map