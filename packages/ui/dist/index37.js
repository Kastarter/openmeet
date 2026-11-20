"use client";
import { cn } from "./index2.js";
import { Label } from "./index10.js";
import { FieldTooltip } from "./index22.js";
import { hasFieldProps, splitFieldProps } from "./index23.js";
import { Field, FieldBottom, FieldBottomRight, FieldControl, FieldDescription, FieldError, FieldLabel, FieldTop, FieldTopRight } from "./index24.js";
import { getSliderBounds, getSliderValueCount, getThumbCount, normalizeSliderValues } from "./index35.js";
import { colorClasses, trackSizeClasses, useAutoDirection } from "./index36.js";
import { forwardRef, useCallback, useId, useMemo, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { Slider } from "@base-ui/react/slider";
//#region src/components/atoms/forms/Slider/Slider.tsx
var SliderTooltip = ({ id, value, format }) => {
	return /* @__PURE__ */ jsxs("div", {
		id,
		role: "tooltip",
		className: "absolute left-1/2 -translate-x-1/2 bottom-full mb-2 flex flex-col items-center",
		children: [/* @__PURE__ */ jsx("div", {
			className: "bg-foreground px-3 py-1.5 rounded-md",
			children: /* @__PURE__ */ jsx("span", {
				className: "text-xs font-normal text-background whitespace-nowrap",
				children: format ? format(value) : `${value}%`
			})
		}), /* @__PURE__ */ jsx("svg", {
			width: "8",
			height: "4",
			viewBox: "0 0 8 4",
			fill: "none",
			className: "text-foreground",
			"aria-hidden": "true",
			children: /* @__PURE__ */ jsx("path", {
				d: "M4 4L0 0H8L4 4Z",
				fill: "currentColor"
			})
		})]
	});
};
function getSliderMarkerKey(value, markerSlot) {
	return `${markerSlot}:${value}`;
}
/**
* Base slider component with support for single/range modes
*/
var SliderBase = forwardRef(({ className, defaultValue, value, min = 0, max = 100, size = "md", color = "primary", thumbCount, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy, onValueChange, ...props }, forwardedRef) => {
	const count = getThumbCount(thumbCount ?? getSliderValueCount(value) ?? getSliderValueCount(defaultValue) ?? 1);
	const colors = colorClasses[color];
	return /* @__PURE__ */ jsx(Slider.Root, {
		ref: forwardedRef,
		className: "data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full",
		"data-slot": "slider",
		"data-color": color,
		"data-size": size,
		defaultValue,
		value,
		min,
		max,
		"aria-label": ariaLabel,
		"aria-labelledby": ariaLabelledBy,
		"aria-describedby": ariaDescribedBy,
		onValueChange,
		...props,
		children: /* @__PURE__ */ jsxs(Slider.Control, {
			className: cn("group/slider data-[orientation=vertical]:min-h-40 relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col", className),
			children: [/* @__PURE__ */ jsx(Slider.Track, {
				"data-slot": "slider-track",
				className: cn("rounded-full data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full relative overflow-hidden select-none", trackSizeClasses[size], colors.track),
				children: /* @__PURE__ */ jsx(Slider.Indicator, {
					"data-slot": "slider-range",
					className: cn("select-none data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full", colors.indicator)
				})
			}), Array.from({ length: count }, (_, thumbSlot) => `thumb-${thumbSlot}`).map((thumbId) => /* @__PURE__ */ jsx(Slider.Thumb, {
				"data-slot": "slider-thumb",
				getAriaLabel: ariaLabel ? () => ariaLabel : void 0,
				"aria-labelledby": ariaLabelledBy,
				"aria-describedby": ariaDescribedBy,
				className: cn("relative size-5 rounded-full border-2 bg-background shadow-sm transition-[color,box-shadow,transform] duration-150 ease-out hover:ring-4 focus-visible:ring-4 focus-visible:scale-110 active:scale-105 data-[dragging]:shadow-md data-[dragging]:scale-110 focus-visible:outline-hidden block shrink-0 select-none disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:focus-visible:scale-100 motion-reduce:active:scale-100 motion-reduce:data-[dragging]:scale-100 before:absolute before:-inset-3 before:rounded-full", colors.thumb)
			}, thumbId))]
		})
	});
});
SliderBase.displayName = "SliderBase";
var SliderControl = forwardRef(({ mode = "single", size = "md", color = "primary", label, labelMode = "none", valueFormat, showMinMax, hint, min = 0, max = 100, value, defaultValue, className, onValueChange, dir, ...props }, forwardedRef) => {
	const { ref, direction } = useAutoDirection(dir);
	const tooltipIdBase = useId();
	const bounds = useMemo(() => getSliderBounds(min, max), [min, max]);
	const safeMin = bounds.min;
	const safeMax = bounds.max;
	const computedDefaultValue = useMemo(() => {
		if (value !== void 0) return void 0;
		const defaultArr = normalizeSliderValues(defaultValue, safeMin, safeMax);
		if (defaultArr !== void 0) return defaultArr;
		return mode === "range" ? [safeMin, safeMax] : [safeMin];
	}, [
		defaultValue,
		mode,
		safeMin,
		safeMax,
		value
	]);
	const [internalValue, setInternalValue] = useState(normalizeSliderValues(value, safeMin, safeMax) ?? computedDefaultValue ?? (mode === "range" ? [safeMin, safeMax] : [safeMin]));
	const rawCurrentValue = useMemo(() => normalizeSliderValues(value, safeMin, safeMax), [
		value,
		safeMin,
		safeMax
	]) ?? internalValue;
	const currentValue = useMemo(() => normalizeSliderValues(rawCurrentValue, safeMin, safeMax) ?? [], [
		rawCurrentValue,
		safeMin,
		safeMax
	]);
	const handleValueChange = useCallback((newValue) => {
		const arr = normalizeSliderValues(newValue, safeMin, safeMax) ?? [];
		if (value === void 0) setInternalValue(arr);
		onValueChange?.(arr);
	}, [
		onValueChange,
		safeMin,
		safeMax,
		value
	]);
	const formatValue = useCallback((val) => {
		if (valueFormat) return valueFormat(val);
		return `${val}%`;
	}, [valueFormat]);
	const getThumbPosition = useCallback((val) => Math.min(100, Math.max(0, (val - safeMin) / (safeMax - safeMin) * 100)), [safeMax, safeMin]);
	const valueMarkerTranslate = direction === "rtl" ? "translateX(50%)" : "translateX(-50%)";
	const valueMarkers = useMemo(() => currentValue.map((markerValue, markerSlot) => ({
		id: getSliderMarkerKey(markerValue, markerSlot),
		value: markerValue,
		slot: markerSlot
	})), [currentValue]);
	const containerHeight = labelMode === "bottom" ? "h-14" : labelMode === "floating" ? "h-12" : "h-6";
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: cn("w-full space-y-3", className),
		children: /* @__PURE__ */ jsxs(DirectionProvider, {
			direction,
			children: [
				label && /* @__PURE__ */ jsx(Label, {
					className: "text-sm font-medium",
					children: label
				}),
				/* @__PURE__ */ jsxs("div", {
					className: cn("relative w-full", containerHeight),
					children: [
						labelMode === "floating" && valueMarkers.map((marker) => /* @__PURE__ */ jsx("div", {
							className: "absolute top-0 transition-[inset-inline-start] duration-100 ease-out motion-reduce:transition-none",
							style: {
								insetInlineStart: `${getThumbPosition(marker.value)}%`,
								transform: valueMarkerTranslate
							},
							children: /* @__PURE__ */ jsx(SliderTooltip, {
								id: `${tooltipIdBase}-tooltip-${marker.slot}`,
								value: marker.value,
								format: valueFormat
							})
						}, marker.id)),
						/* @__PURE__ */ jsx("div", {
							className: cn("absolute inset-x-0", labelMode === "floating" ? "top-8" : "top-2"),
							children: /* @__PURE__ */ jsx(SliderBase, {
								ref: forwardedRef,
								min: safeMin,
								max: safeMax,
								size,
								color,
								thumbCount: currentValue.length,
								value: currentValue,
								defaultValue: computedDefaultValue,
								onValueChange: handleValueChange,
								...props
							})
						}),
						labelMode === "bottom" && valueMarkers.map((marker) => /* @__PURE__ */ jsx("div", {
							className: "absolute bottom-0 transition-[inset-inline-start] duration-100 ease-out motion-reduce:transition-none",
							style: {
								insetInlineStart: `${getThumbPosition(marker.value)}%`,
								transform: valueMarkerTranslate
							},
							children: /* @__PURE__ */ jsx("span", {
								className: "text-base font-medium text-foreground whitespace-nowrap",
								children: formatValue(marker.value)
							})
						}, marker.id))
					]
				}),
				showMinMax && /* @__PURE__ */ jsxs("div", {
					className: "flex justify-between text-xs text-muted-foreground",
					children: [/* @__PURE__ */ jsx("span", { children: safeMin }), /* @__PURE__ */ jsx("span", { children: safeMax })]
				}),
				hint && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-muted-foreground",
					children: hint
				})
			]
		})
	});
});
SliderControl.displayName = "SliderControl";
var Slider$1 = forwardRef((props, forwardedRef) => {
	const [fieldPropsObj, controlProps] = splitFieldProps(props);
	if (!hasFieldProps(fieldPropsObj)) return /* @__PURE__ */ jsx(SliderControl, {
		ref: forwardedRef,
		...controlProps,
		label: fieldPropsObj.label
	});
	const { label, required, labelIcon, tooltip, topRight, description, bottomRight, error, fieldClassName } = fieldPropsObj;
	const cp = controlProps;
	const hasTopRow = label || topRight;
	const hasBottomRow = description || bottomRight || error;
	return /* @__PURE__ */ jsxs(Field, {
		state: error ? "destructive" : void 0,
		disabled: cp.disabled,
		className: fieldClassName,
		children: [
			hasTopRow && /* @__PURE__ */ jsxs(FieldTop, { children: [label && /* @__PURE__ */ jsxs(FieldLabel, {
				required,
				labelIcon,
				children: [label, tooltip && /* @__PURE__ */ jsx(FieldTooltip, { content: tooltip })]
			}), topRight && /* @__PURE__ */ jsx(FieldTopRight, { children: topRight })] }),
			/* @__PURE__ */ jsx(FieldControl, { children: () => /* @__PURE__ */ jsx(SliderControl, {
				ref: forwardedRef,
				...cp
			}) }),
			hasBottomRow && /* @__PURE__ */ jsxs(FieldBottom, { children: [
				error && /* @__PURE__ */ jsx(FieldError, { children: error }),
				!error && description && /* @__PURE__ */ jsx(FieldDescription, { children: description }),
				bottomRight && /* @__PURE__ */ jsx(FieldBottomRight, {
					className: "ms-auto",
					children: bottomRight
				})
			] })
		]
	});
});
Slider$1.displayName = "Slider";
//#endregion
export { Slider$1 as Slider, SliderBase };

//# sourceMappingURL=index37.js.map