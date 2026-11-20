type SliderValueInput = number | readonly number[] | undefined;
declare function getSliderBounds(min: number | undefined, max: number | undefined): {
    min: number;
    max: number;
};
declare function normalizeSliderValues(values: SliderValueInput, min: number, max: number): number[] | undefined;
declare function getSliderValueCount(value: SliderValueInput): number | undefined;
declare function getThumbCount(count: number | undefined): number;
export { getSliderBounds, getSliderValueCount, getThumbCount, normalizeSliderValues, };
