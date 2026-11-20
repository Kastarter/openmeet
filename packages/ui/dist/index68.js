//#region src/components/molecules/data/Calendar/_shared/constants.ts
var DAY_NAMES_MONDAY = [
	"Mon",
	"Tue",
	"Wed",
	"Thu",
	"Fri",
	"Sat",
	"Sun"
];
var DAY_NAMES_SUNDAY = [
	"Sun",
	"Mon",
	"Tue",
	"Wed",
	"Thu",
	"Fri",
	"Sat"
];
var DAY_LETTERS_MONDAY = [
	"M",
	"T",
	"W",
	"T",
	"F",
	"S",
	"S"
];
var DAY_LETTERS_SUNDAY = [
	"S",
	"M",
	"T",
	"W",
	"T",
	"F",
	"S"
];
var DAY_FULL_MONDAY = [
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday",
	"Saturday",
	"Sunday"
];
var DAY_FULL_SUNDAY = [
	"Sunday",
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday",
	"Saturday"
];
var ARROW_OFFSETS = {
	ArrowLeft: -1,
	ArrowRight: 1,
	ArrowUp: -7,
	ArrowDown: 7
};
var FOCUS_RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1";
/** Pseudo-element expanding a small button to 44×44px touch target (WCAG 2.5.8). */
var TOUCH_TARGET_44 = "before:absolute before:inset-0 before:min-h-[44px] before:min-w-[44px] before:-translate-x-[calc((44px-100%)/2)] before:-translate-y-[calc((44px-100%)/2)] before:content-[\"\"]";
/** Vertical-only 44px touch target for inline elements like EventPill. */
var TOUCH_TARGET_44_VERTICAL = "before:absolute before:inset-x-0 before:top-1/2 before:-translate-y-1/2 before:min-h-[44px] before:content-[\"\"]";
/** Subtle brand-tinted ring shadow for the "today" date badge. */
var TODAY_RING_SHADOW = "shadow-[0_0_0_2px_hsl(var(--primary)/0.2)]";
//#endregion
export { ARROW_OFFSETS, DAY_FULL_MONDAY, DAY_FULL_SUNDAY, DAY_LETTERS_MONDAY, DAY_LETTERS_SUNDAY, DAY_NAMES_MONDAY, DAY_NAMES_SUNDAY, FOCUS_RING, TODAY_RING_SHADOW, TOUCH_TARGET_44, TOUCH_TARGET_44_VERTICAL };

//# sourceMappingURL=index68.js.map