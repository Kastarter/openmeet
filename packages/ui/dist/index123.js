"use client";
import { cn } from "./index2.js";
import { Button } from "./index6.js";
import { useControllableState } from "./index11.js";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/molecules/navigation/Carousel/Carousel.tsx
var DEFAULT_ITEMS = [
	{
		id: "slide-1",
		title: "Workspace overview",
		description: "Review the latest product updates before sharing them.",
		mediaLabel: "Media preview"
	},
	{
		id: "slide-2",
		title: "Operational insight",
		description: "Track the signals that need attention from your team.",
		mediaLabel: "Media preview"
	},
	{
		id: "slide-3",
		title: "Decision support",
		description: "Keep the next recommended action close to the current view.",
		mediaLabel: "Media preview"
	},
	{
		id: "slide-4",
		title: "Shared context",
		description: "Give stakeholders a clear view of progress and next steps.",
		mediaLabel: "Media preview"
	}
];
function getFiniteInteger(value, fallback) {
	return typeof value === "number" && Number.isFinite(value) ? Math.floor(value) : fallback;
}
function getSafeCount(count) {
	return Math.max(0, getFiniteInteger(count, DEFAULT_ITEMS.length));
}
function clampIndex(value, count) {
	if (count <= 0) return 0;
	return Math.min(count - 1, Math.max(0, Math.floor(value)));
}
function getNextIndex(index, count, loop) {
	if (count <= 0) return 0;
	if (index >= count - 1) return loop ? 0 : count - 1;
	return index + 1;
}
function getPreviousIndex(index, count, loop) {
	if (count <= 0) return 0;
	if (index <= 0) return loop ? count - 1 : 0;
	return index - 1;
}
var touchTargetClassName = "relative after:absolute after:left-1/2 after:top-1/2 after:min-h-11 after:min-w-11 after:-translate-x-1/2 after:-translate-y-1/2 after:rounded-full after:content-[\"\"]";
var carouselInteractiveSelector = [
	"a[href]",
	"button",
	"input",
	"select",
	"textarea",
	"[contenteditable=\"true\"]",
	"[data-carousel-ignore-keydown]",
	"[role=\"button\"]",
	"[role=\"checkbox\"]",
	"[role=\"link\"]",
	"[role=\"radio\"]",
	"[role=\"slider\"]",
	"[role=\"spinbutton\"]",
	"[role=\"switch\"]",
	"[role=\"textbox\"]"
].join(",");
var DRAG_ACTIVATION_THRESHOLD_PX = 8;
var DRAG_MIN_THRESHOLD_PX = 32;
var DRAG_MAX_THRESHOLD_PX = 72;
var DRAG_THRESHOLD_RATIO = .16;
function isEventFromInteractiveDescendant(target, currentTarget) {
	const view = currentTarget.ownerDocument.defaultView;
	if (!view || !(target instanceof view.Element) || target === currentTarget) return false;
	const interactiveElement = target.closest(carouselInteractiveSelector);
	return Boolean(interactiveElement && currentTarget.contains(interactiveElement));
}
function getPrimaryDragDelta(orientation, dragState, event) {
	return orientation === "vertical" ? event.clientY - dragState.startY : event.clientX - dragState.startX;
}
function getSecondaryDragDelta(orientation, dragState, event) {
	return orientation === "vertical" ? event.clientX - dragState.startX : event.clientY - dragState.startY;
}
function getDragCompletionThreshold(element, orientation) {
	const rect = element.getBoundingClientRect();
	const size = orientation === "vertical" ? rect.height : rect.width;
	return Math.max(DRAG_MIN_THRESHOLD_PX, Math.min(DRAG_MAX_THRESHOLD_PX, size * DRAG_THRESHOLD_RATIO));
}
function CarouselArrowButton({ direction, orientation, disabled, onClick }) {
	const Icon = orientation === "vertical" ? direction === "previous" ? ChevronUp : ChevronDown : direction === "previous" ? ChevronLeft : ChevronRight;
	return /* @__PURE__ */ jsx(Button, {
		type: "button",
		appearance: "outline",
		variant: "secondary",
		size: "icon-sm",
		shape: "round",
		iconOnly: true,
		disabled,
		"aria-label": direction === "previous" ? "Go to previous slide" : "Go to next slide",
		onClick,
		className: cn(touchTargetClassName, "bg-card/90 shadow-none transition-[color,background-color,border-color,box-shadow,transform] duration-200 ease-smooth hover:bg-muted/70 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"),
		children: /* @__PURE__ */ jsx(Icon, { className: cn("size-4", orientation === "horizontal" && "rtl:rotate-180") })
	});
}
CarouselArrowButton.displayName = "CarouselArrowButton";
function CarouselDot({ index, current, onClick }) {
	const isActive = index === current;
	return /* @__PURE__ */ jsx(Button, {
		type: "button",
		appearance: "ghost",
		variant: "secondary",
		size: "icon-xs",
		shape: "round",
		iconOnly: true,
		"aria-current": isActive ? "true" : void 0,
		"aria-label": `Go to slide ${index + 1}`,
		onClick: () => onClick?.(index),
		className: cn("group/dot flex size-5 items-center justify-center rounded-full outline-none transition-transform duration-200 ease-smooth focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none", onClick && "cursor-pointer active:scale-90 motion-reduce:active:scale-100", !onClick && "cursor-default"),
		children: /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			className: cn("h-1.5 rounded-full transition-[background-color,opacity,transform] duration-200 ease-smooth motion-reduce:transition-none", isActive ? "w-4 bg-primary opacity-100" : "w-1.5 bg-opacity-black-12 opacity-80 group-hover/dot:bg-foreground/25")
		})
	});
}
CarouselDot.displayName = "CarouselDot";
function CarouselPageButton({ page, isActive, onClick }) {
	return /* @__PURE__ */ jsx(Button, {
		type: "button",
		appearance: isActive ? "solid" : "ghost",
		variant: isActive ? "primary" : "secondary",
		size: "icon-sm",
		shape: "round",
		"aria-current": isActive ? "page" : void 0,
		"aria-label": `Go to slide ${page}`,
		onClick,
		className: cn("text-sm font-medium shadow-none transition-[color,background-color,box-shadow,transform] duration-200 ease-smooth active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100", isActive && "shadow-xs"),
		children: page
	});
}
CarouselPageButton.displayName = "CarouselPageButton";
var navPositionClassName = {
	left: "justify-start",
	center: "justify-center",
	right: "justify-end"
};
var navRootPositionClassName = {
	left: "items-start",
	center: "items-center",
	right: "items-end"
};
var CarouselNav = React.forwardRef(({ className, count, current = 0, orientation = "horizontal", navigationStyle = "dot", position = "left", loop = false, onPrevious, onNext, onSlideChange, "aria-label": ariaLabel = "Carousel navigation", ...props }, ref) => {
	const safeCount = getSafeCount(count);
	const safeCurrent = clampIndex(current, safeCount);
	const canGoPrevious = loop || safeCurrent > 0;
	const canGoNext = loop || safeCurrent < safeCount - 1;
	const isVertical = orientation === "vertical";
	const showDots = navigationStyle === "dot" || navigationStyle === "mixed";
	const showNumbers = navigationStyle === "number";
	const showArrows = navigationStyle === "mixed" || navigationStyle === "number" || navigationStyle === "arrows-only";
	const handlePrevious = () => {
		if (!canGoPrevious) return;
		onPrevious?.();
	};
	const handleNext = () => {
		if (!canGoNext) return;
		onNext?.();
	};
	return /* @__PURE__ */ jsx("nav", {
		ref,
		"data-slot": "carousel-nav",
		"data-orientation": orientation,
		"data-navigation-style": navigationStyle,
		"aria-label": ariaLabel,
		className: cn("flex w-full", isVertical ? "w-auto flex-col items-center justify-center gap-2" : ["flex-col", navRootPositionClassName[position]], className),
		...props,
		children: navigationStyle === "text" ? /* @__PURE__ */ jsxs("div", {
			"data-slot": "carousel-nav-status",
			"aria-live": "polite",
			className: "text-xs font-medium leading-4 text-secondary-foreground",
			children: [
				"Slide ",
				safeCurrent + 1,
				" of ",
				safeCount
			]
		}) : /* @__PURE__ */ jsxs("div", {
			"data-slot": "carousel-nav-controls",
			className: cn("flex items-center gap-1", isVertical ? "flex-col" : ["w-full", navPositionClassName[position]]),
			children: [
				showArrows && /* @__PURE__ */ jsx(CarouselArrowButton, {
					direction: "previous",
					orientation,
					disabled: !canGoPrevious,
					onClick: handlePrevious
				}),
				showDots && /* @__PURE__ */ jsxs("fieldset", {
					className: cn("m-0 flex items-center gap-1 border-0 p-0", isVertical ? "flex-col" : void 0),
					children: [/* @__PURE__ */ jsx("legend", {
						className: "sr-only",
						children: "Carousel slides"
					}), Array.from({ length: safeCount }, (_, index) => /* @__PURE__ */ jsx(CarouselDot, {
						index,
						current: safeCurrent,
						onClick: onSlideChange
					}, index))]
				}),
				showNumbers && /* @__PURE__ */ jsx("div", {
					"data-slot": "carousel-nav-pages",
					className: cn("flex items-center gap-1", isVertical ? "flex-col" : void 0),
					children: Array.from({ length: safeCount }, (_, index) => /* @__PURE__ */ jsx(CarouselPageButton, {
						page: index + 1,
						isActive: index === safeCurrent,
						onClick: () => onSlideChange?.(index)
					}, index))
				}),
				showArrows && /* @__PURE__ */ jsx(CarouselArrowButton, {
					direction: "next",
					orientation,
					disabled: !canGoNext,
					onClick: handleNext
				})
			]
		})
	});
});
CarouselNav.displayName = "CarouselNav";
function CarouselVisual({ item, prominence = "primary", className, ...props }) {
	if (item?.media) return /* @__PURE__ */ jsx("div", {
		"data-slot": "carousel-visual",
		className: cn("min-w-0 overflow-hidden rounded-xl", className),
		...props,
		children: item.media
	});
	if (item?.imageSrc) return /* @__PURE__ */ jsx("div", {
		"data-slot": "carousel-visual",
		className: cn("min-w-0 overflow-hidden rounded-xl bg-muted", className),
		...props,
		children: /* @__PURE__ */ jsx("img", {
			src: item.imageSrc,
			alt: item.imageAlt ?? "",
			className: "size-full object-cover",
			loading: "lazy"
		})
	});
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "carousel-visual",
		className: cn("flex min-w-0 items-center justify-center rounded-xl px-3 py-10 text-center font-semibold transition-[box-shadow,transform] duration-200 ease-smooth hover:shadow-md motion-reduce:transition-none", prominence === "primary" ? "bg-primary text-primary-foreground text-xl leading-7" : "border border-border bg-accent text-accent-foreground text-lg leading-7", className),
		...props,
		children: /* @__PURE__ */ jsx("span", {
			className: "break-words",
			children: item?.mediaLabel ?? "Media preview"
		})
	});
}
CarouselVisual.displayName = "CarouselVisual";
function getCarouselItems(items, children) {
	if (items && items.length > 0) return items;
	if (children) return [{
		id: "custom-slide",
		content: children
	}];
	return DEFAULT_ITEMS;
}
var CarouselRoot = React.forwardRef(({ className, items, children, value, defaultValue = 0, onValueChange, orientation = "horizontal", navigationStyle = "dot", navigationPosition = "center", contentLayout = "single", showSummary = true, showArrows, loop = false, ariaLabel = "Carousel", "aria-describedby": ariaDescribedBy, onKeyDown, tabIndex, ...props }, ref) => {
	const keyboardInstructionsId = React.useId();
	const carouselItems = getCarouselItems(items, children);
	const count = carouselItems.length;
	const dragStateRef = React.useRef(null);
	const suppressNextClickRef = React.useRef(false);
	const [isDragging, setIsDragging] = React.useState(false);
	const [rawCurrent, setRawCurrent] = useControllableState({
		value,
		defaultValue,
		onChange: onValueChange
	});
	const current = clampIndex(rawCurrent, count);
	const currentItem = carouselItems[current] ?? DEFAULT_ITEMS[0];
	const nextItem = carouselItems[getNextIndex(current, count, true)] ?? currentItem;
	const shouldShowArrows = showArrows ?? (contentLayout === "side-by-side" || contentLayout === "image-text" || navigationStyle === "mixed" || navigationStyle === "arrows-only");
	const goTo = React.useCallback((index) => {
		setRawCurrent(clampIndex(index, count));
	}, [count, setRawCurrent]);
	const goPrevious = React.useCallback(() => {
		setRawCurrent(getPreviousIndex(current, count, loop));
	}, [
		count,
		current,
		loop,
		setRawCurrent
	]);
	const goNext = React.useCallback(() => {
		setRawCurrent(getNextIndex(current, count, loop));
	}, [
		count,
		current,
		loop,
		setRawCurrent
	]);
	const handleKeyDown = (event) => {
		onKeyDown?.(event);
		if (event.defaultPrevented) return;
		if (isEventFromInteractiveDescendant(event.target, event.currentTarget)) return;
		const previousKeys = orientation === "vertical" ? ["ArrowUp"] : ["ArrowLeft"];
		const nextKeys = orientation === "vertical" ? ["ArrowDown"] : ["ArrowRight"];
		if (previousKeys.includes(event.key)) {
			event.preventDefault();
			goPrevious();
		} else if (nextKeys.includes(event.key)) {
			event.preventDefault();
			goNext();
		} else if (event.key === "Home") {
			event.preventDefault();
			goTo(0);
		} else if (event.key === "End") {
			event.preventDefault();
			goTo(count - 1);
		}
	};
	const resetDragState = React.useCallback(() => {
		dragStateRef.current = null;
		setIsDragging(false);
	}, []);
	const handlePointerDown = React.useCallback((event) => {
		if (count <= 1) return;
		if (event.pointerType === "mouse" && event.button !== 0) return;
		if (isEventFromInteractiveDescendant(event.target, event.currentTarget)) return;
		dragStateRef.current = {
			pointerId: event.pointerId,
			startX: event.clientX,
			startY: event.clientY,
			isDragging: false
		};
		event.currentTarget.setPointerCapture?.(event.pointerId);
	}, [count]);
	const handlePointerMove = React.useCallback((event) => {
		const dragState = dragStateRef.current;
		if (!dragState || dragState.pointerId !== event.pointerId) return;
		const primaryDelta = Math.abs(getPrimaryDragDelta(orientation, dragState, event));
		const secondaryDelta = Math.abs(getSecondaryDragDelta(orientation, dragState, event));
		if (!dragState.isDragging && primaryDelta >= DRAG_ACTIVATION_THRESHOLD_PX && primaryDelta > secondaryDelta) {
			dragState.isDragging = true;
			setIsDragging(true);
		}
		if (dragState.isDragging) event.preventDefault();
	}, [orientation]);
	const completePointerDrag = React.useCallback((event) => {
		const dragState = dragStateRef.current;
		if (!dragState || dragState.pointerId !== event.pointerId) return;
		const primaryDelta = getPrimaryDragDelta(orientation, dragState, event);
		const secondaryDelta = Math.abs(getSecondaryDragDelta(orientation, dragState, event));
		const didDrag = dragState.isDragging;
		const completionThreshold = getDragCompletionThreshold(event.currentTarget, orientation);
		if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture?.(event.pointerId);
		resetDragState();
		if (!didDrag) return;
		event.preventDefault();
		suppressNextClickRef.current = true;
		if (Math.abs(primaryDelta) < completionThreshold || Math.abs(primaryDelta) <= secondaryDelta) return;
		if (primaryDelta < 0) goNext();
		else goPrevious();
	}, [
		goNext,
		goPrevious,
		orientation,
		resetDragState
	]);
	const handlePointerCancel = React.useCallback((event) => {
		const dragState = dragStateRef.current;
		if (!dragState || dragState.pointerId !== event.pointerId) return;
		if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture?.(event.pointerId);
		resetDragState();
	}, [resetDragState]);
	const handleClickCapture = (event) => {
		if (!suppressNextClickRef.current) return;
		suppressNextClickRef.current = false;
		event.preventDefault();
		event.stopPropagation();
	};
	const describedBy = [ariaDescribedBy, keyboardInstructionsId].filter(Boolean).join(" ");
	const renderContent = () => {
		if (currentItem.content) return /* @__PURE__ */ jsx("div", {
			"data-slot": "carousel-slide",
			className: "w-full animate-in fade-in-0 zoom-in-95 duration-200 motion-reduce:animate-none",
			children: currentItem.content
		}, currentItem.id ?? current);
		if (contentLayout === "side-by-side") return /* @__PURE__ */ jsxs("div", {
			"data-slot": "carousel-slide",
			className: "flex min-h-[220px] min-w-0 flex-1 flex-col items-stretch gap-4 animate-in fade-in-0 duration-200 motion-reduce:animate-none @[420px]:h-[220px] @[420px]:flex-row @[420px]:items-center @[420px]:gap-5",
			children: [/* @__PURE__ */ jsx(CarouselVisual, {
				item: currentItem,
				prominence: "primary",
				className: "min-h-[180px] w-full flex-1 @[420px]:h-full @[420px]:min-h-0 @[420px]:flex-[2_0_0]"
			}), /* @__PURE__ */ jsx(CarouselVisual, {
				item: nextItem,
				prominence: "secondary",
				className: "min-h-[140px] w-full flex-1 @[420px]:h-[180px] @[420px]:min-h-0 @[420px]:flex-[1_0_0]"
			})]
		}, currentItem.id ?? current);
		if (contentLayout === "image-text") return /* @__PURE__ */ jsxs("div", {
			"data-slot": "carousel-slide",
			className: "flex w-full animate-in fade-in-0 zoom-in-95 flex-col items-start overflow-hidden rounded-xl border border-border duration-200 motion-reduce:animate-none",
			children: [/* @__PURE__ */ jsx(CarouselVisual, {
				item: currentItem,
				prominence: "primary",
				className: "h-[200px] w-full rounded-none"
			}), /* @__PURE__ */ jsxs("div", {
				"data-slot": "carousel-slide-content",
				className: "flex w-full flex-col gap-2 bg-card px-3 py-2.5",
				children: [/* @__PURE__ */ jsx("h3", {
					className: "break-words text-base font-semibold leading-6 text-foreground",
					children: currentItem.title ?? "About this"
				}), currentItem.description && /* @__PURE__ */ jsx("p", {
					className: "break-words text-sm leading-5 text-muted-foreground",
					children: currentItem.description
				})]
			})]
		}, currentItem.id ?? current);
		return /* @__PURE__ */ jsx(CarouselVisual, {
			item: currentItem,
			prominence: "primary",
			className: "h-[202px] w-full animate-in fade-in-0 zoom-in-95 duration-200 motion-reduce:animate-none"
		}, currentItem.id ?? current);
	};
	return /* @__PURE__ */ jsxs("section", {
		ref,
		"data-slot": "carousel",
		"aria-roledescription": "carousel",
		"aria-label": ariaLabel,
		"aria-describedby": describedBy,
		"aria-keyshortcuts": orientation === "vertical" ? "ArrowUp ArrowDown Home End" : "ArrowLeft ArrowRight Home End",
		onKeyDown: handleKeyDown,
		tabIndex: tabIndex ?? 0,
		className: cn("@container flex w-full max-w-[528px] flex-col items-center justify-center gap-6 overflow-hidden rounded-xl bg-card p-6 text-card-foreground outline-none ring-foreground/10 transition-shadow duration-200 ease-smooth focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none", className),
		...props,
		children: [
			/* @__PURE__ */ jsx("div", {
				id: keyboardInstructionsId,
				className: "sr-only",
				children: "Use arrow keys to move between slides. Use Home and End to jump to the first or last slide."
			}),
			navigationStyle !== "text" && /* @__PURE__ */ jsxs("div", {
				className: "sr-only",
				"aria-live": "polite",
				"aria-atomic": "true",
				children: [
					"Slide ",
					current + 1,
					" of ",
					count
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				"data-slot": "carousel-content",
				className: cn("flex w-full min-w-0 items-center justify-center gap-6", orientation === "vertical" && "items-stretch"),
				children: [
					shouldShowArrows && /* @__PURE__ */ jsx(CarouselArrowButton, {
						direction: "previous",
						orientation,
						disabled: !loop && current <= 0,
						onClick: goPrevious
					}),
					/* @__PURE__ */ jsx("div", {
						"data-slot": "carousel-drag-area",
						"data-dragging": isDragging ? "true" : void 0,
						onPointerDown: handlePointerDown,
						onPointerMove: handlePointerMove,
						onPointerUp: completePointerDrag,
						onPointerCancel: handlePointerCancel,
						onLostPointerCapture: resetDragState,
						onClickCapture: handleClickCapture,
						className: cn("min-w-0 flex-1 cursor-grab touch-pan-y active:cursor-grabbing data-[dragging=true]:cursor-grabbing data-[dragging=true]:select-none", orientation === "vertical" && "touch-pan-x"),
						children: renderContent()
					}),
					orientation === "vertical" && navigationStyle === "dot" ? /* @__PURE__ */ jsx(CarouselNav, {
						className: "w-auto shrink-0",
						count,
						current,
						orientation: "vertical",
						navigationStyle: "dot",
						loop,
						onPrevious: goPrevious,
						onNext: goNext,
						onSlideChange: goTo
					}) : null,
					shouldShowArrows && /* @__PURE__ */ jsx(CarouselArrowButton, {
						direction: "next",
						orientation,
						disabled: !loop && current >= count - 1,
						onClick: goNext
					})
				]
			}),
			orientation !== "vertical" && /* @__PURE__ */ jsx(CarouselNav, {
				count,
				current,
				orientation: "horizontal",
				navigationStyle,
				position: navigationPosition,
				loop,
				onPrevious: goPrevious,
				onNext: goNext,
				onSlideChange: goTo
			}),
			showSummary && /* @__PURE__ */ jsxs("div", {
				"data-slot": "carousel-summary",
				className: "flex w-full flex-col items-start gap-2 text-start",
				children: [/* @__PURE__ */ jsx("h3", {
					className: "break-words text-lg font-semibold leading-7 text-foreground",
					children: currentItem.title ?? "Workspace overview"
				}), currentItem.description && /* @__PURE__ */ jsx("p", {
					className: "break-words text-sm leading-5 text-muted-foreground",
					children: currentItem.description
				})]
			})
		]
	});
});
CarouselRoot.displayName = "Carousel";
var Carousel = Object.assign(CarouselRoot, {
	Root: CarouselRoot,
	Nav: CarouselNav,
	Visual: CarouselVisual
});
//#endregion
export { Carousel, CarouselNav, CarouselVisual };

//# sourceMappingURL=index123.js.map