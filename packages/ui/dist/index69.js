//#region src/components/molecules/data/Calendar/_shared/event-colors.ts
/**
* Shared color variant map for event pills and blocks.
* Semantic colors use design tokens; extended colors use Tailwind palette with dark mode variants.
*/
var EVENT_COLOR_CLASSES = {
	brand: "bg-primary/10 text-card-foreground",
	gray: "bg-secondary-foreground/10 text-card-foreground",
	error: "bg-destructive/10 text-card-foreground",
	warning: "bg-warning/10 text-card-foreground",
	success: "bg-success/10 text-card-foreground",
	pink: "bg-pink-500/10 text-card-foreground",
	purple: "bg-purple-500/10 text-card-foreground",
	blue: "bg-blue-500/10 text-card-foreground",
	orange: "bg-orange-500/10 text-card-foreground"
};
/** Dot indicator colors for compact MonthView (small screens). */
var EVENT_DOT_COLORS = {
	brand: "bg-primary",
	gray: "bg-muted-foreground",
	error: "bg-destructive",
	warning: "bg-warning",
	success: "bg-success",
	pink: "bg-pink-500 dark:bg-pink-400",
	purple: "bg-purple-500 dark:bg-purple-400",
	blue: "bg-blue-500 dark:bg-blue-400",
	orange: "bg-orange-500 dark:bg-orange-400"
};
//#endregion
export { EVENT_COLOR_CLASSES, EVENT_DOT_COLORS };

//# sourceMappingURL=index69.js.map